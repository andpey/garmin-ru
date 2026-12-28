"""Запуск веб-панели Garmin Stats AI с просьбой к ИИ отвечать по-русски.

В приложении автора нет настройки языка ответов, а интерфейс переводится только на китайский.
Этот файл ничего не меняет в коде автора: перед стартом он дописывает одну фразу
к системной инструкции ИИ в памяти процесса, затем запускает обычную команду `garmin-insights web`.

Включается переменной AI_REPLY_LANGUAGE в /etc/garmin-stats-ai/garmin.env:
  ru   отвечать по-русски (по умолчанию в этом установщике)
  en   ничего не менять, как у автора
Менять удобнее командой: garmin-setup model
"""
import logging
import os
import sys

log = logging.getLogger("ru_web")

ADDENDUM = (
    "\n\n## Reply language\n"
    "Always write every reply, scan report, heading and follow-up question in Russian, "
    "even though these instructions and the tool results are in English. "
    "Use Russian unit abbreviations (уд/мин, мс) and Russian month names in dates. "
    "Keep the names Body Battery, REM and SpO2 as they are. "
    "If the user writes in another language, answer in that language.\n"
)


MEAL_ADDENDUM = (
    "\n\nLanguage and region: write the meal name, 'detail', the item names and 'notes' in Russian. "
    "Keep 'tags' as short lower-case English words. Size portions and recipes for the dish's own "
    "cuisine (a Polish and Eastern European diet unless the food is clearly from elsewhere) instead of "
    "UK portions, and give weights in grams. If several photos are attached they show ONE meal (different plates, "
    "angles or packaging): never count the same dish twice. If a photo shows a nutrition table or "
    "package: for a single-serve item (a yoghurt cup, pot, bar, small bottle, sachet) assume the user ate "
    "ALL of it, take its printed net weight and scale the per-100 g values to that weight, so the totals "
    "are for the whole pack; for a multi-serving package (a jar, tub, large bottle, bag of something "
    "shared) use the label ONLY as the per-100 g reference for the portion visible on the plate or "
    "named in the user's text, and never record the whole package unless the user says they ate all of it. "
    "Do not leave out any item the user mentions or that is clearly visible, list a separate item "
    "(for example sliced ham next to a salad) as its own entry, and count sauces, dressings "
    "(mayonnaise, oil) and sugary drinks."
)


# Основа запроса — слова из бота, который считает нормально: модель сама решает по фото,
# без «метода» и таблиц. Мы добавляем только то, что нужно приложению: название, состав по блюдам.
PHOTO_CORE = (
    "Оцени еду по фото. Будь реалистичен по порциям (польский/восточноевропейский рацион). "
    "Если прикреплено несколько фото — это ОДИН приём пищи (разные тарелки, ракурсы или упаковки к нему), "
    "НЕ дублируй одно и то же блюдо с разных фото. "
    "Если пользователь описал застолье или вечеринку списком без точного веса — дай адекватную "
    "реалистичную оценку порций. "
    "Назови приём пищи в 2-6 слов, как в списке ('Вареники с соусом и салат'), полное описание "
    "положи в 'detail', блюда — в 'items'."
)

TEXT_CORE = (
    "Оцени еду по описанию пользователя. Будь реалистичен по порциям (польский/восточноевропейский "
    "рацион). Используй порции, которые назвал пользователь; если веса нет, дай адекватную реалистичную "
    "оценку порций. Если описание слишком расплывчатое, поставь confidence 'low'."
)

STRUCTURE_RULE = (
    "\n\nДля КАЖДОГО блюда в 'items' укажи grams, kcal, protein_g, fat_g и carbs_g "
    "(sugar_g и fibre_g, если можешь). Итоги будут суммой по блюдам. "
    "Отдельные на тарелке соусы, гарниры и напитки записывай отдельными блюдами."
)

LABEL_MARK = "\n\nIf an image is a nutrition label"

_ITEM_FIELDS = ("kcal", "protein_g", "fat_g", "carbs_g", "sugar_g", "fibre_g")


def _widen_schemas(meals) -> None:
    """Просим у модели ккал и БЖУ по каждому блюду, а не только общий итог одним числом."""
    gem = meals._GEMINI_ESTIMATE_SCHEMA["properties"]["items"]["items"]
    for f in _ITEM_FIELDS:
        gem["properties"].setdefault(f, {"type": "NUMBER"})
    gem["required"] = list(dict.fromkeys([*gem.get("required", []), "grams", "kcal"]))
    tool = meals._ESTIMATE_TOOL["input_schema"]["properties"]["items"]["items"]
    for f in _ITEM_FIELDS:
        tool["properties"].setdefault(f, {"type": "number"})
    tool["required"] = list(dict.fromkeys([*tool.get("required", []), "grams", "kcal"]))


def _sum_items(meals, est: dict) -> dict:
    """Итог = сумма по блюдам. Неполный перечень блюд не может занизить итог модели больше чем на 20%."""
    items = est.get("items")
    if not isinstance(items, list) or not items or not all(isinstance(i, dict) for i in items):
        return est
    kcal = [meals._clean_macro(i.get("kcal")) for i in items]
    if any(k is None for k in kcal) or sum(kcal) <= 0:
        return est
    total = sum(kcal)
    own = meals._clean_macro(est.get("kcal"))
    if own is not None and total < 0.8 * own:
        return est
    est["kcal"] = round(total)
    for f in _ITEM_FIELDS[1:]:
        vals = [meals._clean_macro(i.get(f)) for i in items]
        if all(v is not None for v in vals):
            est[f] = round(sum(vals), 1)
    notes = str(est.get("notes") or "").strip()
    if "Ккал по блюдам" not in notes:
        parts = ", ".join(f"{str(i.get('name') or '?').strip()} {round(k)}" for i, k in zip(items, kcal))
        est["notes"] = f"{notes} Ккал по блюдам: {parts}.".strip()
    return est


def _patch_meals() -> None:
    """Оценка еды: русские названия и пояснения, порции по кухне блюда, а не британские."""
    import garmin_insights.insights.meals as meals

    # Фразы автора, которые спорят с нашими правилами. Если автор их изменит, замена просто не сработает.
    author_rules = (
        ("Prefer typical UK portions when unsure and say what you were unsure of. ",
         "When unsure about a portion, say what you were unsure of. "),
        ("otherwise the per-100 g column, and scale to the amount the user says they ate if they give one.",
         "otherwise the per-100 g column, and scale to the amount the user says they ate if they give one "
         "(for a single-serve pack, to the whole pack)."),
        ("where none is given assume a typical UK portion and say so in the notes.",
         "where none is given assume a typical portion for the dish's cuisine and say so in the notes."),
    )
    for name in ("_ESTIMATE_PROMPT", "_TEXT_ESTIMATE_PROMPT", "_PAGE_ESTIMATE_PROMPT"):
        text = getattr(meals, name, None)
        if not isinstance(text, str):
            raise RuntimeError(f"{name} не найден")
        if name == "_ESTIMATE_PROMPT" and not text.startswith(PHOTO_CORE):
            # своё начало, а правила чтения этикетки автора оставляем
            tail = text[text.index(LABEL_MARK):] if LABEL_MARK in text else ""
            text = PHOTO_CORE + tail
            for before, after in author_rules:
                text = text.replace(before, after)
            text += STRUCTURE_RULE
        elif name == "_TEXT_ESTIMATE_PROMPT" and not text.startswith(TEXT_CORE):
            text = TEXT_CORE + STRUCTURE_RULE
        elif name == "_PAGE_ESTIMATE_PROMPT":
            for before, after in author_rules:
                text = text.replace(before, after)
        if MEAL_ADDENDUM not in text:
            text += MEAL_ADDENDUM
        setattr(meals, name, text)

    # Калории по каждому блюду и итог как их сумма. Если автор изменит схему, это не должно ронять оценку.
    try:
        _widen_schemas(meals)
        original_normalise = meals._normalise_estimate
        meals._normalise_estimate = lambda est: _sum_items(meals, original_normalise(est))
    except Exception as exc:
        print(f"ru_web: не удалось включить расчёт по блюдам: {exc}", file=sys.stderr)

    # Текст из поля «Что» приложение подмешивает к фото одной фразой «The user adds:».
    # Делаем её требовательнее: всё названное в тексте должно попасть в состав отдельной строкой.
    original = meals._build_estimate_prompt

    def _build(n_images, note=""):
        prompt = original(n_images, note)
        return prompt.replace(
            "The user adds:",
            "The user's own description of this meal. Treat it as authoritative: every item named in it "
            "must appear in 'items' as its own entry with its own weight (do not merge it into another "
            "dish), and any figures the user gives (grams, kcal per 100 g) must be used:",
            1,
        )

    meals._build_estimate_prompt = _build

    # Умные модели (Helium, Neon, 3.8 Flash) «думают» перед ответом, и приложение автора
    # даёт им всего 1200-1500 токенов на всё: на ответ места не остаётся («Gemini returned no estimate»).
    # Поднимаем лимит и просим думать умеренно. AI_MEAL_THINKING: LOW (по умолчанию), MEDIUM, HIGH или off.
    import requests as _requests

    level = os.environ.get("AI_MEAL_THINKING", "LOW").strip().upper()

    class _Requests:
        def __getattr__(self, name):
            return getattr(_requests, name)

        def post(self, url, *args, **kwargs):
            body = kwargs.get("json")
            if isinstance(url, str) and "generativelanguage.googleapis.com" in url and isinstance(body, dict):
                cfg = body.get("generationConfig")
                if isinstance(cfg, dict) and "responseSchema" in cfg:
                    cfg["maxOutputTokens"] = max(int(cfg.get("maxOutputTokens") or 0), 8192)
                    kwargs["timeout"] = max(float(kwargs.get("timeout") or 0), 90.0)
                    if level != "OFF" and "flash-lite" not in url:
                        cfg.setdefault("thinkingConfig", {"thinkingLevel": level})
            return _requests.post(url, *args, **kwargs)

    meals.requests = _Requests()


def _patch() -> None:
    if os.environ.get("AI_REPLY_LANGUAGE", "").strip().lower() != "ru":
        return
    try:
        import garmin_insights.agent as agent

        prompt = getattr(agent, "_SYSTEM_PROMPT", None)
        if not isinstance(prompt, str) or "{" in ADDENDUM or "}" in ADDENDUM:
            raise RuntimeError("_SYSTEM_PROMPT не найден")
        if ADDENDUM not in prompt:
            agent._SYSTEM_PROMPT = prompt + ADDENDUM
    except Exception as exc:  # приложение должно стартовать даже если автор поменял код
        print(f"ru_web: не удалось включить русские ответы ИИ: {exc}", file=sys.stderr)
    try:
        _patch_meals()
    except Exception as exc:
        print(f"ru_web: не удалось включить русский язык для оценки еды: {exc}", file=sys.stderr)


if __name__ == "__main__":
    _patch()
    from garmin_insights.cli import main

    sys.argv = ["garmin-insights", "web", *sys.argv[1:]]
    main()

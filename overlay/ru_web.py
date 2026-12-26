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
    "Keep 'tags' as short lower-case English words. Be realistic about portions for a Polish and "
    "Eastern European diet: size portions and recipes for the dish's own cuisine instead of UK portions, "
    "and give weights in grams. If several photos are attached they show ONE meal (different plates, "
    "angles or packaging): never count the same dish twice. If a photo shows a package, jar or nutrition "
    "table, use it ONLY as the per-100 g reference for the portion visible on the plate or named in the "
    "user's text, and NEVER record the whole package unless the user says they ate all of it. "
    "Do not leave out any item the user mentions or that is clearly visible, list a separate item "
    "(for example sliced ham next to a salad) as its own entry, and count sauces, dressings "
    "(mayonnaise, oil) and sugary drinks."
)


def _patch_meals() -> None:
    """Оценка еды: русские названия и пояснения, порции по кухне блюда, а не британские."""
    import garmin_insights.insights.meals as meals

    for name in ("_ESTIMATE_PROMPT", "_TEXT_ESTIMATE_PROMPT", "_PAGE_ESTIMATE_PROMPT"):
        text = getattr(meals, name, None)
        if isinstance(text, str):
            if MEAL_ADDENDUM not in text:
                setattr(meals, name, text + MEAL_ADDENDUM)
        else:
            raise RuntimeError(f"{name} не найден")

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

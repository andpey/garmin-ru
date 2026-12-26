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
    "Keep 'tags' as short lower-case English words. The user often eats Russian and Eastern European "
    "dishes: size portions and recipes for the dish's own cuisine instead of UK portions, and give "
    "weights in grams. Do not leave out any item the user mentions, and count sauces, dressings "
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

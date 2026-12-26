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


if __name__ == "__main__":
    _patch()
    from garmin_insights.cli import main

    sys.argv = ["garmin-insights", "web", *sys.argv[1:]]
    main()

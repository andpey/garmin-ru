#!/usr/bin/env bash
# Рабочий скрипт службы garmin-bulk. Вручную не запускают: используйте garmin-bulk start.
set -u
DATA=/opt/garmin-stats-ai-data
START=$(cat "$DATA/bulk-start-year" 2>/dev/null || echo 2025)
this=$(date +%Y)

cd /opt/garmin-stats-ai/garmin-grafana || exit 1
for y in $(seq "$this" -1 "$START"); do
  start=$y-01-01
  end=$y-12-31
  [ "$y" = "$this" ] && end=$(date +%F)
  until [ -e "$DATA/done/$y" ]; do
    echo "=== $y год: с $start по $end ==="
    if MANUAL_START_DATE=$start MANUAL_END_DATE=$end \
      /opt/garmin-stats-ai-venv/bin/python -m garmin_grafana.garmin_fetch; then
      touch "$DATA/done/$y"
      echo "=== $y год загружен ==="
    else
      echo "=== Ошибка при загрузке $y года, повтор через 5 минут ==="
      sleep 300
    fi
  done
done

echo "Вся история загружена. Включаю постоянную синхронизацию."
systemctl enable --now garmin-stats-ai-fetch
exit 0

#!/usr/bin/env bash

# Copyright (c) 2021-2026 community-scripts ORG
# License: MIT | https://github.com/community-scripts/ProxmoxVE/raw/main/LICENSE
# Source: https://github.com/dandwhelan/garmin-stats-ai

source /dev/stdin <<<"$FUNCTIONS_FILE_PATH"
color
verb_ip6
catch_errors
setting_up_container
network_check
update_os

if [[ -z "${COMMUNITY_SCRIPTS_URL:-}" ]]; then
  msg_error "Не задан адрес репозитория со скриптами (COMMUNITY_SCRIPTS_URL)"
  exit 1
fi

msg_info "Установка зависимостей"
$STD apt install -y git curl sqlite3 tmux nano ca-certificates
msg_ok "Зависимости установлены"

PYTHON_VERSION="3.12" setup_uv
fetch_and_deploy_gh_branch "garminstatsai" "dandwhelan/garmin-stats-ai" "main" "/opt/garmin-stats-ai"

msg_info "Установка Python-пакетов (несколько минут)"
$STD uv venv --python 3.12 /opt/garmin-stats-ai-venv
$STD uv pip install --python /opt/garmin-stats-ai-venv/bin/python \
  -e /opt/garmin-stats-ai/garmin-grafana -e /opt/garmin-stats-ai/garmin-insights requests
msg_ok "Python-пакеты установлены"

msg_info "Настройка"
mkdir -p /opt/garmin-stats-ai-data/{backups,tokens,done} /etc/garmin-stats-ai /usr/local/lib/garmin-stats-ai
chmod 700 /opt/garmin-stats-ai-data /opt/garmin-stats-ai-data/tokens
if [[ ! -f /etc/garmin-stats-ai/garmin.env ]]; then
  cat <<EOF >/etc/garmin-stats-ai/garmin.env
GARMINCONNECT_EMAIL=
GARMINCONNECT_BASE64_PASSWORD=
DISPLAY_NAME="Garmin"
BIOLOGICAL_SEX=Male
SQLITE_DB_PATH=/opt/garmin-stats-ai-data/garmin.db
TOKEN_DIR=/opt/garmin-stats-ai-data/tokens
USER_TIMEZONE=$(cat /etc/timezone 2>/dev/null || echo UTC)
WEB_HOST=0.0.0.0
WEB_PORT=8080
AI_REPLY_LANGUAGE="ru"
EOF
  chmod 600 /etc/garmin-stats-ai/garmin.env
fi
msg_ok "Настройка создана"

msg_info "Русификация и команды garmin-*"
STATIC=/opt/garmin-stats-ai/garmin-insights/src/garmin_insights/web/static
for f in i18n-ru.js garmin-setup garmin-bulk garmin-backup bulk-run.sh ru_web.py; do
  curl -fsSL "${COMMUNITY_SCRIPTS_URL}/overlay/${f}" -o "/tmp/${f}" || {
    msg_error "Не удалось скачать overlay/${f} из ${COMMUNITY_SCRIPTS_URL}"
    exit 1
  }
done
install -m 0644 /tmp/i18n-ru.js "$STATIC/i18n-ru.js"
sed -i 's|^\(\s*\)<script src="/static/app.js|\1<script src="/static/i18n-ru.js?v='"$(date +%s)"'"></script>\n\1<script src="/static/app.js|' "$STATIC/index.html"
grep -q 'i18n-ru.js' "$STATIC/index.html" || msg_warn "Русификация не подключена: структура index.html изменилась"
install -m 0755 /tmp/garmin-setup /usr/local/bin/garmin-setup
install -m 0755 /tmp/garmin-bulk /usr/local/bin/garmin-bulk
install -m 0755 /tmp/garmin-backup /usr/local/bin/garmin-backup
install -m 0755 /tmp/bulk-run.sh /usr/local/lib/garmin-stats-ai/bulk-run.sh
install -m 0644 /tmp/ru_web.py /usr/local/lib/garmin-stats-ai/ru_web.py
rm -f /tmp/i18n-ru.js /tmp/garmin-setup /tmp/garmin-bulk /tmp/garmin-backup /tmp/bulk-run.sh /tmp/ru_web.py
msg_ok "Русификация и команды установлены"

msg_info "Создание служб"
cat <<EOF >/etc/systemd/system/garmin-stats-ai-web.service
[Unit]
Description=Garmin Stats AI web
After=network-online.target
Wants=network-online.target

[Service]
WorkingDirectory=/opt/garmin-stats-ai
EnvironmentFile=/etc/garmin-stats-ai/garmin.env
Environment=MALLOC_ARENA_MAX=2
ExecStart=/opt/garmin-stats-ai-venv/bin/python /usr/local/lib/garmin-stats-ai/ru_web.py
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF
cat <<EOF >/etc/systemd/system/garmin-stats-ai-fetch.service
[Unit]
Description=Garmin Stats AI data fetcher
After=network-online.target
Wants=network-online.target

[Service]
WorkingDirectory=/opt/garmin-stats-ai/garmin-grafana
EnvironmentFile=/etc/garmin-stats-ai/garmin.env
Environment=MALLOC_ARENA_MAX=2
ExecStart=/opt/garmin-stats-ai-venv/bin/python -m garmin_grafana.garmin_fetch
Restart=on-failure
RestartSec=30

[Install]
WantedBy=multi-user.target
EOF
cat <<EOF >/etc/systemd/system/garmin-bulk.service
[Unit]
Description=Garmin Stats AI full history download
After=network-online.target
Wants=network-online.target

[Service]
WorkingDirectory=/opt/garmin-stats-ai/garmin-grafana
EnvironmentFile=/etc/garmin-stats-ai/garmin.env
ExecStart=/usr/local/lib/garmin-stats-ai/bulk-run.sh
Restart=on-failure
RestartSec=60
EOF
cat <<EOF >/etc/systemd/system/garmin-backup.service
[Unit]
Description=Garmin Stats AI database backup

[Service]
Type=oneshot
ExecStart=/usr/local/bin/garmin-backup
EOF
cat <<EOF >/etc/systemd/system/garmin-backup.timer
[Unit]
Description=Daily Garmin Stats AI database backup

[Timer]
OnCalendar=*-*-* 04:30:00
Persistent=true

[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload
systemctl enable -q --now garmin-stats-ai-web garmin-backup.timer
msg_ok "Службы созданы"

motd_ssh
customize
cleanup_lxc

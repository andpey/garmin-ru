#!/usr/bin/env bash
_cs_boot="${COMMUNITY_SCRIPTS_CORE_DIR:-$(dirname "${BASH_SOURCE[0]}")/../../core}/core/build.func"
source "$_cs_boot" 2>/dev/null || source <(curl -fsSL "${COMMUNITY_SCRIPTS_CORE_URL:-https://raw.githubusercontent.com/community-scripts/core/main}/core/build.func")
# Copyright (c) 2021-2026 community-scripts ORG
# License: MIT | https://github.com/community-scripts/ProxmoxVE/raw/main/LICENSE
# Source: https://github.com/dandwhelan/garmin-stats-ai
# Установщик с русским интерфейсом. Живёт в собственном репозитории, не в каталоге Community Scripts.

APP="GarminStatsAI"
var_tags="${var_tags:-health;garmin;ai}"
var_cpu="${var_cpu:-2}"
var_ram="${var_ram:-2048}"
var_disk="${var_disk:-10}"
var_os="${var_os:-debian}"
var_version="${var_version:-13}"
var_arm64="${var_arm64:-no}"
var_unprivileged="${var_unprivileged:-1}"

header_info "$APP"
variables
color
catch_errors

function update_script() {
  header_info
  check_container_storage
  check_container_resources

  if [[ ! -d /opt/garmin-stats-ai/.git ]]; then
    msg_error "Установка ${APP} не найдена!"
    exit
  fi
  if [[ -z "${COMMUNITY_SCRIPTS_URL:-}" ]]; then
    msg_error "Не задан адрес репозитория со скриптами (COMMUNITY_SCRIPTS_URL). Запускайте обновление командой update."
    exit 1
  fi

  msg_info "Обновление Debian"
  apt_update_safe
  $STD apt upgrade -y
  msg_ok "Debian обновлён"

  # Русификация и команды garmin-* берутся из вашего репозитория и обновляются при каждом update,
  # даже когда у приложения автора нет новых версий.
  mkdir -p /tmp/garmin-overlay
  for f in i18n-ru.js garmin-setup garmin-bulk garmin-backup bulk-run.sh ru_web.py; do
    if ! curl -fsSL "${COMMUNITY_SCRIPTS_URL}/overlay/${f}" -o "/tmp/garmin-overlay/${f}"; then
      msg_error "Не удалось скачать overlay/${f} из ${COMMUNITY_SCRIPTS_URL}"
      exit 1
    fi
  done

  APP_CHANGED=0
  if check_for_gh_branch "garminstatsai" "dandwhelan/garmin-stats-ai" "main"; then
    APP_CHANGED=1
  fi

  STATIC=/opt/garmin-stats-ai/garmin-insights/src/garmin_insights/web/static
  if [[ "$APP_CHANGED" == 0 ]] && cmp -s /tmp/garmin-overlay/i18n-ru.js "$STATIC/i18n-ru.js" &&
    cmp -s /tmp/garmin-overlay/garmin-setup /usr/local/bin/garmin-setup &&
    cmp -s /tmp/garmin-overlay/garmin-bulk /usr/local/bin/garmin-bulk &&
    cmp -s /tmp/garmin-overlay/garmin-backup /usr/local/bin/garmin-backup &&
    cmp -s /tmp/garmin-overlay/bulk-run.sh /usr/local/lib/garmin-stats-ai/bulk-run.sh &&
    cmp -s /tmp/garmin-overlay/ru_web.py /usr/local/lib/garmin-stats-ai/ru_web.py &&
    grep -q 'ru_web.py' /etc/systemd/system/garmin-stats-ai-web.service; then
    msg_ok "Приложение и русификация уже актуальны"
    rm -rf /tmp/garmin-overlay
    exit
  fi

  ACTIVE_UNITS=""
  for u in garmin-stats-ai-web garmin-stats-ai-fetch garmin-bulk; do
    if systemctl is-active --quiet "$u"; then ACTIVE_UNITS="$ACTIVE_UNITS $u"; fi
  done

  msg_info "Остановка служб"
  if [[ -n "$ACTIVE_UNITS" ]]; then
    # shellcheck disable=SC2086
    systemctl stop $ACTIVE_UNITS
  fi
  msg_ok "Службы остановлены"

  msg_info "Копия базы данных перед обновлением"
  /usr/local/bin/garmin-backup || msg_warn "Копию базы сделать не удалось (если базы ещё нет, это нормально)"
  msg_ok "Копия базы готова"

  if [[ "$APP_CHANGED" == 1 ]]; then
    fetch_and_deploy_gh_branch "garminstatsai" "dandwhelan/garmin-stats-ai" "main" "/opt/garmin-stats-ai"
    msg_info "Обновление Python-пакетов"
    PYTHON_VERSION="3.12" setup_uv
    $STD uv pip install --python /opt/garmin-stats-ai-venv/bin/python \
      -e /opt/garmin-stats-ai/garmin-grafana -e /opt/garmin-stats-ai/garmin-insights requests
    msg_ok "Python-пакеты обновлены"
  fi

  msg_info "Применение русификации и команд garmin-*"
  install -m 0644 /tmp/garmin-overlay/i18n-ru.js "$STATIC/i18n-ru.js"
  if ! grep -q 'i18n-ru.js' "$STATIC/index.html"; then
    sed -i 's|^\(\s*\)<script src="/static/app.js|\1<script src="/static/i18n-ru.js?v=1"></script>\n\1<script src="/static/app.js|' "$STATIC/index.html"
  fi
  # Новый номер версии в адресе сбрасывает кэш браузера после обновления словаря.
  sed -i 's|/static/i18n-ru.js?v=[0-9]*|/static/i18n-ru.js?v='"$(date +%s)"'|' "$STATIC/index.html"
  install -m 0755 /tmp/garmin-overlay/garmin-setup /usr/local/bin/garmin-setup
  install -m 0755 /tmp/garmin-overlay/garmin-bulk /usr/local/bin/garmin-bulk
  install -m 0755 /tmp/garmin-overlay/garmin-backup /usr/local/bin/garmin-backup
  install -D -m 0755 /tmp/garmin-overlay/bulk-run.sh /usr/local/lib/garmin-stats-ai/bulk-run.sh
  install -D -m 0644 /tmp/garmin-overlay/ru_web.py /usr/local/lib/garmin-stats-ai/ru_web.py
  # Веб-панель запускается через ru_web.py (русские ответы ИИ). Старые установки переключаем здесь.
  if ! grep -q 'ru_web.py' /etc/systemd/system/garmin-stats-ai-web.service; then
    sed -i 's|^ExecStart=.*garmin-insights web.*$|ExecStart=/opt/garmin-stats-ai-venv/bin/python /usr/local/lib/garmin-stats-ai/ru_web.py|' \
      /etc/systemd/system/garmin-stats-ai-web.service
    systemctl daemon-reload
  fi
  # Язык ответов ИИ задаётся один раз; если вы его меняли (garmin-setup model), значение сохраняется.
  if ! grep -q '^AI_REPLY_LANGUAGE=' /etc/garmin-stats-ai/garmin.env; then
    echo 'AI_REPLY_LANGUAGE="ru"' >>/etc/garmin-stats-ai/garmin.env
  fi
  rm -rf /tmp/garmin-overlay
  if grep -q 'i18n-ru.js' "$STATIC/index.html"; then
    msg_ok "Русификация подключена"
  else
    msg_warn "Не удалось подключить русификацию: автор изменил index.html. Приложение работает на английском. Сообщите об этом в репозиторий установщика."
  fi

  msg_info "Запуск служб"
  if [[ -n "$ACTIVE_UNITS" ]]; then
    # shellcheck disable=SC2086
    systemctl start $ACTIVE_UNITS
  fi
  msg_ok "Службы запущены"

  msg_ok "Обновление завершено!"
  exit
}

start
build_container
description

msg_ok "Установка завершена!\n"
echo -e "${CREATING}${GN}${APP} установлен.${CL}"
echo -e "${INFO}${YW}Веб-интерфейс (только для домашней сети, входа по паролю нет):${CL}"
echo -e "${TAB}${GATEWAY}${BGN}http://${IP}:8080${CL}"
echo -e "${INFO}${YW}Дальше: войдите в контейнер и выполните одну команду:${CL}"
echo -e "${TAB}${BGN}pct enter ${CTID}${CL}"
echo -e "${TAB}${BGN}garmin-setup${CL}"

/* Русский интерфейс (ru) для Garmin Stats AI.
 *
 * Отдельный файл поверх оригинального i18n.js: app.js и i18n.js автора не меняются.
 * Подключается одной строкой в index.html (её добавляет установщик и команда update).
 *
 * Как это работает
 * - Язык хранится в localStorage "garmin-lang" ('ru' | 'en' | 'zh-CN'). В шапке рядом с кнопкой «中» появляется кнопка RU/EN.
 * - Английский текст остаётся источником. Точные строки берутся из словаря RU, текст с числами
 *   разбирают шаблоны PATTERNS. MutationObserver ловит всё, что app.js рисует позже.
 * - Названия серий и осей в Chart.js переводятся отдельным плагином.
 * - Не переводятся: слова пользователя и ИИ (чат, заметки, названия блюд, поля ввода)
 *   и подробные научные подсказки (i) со ссылками на исследования.
 * - Всё, чего нет в словаре, остаётся английским и не пропадает.
 *
 * Как добавить перевод: в словарь RU добавьте строку, где ключ — английский текст ровно как
 * в интерфейсе. Для текста с числами добавьте шаблон в PATTERNS.
 */
(function () {
  // Первое открытие: если язык ещё не выбран, включаем русский и перезагружаем страницу один раз.
  try {
    if (localStorage.getItem('garmin-lang') === null) {
      localStorage.setItem('garmin-lang', 'ru');
      location.reload();
      return;
    }
  } catch (e) { return; }
  try {
    if (localStorage.getItem('garmin-lang') !== 'ru') return;
  } catch (e) { return; }
  // Шрифты проекта (Lexend, Bricolage Grotesque) без кириллицы: подключаем Manrope.
  var l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700;800&display=swap&subset=cyrillic';
  document.head.appendChild(l);
  var st = document.createElement('style');
  st.textContent = 'html[lang="ru"]{--font-read:"Lexend","Manrope",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;' +
    '--font-display:"Manrope","Bricolage Grotesque","Segoe UI",sans-serif}';
  document.head.appendChild(st);
})();

(function () {
  'use strict';

  const LANG_KEY = 'garmin-lang';
  const isRu = (() => { try { return localStorage.getItem(LANG_KEY) === 'ru'; } catch (e) { return false; } })();

  // ---- словарь: английский текст (как в интерфейсе) -> русский ----------------
  const RU = {
    "Garmin Health Insights": "Здоровье Garmin: аналитика",
    "Dashboard": "Обзор",
    "Journal": "Дневник",
    "Entities": "Свои графики",
    "User": "Пользователь",
    "Active user": "Активный пользователь",
    "Theme": "Тема",
    "Checking...": "Проверка…",
    "Language": "Язык",
    "Synced just now": "Только что синхронизировано",
    "Never synced": "Ещё не синхронизировано",
    "Hello.": "Привет.",
    "Today": "Сегодня",
    "Today at a glance": "Коротко о дне",
    "7d": "7 дн",
    "14d": "14 дн",
    "30d": "30 дн",
    "90d": "90 дн",
    "to": "—",
    "Apply": "Применить",
    "⚙ Customize": "⚙ Настроить",
    "Show / hide cards & charts": "Показать / скрыть карточки и графики",
    "Show / hide charts": "Показать / скрыть графики",
    "Show all": "Показать все",
    "Hide all": "Скрыть все",
    "Expand all": "Развернуть все",
    "Collapse all": "Свернуть все",
    "Close": "Закрыть",
    "Tip: click any chart heading (▾) to collapse just that one. Untick to hide it completely.": "Подсказка: нажмите на заголовок графика (▾), чтобы свернуть только его. Снимите галочку, чтобы скрыть полностью.",
    "Chart categories": "Категории графиков",
    "Overview": "Обзор",
    "Sleep": "Сон",
    "Recovery & Stress": "Восстановление и стресс",
    "Activity & Training": "Активность и тренировки",
    "Fitness & Body": "Форма и тело",
    "Lifestyle & Behaviors": "Образ жизни и привычки",
    "Environment": "Окружающая среда",
    "Menstrual Cycle": "Менструальный цикл",
    "More": "Ещё",
    "Sleep Score": "Оценка сна",
    "Resting HR": "Пульс покоя",
    "Overnight HRV": "Ночная ВСР",
    "Body Battery (wake)": "Body Battery (утро)",
    "Steps (yesterday)": "Шаги (вчера)",
    "Stress %": "Стресс %",
    "Health Agent": "ИИ-ассистент",
    "Ask about any of this.": "Спросите о чём угодно.",
    "Last night's sleep": "Сон прошлой ночью",
    "Anomalies this week": "Аномалии за неделю",
    "My baselines": "Моя норма",
    "Alcohol vs sleep/HRV": "Алкоголь и сон/ВСР",
    "Active experiments": "Активные эксперименты",
    "Bedroom temp & sleep": "Температура в спальне и сон",
    "30-Day Trend": "Тренд за 30 дней",
    "RHR": "Пульс покоя",
    "HRV": "ВСР",
    "Battery": "Заряд",
    "Steps": "Шаги",
    "Peak Time of Day": "Пик в течение дня",
    "Hourly composite index from stress, Body Battery, energy check-ins & glucose stability": "Почасовой сводный индекс по стрессу, Body Battery, отметкам энергии и стабильности глюкозы",
    "Sleep Architecture": "Структура сна",
    "Recovery Signals (normalized to 7-day baseline)": "Сигналы восстановления (относительно 7-дневной нормы)",
    "Activity Intensity (minutes/day)": "Интенсивность активности (минут в день)",
    "Stress vs Body Battery": "Стресс и Body Battery",
    "Intraday Heatmap": "Карта дня",
    "Stress": "Стресс",
    "Body Battery": "Body Battery",
    "Heart Rate": "Пульс",
    "Training Load — Acute vs Chronic (ACWR)": "Тренировочная нагрузка: острая и хроническая (ACWR)",
    "Training Readiness — Factor Breakdown": "Готовность к тренировкам: факторы",
    "Heat Acclimation": "Адаптация к жаре",
    "Percentage adapted to training in heat · builds with exposure, decays without it": "Степень адаптации к тренировкам в жару · растёт с практикой, снижается без неё",
    "Bedroom Temperature": "Температура в спальне",
    "Sleep Window": "Окно сна",
    "Sleep Timeline — Bedtime / Waketime": "Режим сна: отход ко сну и подъём",
    "Body Composition": "Состав тела",
    "Body Composition Detail": "Состав тела: подробности",
    "Glucose (CGM)": "Глюкоза (CGM)",
    "Meal Responses": "Реакция на еду",
    "Scale Detail": "Данные весов",
    "Segmental Muscle": "Мышцы по частям тела",
    "Segmental Fat": "Жир по частям тела",
    "Behavior Impact (last 90 days)": "Влияние привычек (последние 90 дней)",
    "Anomaly Calendar (z-score vs 30d baseline)": "Календарь аномалий (z-оценка к 30-дневной норме)",
    "low / outside band": "ниже нормы / вне диапазона",
    "within ±1σ": "в пределах ±1σ",
    "high / above band": "выше нормы / вне диапазона",
    "HR Zone Distribution": "Распределение по пульсовым зонам",
    "Metric Correlation Matrix": "Матрица корреляций показателей",
    "Activity Map": "Карта активности",
    "Pick an activity to view its GPS route": "Выберите активность, чтобы увидеть GPS-маршрут",
    "Plain": "Обычный",
    "Colour by heart rate": "Цвет по пульсу",
    "Colour by elevation": "Цвет по высоте",
    "Copy stats": "Копировать данные",
    "Copy all activity stats to clipboard": "Скопировать все данные активности в буфер обмена",
    "Phase, day-of-cycle and flow (last 90 days)": "Фаза, день цикла и обильность (последние 90 дней)",
    "Environmental Context": "Условия среды",
    "Weather & Air Quality": "Погода и качество воздуха",
    "Temperature, AQI and pollen for the selected window": "Температура, AQI и пыльца за выбранный период",
    "Air Quality (European AQI & PM2.5)": "Качество воздуха (европейский AQI и PM2.5)",
    "Pollen (grains/m³)": "Пыльца (зёрен/м³)",
    "Environment ↔ Recovery": "Среда ↔ Восстановление",
    "Allergy Symptoms ↔ Pollen": "Симптомы аллергии ↔ Пыльца",
    "Asthma Symptoms ↔ Air Quality": "Симптомы астмы ↔ Качество воздуха",
    "Bedroom Temperature ↔ Sleep": "Температура в спальне ↔ Сон",
    "Overnight Heart-Rate Fall": "Ночное снижение пульса",
    "Overnight Desaturation & Fragmentation": "Ночная десатурация и прерывистость сна",
    "Migraine Root-Cause Scan": "Поиск причин мигрени",
    "Lifestyle & Health Insights": "Образ жизни и здоровье: выводы",
    "Research Signal Scorecard": "Сводка научных маркеров",
    "At-a-glance synthesis of research-aligned markers before chart deep dives": "Краткая сводка маркеров, подтверждённых исследованиями, перед подробными графиками",
    "Pre-symptom Illness Radar": "Радар скорой болезни",
    "Recovery Debt": "Долг восстановления",
    "Inflammation Index": "Индекс воспаления",
    "Sleep Regularity Index": "Индекс регулярности сна",
    "Social Jet Lag": "Социальный джетлаг",
    "Stress Resilience Score": "Устойчивость к стрессу",
    "Body Battery Decay Slope": "Скорость разрядки Body Battery",
    "Behavior Recovery Cost": "Цена привычек для восстановления",
    "Behavior Dose-Response": "Доза и эффект привычек",
    "Caffeine Timing Comparison": "Время приёма кофеина: сравнение",
    "Habit Half-Life": "Период полураспада привычки",
    "Behavior Streak Calendar": "Календарь серий привычек",
    "Behavior Co-occurrence": "Сочетания привычек",
    "Stress Trigger Leaderboard": "Рейтинг стресс-факторов",
    "Step-Count Survival Curve": "Кривая выживания по шагам",
    "WHO Activity Target": "Цель ВОЗ по активности",
    "Activity vs Current Evidence": "Активность и современные данные",
    "Your recent data against the research behind each target": "Ваши недавние данные в сравнении с исследованиями по каждой цели",
    "Stress Hour-of-Day Fingerprint": "Суточный профиль стресса",
    "VO2 Max / Fitness Age": "VO2 max / Возраст формы",
    "Fitness Trajectory": "Динамика формы",
    "Vitals by Menstrual Phase": "Показатели по фазам цикла",
    "Cycle-Day Curve (RHR & HRV)": "Кривая по дням цикла (пульс покоя и ВСР)",
    "Cycle Calendar": "Календарь цикла",
    "Menstrual": "Менструация",
    "Follicular": "Фолликулярная",
    "Ovulatory": "Овуляторная",
    "Luteal": "Лютеиновая",
    "Sleep Architecture by Phase": "Структура сна по фазам",
    "Stress & Body Battery by Phase": "Стресс и Body Battery по фазам",
    "Cycle Length — Year Over Year": "Длина цикла: год к году",
    "Per-Cycle Vital Averages": "Средние показатели по циклам",
    "Phase Duration per Cycle": "Длительность фаз по циклам",
    "AI Health Scan": "ИИ-анализ здоровья",
    "Date range (optional):": "Период (необязательно):",
    "Clear": "Очистить",
    "General Scan": "Общий анализ",
    "Morning Brief": "Утренняя сводка",
    "Midday Check-in": "Дневная проверка",
    "Evening Review": "Вечерний обзор",
    "Pre-bed Wind-down": "Подготовка ко сну",
    "Weekly Summary": "Недельная сводка",
    "Don't want to spend API tokens? Copy or download the prompt and paste/upload it into your own LLM chat (Claude.ai, ChatGPT, Gemini…):": "Не хотите тратить токены API? Скопируйте или скачайте запрос и вставьте/загрузите его в свой чат с ИИ (Claude.ai, ChatGPT, Gemini…):",
    "📋 General": "📋 Общий",
    "📋 Morning": "📋 Утро",
    "📋 Midday": "📋 День",
    "📋 Evening": "📋 Вечер",
    "📋 Night": "📋 Ночь",
    "📋 Weekly": "📋 Неделя",
    "Custom Chart": "Свой график",
    "Pick one or more metrics, choose a date range and chart type, then build. Every numeric field from your daily summary cache is available.": "Выберите один или несколько показателей, период и тип графика, затем постройте. Доступны все числовые поля из кэша ежедневных сводок.",
    "Metrics": "Показатели",
    "Loading…": "Загрузка…",
    "Days": "Дни",
    "Last 7 days": "Последние 7 дней",
    "Last 14 days": "Последние 14 дней",
    "Last 30 days": "Последние 30 дней",
    "Last 60 days": "Последние 60 дней",
    "Last 90 days": "Последние 90 дней",
    "Chart type": "Тип графика",
    "Line": "Линия",
    "Bar": "Столбцы",
    "Build chart": "Построить график",
    "Clear selection": "Сбросить выбор",
    "No chart yet — pick at least one metric and click Build.": "Графика пока нет — выберите хотя бы один показатель и нажмите «Построить».",
    "Journal sections": "Разделы дневника",
    "📝 Daily Note": "📝 Заметка дня",
    "🍽️ Log food": "🍽️ Записать еду",
    "🩸 Glucose": "🩸 Глюкоза",
    "⚖️ Weigh-in": "⚖️ Взвешивание",
    "Daily Note": "Заметка дня",
    "Write what you actually did that day — workouts, food, alcohol, travel, stress, illness, anything. The AI reads these alongside your metrics and weights them heavily when explaining the day.": "Напишите, что вы делали в этот день: тренировки, еду, алкоголь, поездки, стресс, болезнь, что угодно. ИИ читает эти записи вместе с показателями и придаёт им большой вес, когда объясняет день.",
    "Date": "Дата",
    "Save note": "Сохранить заметку",
    "Clear note": "Удалить заметку",
    "e.g. Hard 10k run before work, two coffees, glass of wine with dinner, slept badly — noisy neighbours.": "Например: тяжёлая пробежка 10 км перед работой, два кофе, бокал вина за ужином, плохо спал — шумные соседи.",
    "day with a note · click any day to view or add": "день с заметкой · нажмите на любой день, чтобы посмотреть или добавить",
    "Recent notes": "Последние заметки",
    "Previous month": "Предыдущий месяц",
    "Next month": "Следующий месяц",
    "Note saved": "Заметка сохранена",
    "Note cleared": "Заметка удалена",
    "Could not load note": "Не удалось загрузить заметку",
    "Supplements": "Добавки",
    "Edit": "Изменить",
    "Done": "Готово",
    "Morning": "Утро",
    "Night": "Ночь",
    "Save sets": "Сохранить наборы",
    "Comma-separated. Remembered on this device.": "Через запятую. Запоминается на этом устройстве.",
    "Log a single supplement": "Записать одну добавку",
    "Tap Edit to add": "Нажмите «Изменить», чтобы добавить",
    "Sets saved": "Наборы сохранены",
    "Removed": "Удалено",
    "Could not remove": "Не удалось удалить",
    "Could not load supplements": "Не удалось загрузить добавки",
    "Tomato": "Помидор",
    "Sweet potato": "Батат",
    "Garlic": "Чеснок",
    "Black pepper": "Чёрный перец",
    "Chilli": "Перец чили",
    "Fennel seed": "Семена фенхеля",
    "Mustard seed": "Семена горчицы",
    "Pumpkin seed": "Тыквенные семечки",
    "Sunflower seed": "Семечки подсолнуха",
    "Spring onion": "Зелёный лук",
    "Butternut squash": "Тыква butternut",
    "Green beans": "Зелёная фасоль",
    "Mangetout": "Горох в стручках",
    "Sweetcorn": "Кукуруза",
    "Popcorn": "Попкорн",
    "Red cabbage": "Краснокочанная капуста",
    "Brussels sprouts": "Брюссельская капуста",
    "Peanut": "Арахис",
    "Coconut": "Кокос",
    "Passion fruit": "Маракуйя",
    "Chickpeas": "Нут",
    "Lentils": "Чечевица",
    "Kidney beans": "Красная фасоль",
    "Black beans": "Чёрная фасоль",
    "Haricot beans": "Белая фасоль",
    "Butter beans": "Лимская фасоль",
    "Cannellini beans": "Фасоль каннеллини",
    "Pinto beans": "Фасоль пинто",
    "Borlotti beans": "Фасоль борлотти",
    "Broad beans": "Бобы",
    "Soya": "Соя",
    "Split peas": "Колотый горох",
    "Mixed beans": "Смесь бобовых",
    "Oats": "Овёс",
    "Brown rice": "Бурый рис",
    "Wild rice": "Дикий рис",
    "Quinoa": "Киноа",
    "Buckwheat": "Гречка",
    "Barley": "Ячмень",
    "Rye": "Рожь",
    "Spelt": "Спельта",
    "Bulgur": "Булгур",
    "Millet": "Пшено",
    "Wholewheat": "Цельнозерновая пшеница",
    "Almond": "Миндаль",
    "Walnut": "Грецкий орех",
    "Cashew": "Кешью",
    "Pistachio": "Фисташки",
    "Hazelnut": "Фундук",
    "Pecan": "Пекан",
    "Brazil nut": "Бразильский орех",
    "Macadamia": "Макадамия",
    "Pine nuts": "Кедровые орехи",
    "Chia": "Чиа",
    "Flaxseed": "Семена льна",
    "Sesame": "Кунжут",
    "Hemp seed": "Семена конопли",
    "Mixed nuts": "Ореховая смесь",
    "Apple": "Яблоко",
    "Pear": "Груша",
    "Banana": "Банан",
    "Orange": "Апельсин",
    "Easy peeler": "Мандарин",
    "Lemon": "Лимон",
    "Lime": "Лайм",
    "Grapefruit": "Грейпфрут",
    "Grapes": "Виноград",
    "Strawberry": "Клубника",
    "Raspberry": "Малина",
    "Blueberry": "Черника",
    "Blackberry": "Ежевика",
    "Cranberry": "Клюква",
    "Cherry": "Вишня",
    "Plum": "Слива",
    "Peach": "Персик",
    "Apricot": "Абрикос",
    "Mango": "Манго",
    "Pineapple": "Ананас",
    "Kiwi": "Киви",
    "Melon": "Дыня",
    "Pomegranate": "Гранат",
    "Fig": "Инжир",
    "Dates": "Финики",
    "Avocado": "Авокадо",
    "Olive": "Оливки",
    "Rhubarb": "Ревень",
    "Papaya": "Папайя",
    "Lychee": "Личи",
    "Mixed berries": "Ягодная смесь",
    "Potato": "Картофель",
    "Carrot": "Морковь",
    "Onion": "Лук",
    "Leek": "Лук-порей",
    "Broccoli": "Брокколи",
    "Cauliflower": "Цветная капуста",
    "Cabbage": "Капуста",
    "Kale": "Кейл",
    "Spinach": "Шпинат",
    "Lettuce": "Салат-латук",
    "Rocket": "Руккола",
    "Watercress": "Кресс-салат",
    "Salad leaves": "Салатные листья",
    "Cucumber": "Огурец",
    "Courgette": "Кабачок",
    "Aubergine": "Баклажан",
    "Pepper": "Перец",
    "Mushroom": "Грибы",
    "Peas": "Горошек",
    "Asparagus": "Спаржа",
    "Celery": "Сельдерей",
    "Beetroot": "Свёкла",
    "Parsnip": "Пастернак",
    "Swede": "Брюква",
    "Radish": "Редис",
    "Pumpkin": "Тыква",
    "Artichoke": "Артишок",
    "Fennel": "Фенхель",
    "Pak choi": "Пак-чой",
    "Okra": "Окра",
    "Seaweed": "Морские водоросли",
    "Bean sprouts": "Ростки фасоли",
    "Basil": "Базилик",
    "Oregano": "Орегано",
    "Thyme": "Тимьян",
    "Rosemary": "Розмарин",
    "Parsley": "Петрушка",
    "Coriander": "Кинза",
    "Mint": "Мята",
    "Dill": "Укроп",
    "Chives": "Шнитт-лук",
    "Sage": "Шалфей",
    "Bay": "Лавровый лист",
    "Cumin": "Зира",
    "Turmeric": "Куркума",
    "Paprika": "Паприка",
    "Cinnamon": "Корица",
    "Ginger": "Имбирь",
    "Nutmeg": "Мускатный орех",
    "Cardamom": "Кардамон",
    "Cloves": "Гвоздика",
    "Star anise": "Бадьян",
    "Saffron": "Шафран",
    "Vanilla": "Ваниль",
    "Curry spices": "Специи карри",
    "Mixed herbs": "Смесь трав",
    "🌙 My Day": "🌙 Мой день",
    "How was my day?": "Как прошёл мой день?",
    "Days to review": "Дни для просмотра",
    "🍽️ Log what you ate": "🍽️ Записать еду",
    "🔢 Get stats": "🔢 Посчитать",
    "Logged before — tap to reuse its macros:": "Уже записывали — нажмите, чтобы взять БЖУ:",
    "Type what you ate first.": "Сначала напишите, что вы ели.",
    "Working out the macros from your description…": "Считаю БЖУ по вашему описанию…",
    "What your answers show": "Что показывают ваши ответы",
    "Answer a few moments and your repeat causes show up here.": "Ответьте на несколько вопросов, и здесь появятся повторяющиеся причины.",
    "Not enough answers yet to call anything a pattern.": "Пока слишком мало ответов, чтобы говорить о закономерностях.",
    "questions waiting": "вопросов ждут ответа",
    "all answered": "на всё отвечено",
    "✓ Saved": "✓ Сохранено",
    "✓ All answered": "✓ Всё отвечено",
    "Nothing unexplained — no questions for this day.": "Всё объяснено — вопросов за этот день нет.",
    "A quiet day — nothing stood out in the data.": "Спокойный день: в данных ничего не выделялось.",
    "Nothing to show for this day.": "Нечего показать за этот день.",
    "Every day this month is answered.": "На все дни этого месяца отвечено.",
    "Add a detail (optional)": "Добавить подробность (необязательно)",
    "Your note": "Ваша заметка",
    "What was going on?": "Что происходило?",
    "What was happening?": "Что происходило?",
    "Did you eat or drink something?": "Вы что-то ели или пили?",
    "How did you feel?": "Как вы себя чувствовали?",
    "What were you doing?": "Чем вы занимались?",
    "Work": "Работа",
    "Family": "Семья",
    "Commute / driving": "Дорога / за рулём",
    "Caffeine": "Кофеин",
    "Social": "Общение",
    "Worry": "Тревога",
    "Not sure": "Не уверен",
    "Stress or anxiety": "Стресс или тревога",
    "Hot shower / bath": "Горячий душ / ванна",
    "Unrecorded exercise": "Незаписанная тренировка",
    "Feeling ill": "Плохое самочувствие",
    "Ate something": "Что-то съел",
    "Sugary drink": "Сладкий напиток",
    "Exercise": "Упражнения",
    "Felt fine": "Чувствовал себя нормально",
    "Shaky / hungry": "Дрожь / голод",
    "Tired / foggy": "Усталость / туман в голове",
    "Lying on the sensor": "Лежал на датчике",
    "Walk": "Прогулка",
    "Housework": "Домашние дела",
    "Shopping": "Покупки",
    "With the kids": "С детьми",
    "Other": "Другое",
    "A steady day": "Спокойный день",
    "A steady day so far": "Пока спокойный день",
    "What woke you?": "Что вас разбудило?",
    "What might explain it?": "Что могло это объяснить?",
    "How are you feeling?": "Как вы себя чувствуете?",
    "Kids": "Дети",
    "Toilet": "Туалет",
    "Too hot / cold": "Слишком жарко / холодно",
    "Noise": "Шум",
    "Mind racing": "Мысли не давали уснуть",
    "Alcohol": "Алкоголь",
    "Late / heavy meal": "Поздний / обильный ужин",
    "Stress / worry": "Стресс / тревога",
    "Too warm": "Слишком тепло",
    "Late workout": "Поздняя тренировка",
    "Fine": "Нормально",
    "Run down": "Разбит",
    "Getting ill": "Заболеваю",
    "Hungover": "Похмелье",
    "Sore from training": "Болят мышцы после тренировки",
    "Restless night": "Беспокойная ночь",
    "Body under strain": "Организм перегружен",
    "Awake in the night": "Просыпались ночью",
    "Morning strain": "Утренняя нагрузка",
    "🥗 Food": "🥗 Еда",
    "Food": "Еда",
    "Plants this week": "Растения за неделю",
    "Protein": "Белки",
    "Fibre": "Клетчатка",
    "Carbs": "Углеводы",
    "Fat": "Жиры",
    "Sugars": "Сахара",
    "Vegetables": "Овощи",
    "Fruit": "Фрукты",
    "Wholegrains": "Цельные злаки",
    "Beans & pulses": "Бобовые",
    "Nuts & seeds": "Орехи и семена",
    "Herbs & spices": "Травы и специи",
    "This week": "Эта неделя",
    "Plant points": "Баллы за растения",
    "Previous day": "Предыдущий день",
    "Next day": "Следующий день",
    "✓ reached": "✓ достигнуто",
    "✓ on target": "✓ в норме",
    "✓ goal reached": "✓ цель достигнута",
    "No plants found in this week's meals yet.": "В блюдах этой недели пока не найдено растений.",
    "No meals logged for this day yet — tap ＋ Log food.": "За этот день блюда не записаны — нажмите ＋ «Записать еду».",
    "Calorie target: UK average requirement (no Garmin Connect nutrition goal found).": "Цель по калориям: средняя потребность по Великобритании (цель по питанию в Garmin Connect не найдена).",
    "Already logged — tap ✕ on a chip to undo": "Уже записано — нажмите ✕ на метке, чтобы отменить",
    "Log check-in": "Записать отметку",
    "Log a Meal": "Записать приём пищи",
    "When": "Когда",
    "What": "Что",
    "📷 Camera": "📷 Камера",
    "🖼️ Gallery (1–5)": "🖼️ Галерея (1–5)",
    "Macros & Tags": "БЖУ и теги",
    "▥ Barcode": "▥ Штрихкод",
    "＋ Log food": "＋ Записать еду",
    "Portions": "Порции",
    "Now": "Сейчас",
    "15 min ago": "15 мин назад",
    "30 min ago": "30 мин назад",
    "1 h ago": "1 ч назад",
    "2 h ago": "2 ч назад",
    "Fewer portions": "Меньше порций",
    "More portions": "Больше порций",
    "Quick times": "Быстрый выбор времени",
    "Grams eaten": "Съедено, г",
    "The dashboard has been updated.": "Панель обновлена.",
    "Reload": "Перезагрузить",
    "Undo": "Отменить",
    "Try again": "Повторить",
    "Carbs (g)": "Углеводы (г)",
    "Sugar (g)": "Сахар (г)",
    "Protein (g)": "Белки (г)",
    "Fat (g)": "Жиры (г)",
    "Fibre (g)": "Клетчатка (г)",
    "kcal": "ккал",
    "Tags": "Теги",
    "Look up": "Найти",
    "Scan barcode": "Сканировать штрихкод",
    "Barcode": "Штрихкод",
    "grams": "граммы",
    "Save meal": "Сохранить блюдо",
    "Cancel edit": "Отменить правку",
    "Quick re-log:": "Быстрая повторная запись:",
    "1-tap save": "Сохранить в одно касание",
    "This sitting": "Этот приём",
    "Save sitting": "Сохранить приём",
    "＋ Add to sitting": "＋ Добавить в приём",
    "Usually with:": "Обычно с:",
    "When you usually eat": "Когда вы обычно едите",
    "Fewer": "Меньше",
    "e.g. Skyr, kefir & granola — typing a quick hint before Camera/Gallery improves photo estimates": "Например: скир, кефир и гранола — короткая подсказка перед фото или выбором из галереи улучшает оценку по фото",
    "e.g. wholegrain, fruit": "Например: цельнозерновые, фрукты",
    "Energy & Focus Check-in": "Отметка энергии и концентрации",
    "Note (optional)": "Заметка (необязательно)",
    "e.g. Post-lunch dip, sharp focus after walk": "Например: спад после обеда, чёткая концентрация после прогулки",
    "Energy": "Энергия",
    "Focus": "Концентрация",
    "Hunger": "Голод",
    "Mood": "Настроение",
    "Save check-in": "Сохранить отметку",
    "no sensor data": "нет данных датчика",
    "Delete": "Удалить",
    "Live CGM Status": "Состояние CGM сейчас",
    "View Glucose Chart →": "Открыть график глюкозы →",
    "No recent CGM readings in this window.": "В этом периоде нет свежих показаний CGM.",
    "Last 24 hours · ▼ meals · shaded band = tight range": "Последние 24 часа · ▼ приёмы пищи · закрашенная полоса = узкий диапазон",
    "Import Glucose (LibreView CSV)": "Импорт глюкозы (CSV из LibreView)",
    "Import CSV": "Импорт CSV",
    "Latest": "Последнее",
    "Last reading": "Последнее показание",
    "Readings": "Показания",
    "Status": "Статус",
    "24h warm-up": "Прогрев 24 ч",
    "In range": "В норме",
    "Sensors": "Датчики",
    "Excluded": "Исключено",
    "Mean": "Среднее",
    "Variability (CV)": "Вариабельность (CV)",
    "14-Day Sensor Planner": "План датчиков на 14 дней",
    "Log a Weigh-in": "Записать взвешивание",
    "Height (cm)": "Рост (см)",
    "Age": "Возраст",
    "Sex": "Пол",
    "Male": "Мужской",
    "Female": "Женский",
    "📶 Scan scale": "📶 Найти весы",
    "Scan scale": "Найти весы",
    "Debug capture": "Отладочный лог",
    "Upload to Garmin": "Загрузить в Garmin",
    "Copy raw log": "Копировать сырой лог",
    "Scan results": "Результаты сканирования",
    "Per limb": "По конечностям",
    "local only": "только локально",
    "local": "локально",
    "Impedance": "Импеданс",
    "Weight (kg) *": "Вес (кг) *",
    "BMI": "ИМТ",
    "Body fat (%)": "Жир (%)",
    "Body water (%)": "Вода (%)",
    "Muscle mass (kg)": "Мышечная масса (кг)",
    "Bone mass (kg)": "Костная масса (кг)",
    "Visceral fat": "Висцеральный жир",
    "Metabolic age": "Метаболический возраст",
    "BMR (kcal)": "Основной обмен (ккал)",
    "Physique rating": "Оценка телосложения",
    "⏰ For a trend you can trust, scan first thing in the morning — after the loo, before eating or drinking. Later in the day, food and fluid can move body fat by 1–2 points on the scale, so treat this reading as approximate.": "⏰ Чтобы тренд был надёжным, взвешивайтесь утром: после туалета, до еды и питья. Днём еда и жидкость могут сдвинуть показатель жира на 1–2 пункта, поэтому считайте это значение приблизительным.",
    "Ask the Health Agent": "Спросить ИИ-ассистента",
    "Open the Health Agent chat": "Открыть чат с ИИ-ассистентом",
    "Health Agent chat": "Чат с ИИ-ассистентом",
    "Collapse chat": "Свернуть чат",
    "Collapse welcome": "Свернуть приветствие",
    "Suggested questions": "Вопросы для начала",
    "Load recent chat memory": "Загрузить память недавнего чата",
    "Clear conversation": "Очистить разговор",
    "Ask about your health data...": "Спросите о ваших данных о здоровье...",
    "Send": "Отправить",
    "Hello! I'm your personal health insights agent. I can analyse your Garmin data — ask me about your sleep, heart rate, HRV, activity history, lifestyle patterns, and more.": "Здравствуйте! Я ваш персональный ИИ-ассистент по здоровью. Могу разобрать ваши данные Garmin: спросите про сон, пульс, ВСР, историю тренировок, привычки и многое другое.",
    "Pick a suggestion below, or type your own question.": "Выберите подсказку ниже или напишите свой вопрос.",
    "Download prompt as a .txt file to upload into another LLM (contains your personal health data — share only with an LLM you trust)": "Скачать запрос как .txt-файл, чтобы загрузить в другой ИИ (содержит ваши персональные данные о здоровье — передавайте только ИИ, которому доверяете)",
    "Copy prompt to paste into another LLM (no API tokens used; contains your personal health data — share only with an LLM you trust)": "Скопировать запрос, чтобы вставить в другой ИИ (токены API не расходуются; содержит ваши персональные данные о здоровье — передавайте только ИИ, которому доверяете)",
    "Sleep score": "Оценка сна",
    "RHR (bpm)": "Пульс покоя (уд/мин)",
    "HRV (ms)": "ВСР (мс)",
    "Overnight HRV (ms)": "Ночная ВСР (мс)",
    "Low": "Низкий",
    "Moderate": "Умеренный",
    "High": "Высокий",
    "Very High": "Очень высокий",
    "Medium": "Средний",
    "REM": "REM",
    "Light": "Лёгкий",
    "Deep": "Глубокий",
    "Awake": "Бодрствование",
    "Deep sleep": "Глубокий сон",
    "Weight (kg)": "Вес (кг)",
    "Muscle mass": "Мышечная масса",
    "Body water %": "Вода %",
    "Fat mass (kg)": "Жировая масса (кг)",
    "Fat-free mass (kg)": "Безжировая масса (кг)",
    "Visceral fat (rating)": "Висцеральный жир (уровень)",
    "Body fat % (each scan)": "Жир % (каждое измерение)",
    "Body fat % trend (median of last 3)": "Тренд жира % (медиана 3 последних)",
    "Weekday": "Будни",
    "Weekend": "Выходные",
    "Bedtime": "Отход ко сну",
    "Waketime": "Подъём",
    "Heart rate": "Пульс",
    "Elevation": "Высота",
    "Predicted": "Прогноз",
    "Composite": "Сводный индекс",
    "Peak-Time Index": "Индекс пика дня",
    "Meals": "Приёмы пищи",
    "Excluded (early sensor / compression)": "Исключено (ранний датчик / пережатие)",
    "Respiration (br/min)": "Дыхание (вдохов/мин)",
    "Heat acclimation (%)": "Адаптация к жаре (%)",
    "Altitude acclimation (%)": "Адаптация к высоте (%)",
    "Vigorous": "Высокая интенсивность",
    "Vigorous (×2)": "Высокая интенсивность (×2)",
    "Z1 warm-up": "Z1 разминка",
    "Z2 easy": "Z2 лёгкая",
    "Z3 aerobic": "Z3 аэробная",
    "Z4 threshold": "Z4 порог",
    "Z5 max": "Z5 максимум",
    "Chronic load (28d)": "Хроническая нагрузка (28 дн)",
    "Cumulative debt": "Накопленный долг",
    "Day of cycle": "День цикла",
    "Cycle length (days)": "Длина цикла (дни)",
    "Flow intensity": "Обильность",
    "Recovery": "Восстановление",
    "Resilience": "Устойчивость",
    "Max °C": "Макс. °C",
    "Min °C": "Мин. °C",
    "Precip (mm)": "Осадки (мм)",
    "European AQI": "Европейский AQI",
    "Nights": "Ночи",
    "Score": "Оценка",
    "Idea": "Идея",
    "good": "хорошо",
    "fair": "нормально",
    "high": "высокий",
    "low": "низкий",
    "Sleep score, last 14 nights": "Оценка сна за последние 14 ночей",
    "Mo": "Пн",
    "Tu": "Вт",
    "We": "Ср",
    "Th": "Чт",
    "Fr": "Пт",
    "Sa": "Сб",
    "Su": "Вс",
    "Last night you slept": "Прошлой ночью вы спали",
    "for a sleep score of": "с оценкой сна",
    "about usual": "как обычно",
    "better than usual": "лучше обычного",
    "lower than usual": "ниже обычного",
    "your 7-day average.": ", чем в среднем за 7 дней.",
    "Your latest sleep score is": "Ваша последняя оценка сна:",
    "Summary Cards": "Сводные карточки",
    "bpm": "уд/мин",
    "Marker at 7,500/day, a commonly used mortality-benefit reference.": "Отметка 7 500 шагов в день: общепринятый ориентир снижения смертности.",
    "Marker at 7,500/day": "Отметка 7 500 шагов в день",
    "Sleep Regularity": "Регулярность сна",
    "Higher regularity is usually associated with better cardiometabolic health.": "Высокая регулярность обычно связана с лучшим кардиометаболическим здоровьем.",
    "A >1h weekday/weekend midpoint gap can disrupt circadian alignment.": "Разрыв середины сна между буднями и выходными больше часа может сбивать циркадные ритмы.",
    "Late Caffeine Δ Sleep": "Поздний кофеин: Δ сна",
    "Compared with your no-caffeine nights in this selected window.": "Сравнение с вашими ночами без кофеина за выбранный период.",
    "Days ≥7.5k Steps": "Дней с ≥7,5 тыс. шагов",
    "7.5k/day is a commonly used mortality-benefit reference point.": "7,5 тыс. шагов в день — общепринятый ориентир снижения смертности.",
    "Moderate-equivalent weekly minutes vs WHO 150-minute target.": "Минуты в неделю в пересчёте на умеренную нагрузку и цель ВОЗ в 150 минут.",
    "Stress Resilience": "Устойчивость к стрессу",
    "Lower values often reflect sustained stress load or incomplete recovery.": "Низкие значения часто означают длительную стрессовую нагрузку или неполное восстановление.",
    "Sleep Architecture (30-Day)": "Структура сна (30 дней)",
    "Actual bedtime → wake time per night · colour = sleep score (green ≥80 · amber 60–79 · red <60)": "Фактическое время отхода ко сну → подъёма по ночам · цвет = оценка сна (зелёный ≥80 · жёлтый 60–79 · красный <60)",
    "Desaturation burden per hour and wake-after-sleep-onset per night": "Нагрузка десатурации в час и бодрствование после засыпания за ночь",
    "7-day rolling consistency of sleep midpoint (Windred 2024)": "Скользящая 7-дневная стабильность середины сна (Windred 2024)",
    "Weekday vs weekend sleep midpoint": "Середина сна: будни и выходные",
    "Weekday midpoint": "Середина сна в будни",
    "Weekend midpoint": "Середина сна в выходные",
    "Δ Social jet lag": "Δ Социальный джетлаг",
    "⚠ > 1h is metabolically significant": "⚠ Больше 1 ч значимо для обмена веществ",
    "stress (Garmin 0–100):": "стресс (Garmin 0–100):",
    "Rest": "Покой",
    "Garmin reference bands · cell colour matches band": "Диапазоны Garmin · цвет ячейки соответствует диапазону",
    "Mod min": "Умер. мин",
    "Vig min": "Интенс. мин",
    "Fall from sleep-onset HR to the overnight low, and when the low arrived": "Падение пульса от засыпания до ночного минимума и время минимума",
    "RHR + HRV-inverted + respiration z-scores (Quer 2021)": "Пульс покоя + инвертированная ВСР + дыхание, z-оценки (Quer 2021)",
    "No illness signature in the current window.": "В выбранном периоде признаков болезни нет.",
    "RHR + respiration − sleep efficiency, z-scored": "Пульс покоя + дыхание − эффективность сна, z-оценка",
    "Daily, normalised against your 30-day stress baseline": "По дням, нормировано на вашу 30-дневную норму стресса",
    "Points lost per hour over the day — steeper = faster autonomic drain": "Баллов в час за день: чем круче, тем быстрее разряд вегетативной системы",
    "Average autonomic strain per hour, weekday vs weekend": "Средняя вегетативная нагрузка по часам: будни и выходные",
    "Reference lines: 7,500 (mortality benefit) / 10,000 (Paluch 2022)": "Ориентиры: 7 500 (снижение смертности) / 10 000 (Paluch 2022)",
    "Daily steps": "Шаги за день",
    "median/day": "медиана/день",
    "Weekly activity": "Активность за неделю",
    "min (vigorous ×2)": "мин (интенсивные ×2)",
    "Spread across the week": "Распределена по неделе",
    "Mostly in 1–2 days. Counts the same": "В основном в 1–2 дня. Засчитывается так же",
    "Below the WHO 150-minute target": "Ниже цели ВОЗ в 150 минут",
    "Meets WHO": "Норма ВОЗ выполнена",
    "Strength training": "Силовые тренировки",
    "days/week": "дней/нед",
    "Below 2 days": "Меньше 2 дней",
    "Vigorous bursts": "Короткие интенсивные нагрузки",
    "days": "дней",
    "Try about 3 bursts of 1–2 min a day: fast stairs, a brisk uphill walk": "Попробуйте около 3 коротких нагрузок по 1–2 минуты в день: быстрый подъём по лестнице, бодрый шаг в горку",
    "HRV readiness": "Готовность по ВСР",
    "ms, 7-day": "мс, 7 дней",
    "Favour low intensity / recovery until it returns to range": "Выбирайте лёгкие тренировки и восстановление, пока показатель не вернётся в норму",
    "Train as planned": "Тренируйтесь по плану",
    "Above range. Train as planned; not by itself a reason to push harder": "Выше нормы. Тренируйтесь по плану: само по себе это не повод наращивать нагрузку",
    "sparse baseline": "мало данных для нормы",
    "Below range": "Ниже нормы",
    "Above range": "Выше нормы",
    "Walking cadence": "Каденс ходьбы",
    "steps/min, best 30 min": "шагов/мин, лучшие 30 минут",
    "≥1 a week": "≥1 в неделю",
    "Rare": "Редко",
    "Resting HR trend": "Тренд пульса покоя",
    "Falling": "Снижается",
    "Rising": "Растёт",
    "Stable": "Стабильно",
    "At ~7k": "Около 7 тыс.",
    "VO2 max trend, modelled race times, endurance & hill score (~180-day lookback)": "Динамика VO2 max, расчётное время забегов, выносливость и горный индекс (за ~180 дней)",
    "Endurance score:": "Индекс выносливости:",
    "Hill score:": "Горный индекс:",
    "Per-event 48h confounder list — lifestyle + environment + recovery": "Факторы за 48 часов по каждому событию: образ жизни, среда, восстановление",
    "Median days for HRV to return within 0.5σ of baseline after each behavior": "Медиана дней до возврата ВСР в пределах 0,5σ от нормы после каждой привычки",
    "For behaviors logged with a numeric value (e.g. drinks, caffeine cups)": "Для привычек с числовым значением (например, порции алкоголя, чашки кофе)",
    "Δ vs none": "Δ к дням без",
    "Deep h": "Глубокий сон, ч",
    "Wake-ups": "Пробуждения",
    "Late caffeine": "Поздний кофеин",
    "medium n": "средняя выборка",
    "low n": "малая выборка",
    "high n": "большая выборка",
    "Early-only": "Только ранний",
    "No caffeine": "Без кофеина",
    "Δ column compares each group to your no-caffeine nights in this date range.": "Столбец Δ сравнивает каждую группу с вашими ночами без кофеина за выбранный период.",
    "Days since last logged · 30d frequency": "Дней с последней записи · частота за 30 дней",
    "Top 12 logged behaviors": "12 самых частых привычек",
    "How often these behaviors are logged on the same day": "Как часто эти привычки записываются в один день",
    "Behaviours over-represented on top-quintile autonomic-strain days": "Привычки, чаще встречающиеся в 20% дней с наибольшей вегетативной нагрузкой",
    "Overnight mean (10 PM–8 AM) from Home Assistant · optimal sleep range ≈18–24 °C (Okamoto-Mizuno 2012; Baniassadi 2023)": "Среднее за ночь (22:00–08:00) из Home Assistant · оптимальный диапазон для сна ≈18–24 °C (Okamoto-Mizuno 2012; Baniassadi 2023)",
    "EU AQI thresholds: <20 good · 20–40 fair · 40–60 moderate · 60–80 poor · >80 very poor": "Пороги европейского AQI: <20 хорошо · 20–40 удовлетворительно · 40–60 умеренно · 60–80 плохо · >80 очень плохо",
    "Past 3 days + 5-day forecast · Grass, birch, ragweed and other tracked species (Europe only)": "Прошлые 3 дня + прогноз на 5 дней · злаки, берёза, амброзия и другие отслеживаемые виды (только Европа)",
    "Daily environmental drivers vs RHR / HRV / respiration / sleep, with Pearson r per pair": "Факторы среды по дням и пульс покоя / ВСР / дыхание / сон, r Пирсона для каждой пары",
    "Driver (lag)": "Фактор (лаг)",
    "Driver": "Фактор",
    "Respiration": "Дыхание",
    "Apparent T max": "Макс. ощущаемая температура",
    "(same-day)": "(в тот же день)",
    "(next-day)": "(на следующий день)",
    "Pollen peak (next-day)": "Пик пыльцы (на следующий день)",
    "Logged symptom days vs species pollen; on/off-day mean recovery deltas": "Дни с симптомами и пыльца по видам; разница восстановления в дни с симптомами и без",
    "Logged asthma days vs air-quality drivers; on/off-day recovery deltas": "Дни с астмой и факторы качества воздуха; разница восстановления в дни с симптомами и без",
    "Overnight bedroom T vs sleep score / HRV / awakenings; Pearson r per pair": "Ночная температура в спальне и оценка сна / ВСР / пробуждения, r Пирсона для каждой пары",
    "Awakenings": "Пробуждения",
    "Overnight (°C)": "За ночь (°C)",
    "All-day mean (°C)": "Среднее за сутки (°C)",
    "follicular": "фолликулярная",
    "menstrual": "менструация",
    "ovulatory": "овуляторная",
    "luteal": "лютеиновая",
    "Latest:": "Последнее:",
    "Per-phase averages over the selected window (only phases with data shown)": "Средние по фазам за выбранный период (только фазы с данными)",
    "Averaged across recent cycles in window": "Среднее по последним циклам за период",
    "Hover a cell for date · phase · cycle day · flow": "Наведите на ячейку: дата · фаза · день цикла · обильность",
    "Per-phase sleep stage averages (minutes)": "Средняя длительность стадий сна по фазам (минуты)",
    "Per-phase averages (only phases with data shown)": "Средние по фазам (только фазы с данными)",
    "Last 365 days · always year-scale regardless of dashboard date range": "Последние 365 дней · всегда за год, независимо от выбранного периода",
    "One point per cycle, linear trendline overlaid": "Одна точка на цикл, поверх — линейный тренд",
    "Stacked bars per cycle, last 365 days": "Столбики по циклам с накоплением, последние 365 дней",
    "Awake (s)": "Бодрствование (с)",
    "Meals you log show up here, ranked for the time of day, ready to log again in one tap.": "Блюда, которые вы записываете, появятся здесь, отсортированные по времени суток, и их можно записать снова одним касанием.",
    "Press": "Нажмите",
    "The scale needs your height before it will measure. It comes from": "Весам нужен ваш рост, иначе они не будут измерять. Он берётся из",
    "in your user env when set; otherwise fill these in once — they're remembered for each user.": "в настройках пользователя, если они заданы; иначе заполните их один раз — они запоминаются для каждого пользователя.",
    "At least three Lefu FFB0 firmware layouts are known and this unit isn't confirmed yet. If the decoded numbers look wrong, scan again with this on, then copy the log and paste it back so a new variant can be added.": "Известно как минимум три варианта прошивки Lefu FFB0, и этот экземпляр ещё не подтверждён. Если расшифрованные числа выглядят неверно, просканируйте снова с этой опцией, затем скопируйте лог и отправьте его, чтобы добавили новый вариант.",
    "Copy General Scan prompt to clipboard": "Скопировать запрос «Общий анализ» в буфер обмена",
    "Download General Scan prompt as a .txt file": "Скачать запрос «Общий анализ» как .txt",
    "Copy Morning Brief prompt to clipboard": "Скопировать запрос «Утренняя сводка» в буфер обмена",
    "Download Morning Brief prompt as a .txt file": "Скачать запрос «Утренняя сводка» как .txt",
    "Copy Midday Check-in prompt to clipboard": "Скопировать запрос «Дневная проверка» в буфер обмена",
    "Download Midday Check-in prompt as a .txt file": "Скачать запрос «Дневная проверка» как .txt",
    "Copy Evening Review prompt to clipboard": "Скопировать запрос «Вечерний обзор» в буфер обмена",
    "Download Evening Review prompt as a .txt file": "Скачать запрос «Вечерний обзор» как .txt",
    "Copy Pre-bed Wind-down prompt to clipboard": "Скопировать запрос «Подготовка ко сну» в буфер обмена",
    "Download Pre-bed Wind-down prompt as a .txt file": "Скачать запрос «Подготовка ко сну» как .txt",
    "Copy Weekly Summary prompt to clipboard": "Скопировать запрос «Недельная сводка» в буфер обмена",
    "Download Weekly Summary prompt as a .txt file": "Скачать запрос «Недельная сводка» как .txt",
    "e.g. 2 eggs on toast, or paste a product link — then Get stats": "Например: 2 яйца на тосте или ссылка на продукт — затем «Посчитать»",
    "How many portions this entry covers — the macros scale with it, so three of the same thing is one entry, not three": "Сколько порций в этой записи: БЖУ пересчитываются по ним, поэтому три одинаковых порции — одна запись, а не три",
    "Reads weight + impedance from a Fitdays/Lefu 8-electrode scale over Bluetooth; the server decodes the frames and computes body composition from your height / age / sex": "Считывает вес и импеданс с 8-электродных весов Fitdays/Lefu по Bluetooth; сервер расшифровывает пакеты и считает состав тела по вашему росту, возрасту и полу",
    "Logs every raw BLE frame so an unmatched firmware layout can be diagnosed": "Записывает каждый сырой пакет BLE, чтобы можно было разобрать неизвестный вариант прошивки",
    "Not filled by a scan: the scale reports a body-type value that tracks body fat, whereas Garmin's 1-9 rating means 9 = very muscular. Type it yourself if your other scale reports one.": "Сканированием не заполняется: весы выдают тип телосложения, который следует за жиром, а в оценке Garmin от 1 до 9 цифра 9 означает очень мускулистое тело. Введите значение сами, если оно есть у ваших других весов.",
    "Creatine, Vitamin D, Electrolytes": "Креатин, витамин D, электролиты",
    "Creatine · Vitamin D · Electrolytes": "Креатин · Витамин D · Электролиты",
    "Magnesium": "Магний",
    "Creatine": "Креатин",
    "Vitamin D": "Витамин D",
    "Electrolytes": "Электролиты",
    "Overnight mean is 22:00–08:00.": "Ночное среднее — за 22:00–08:00.",
    "Sleep stages": "Стадии сна",
    "Connected": "Подключено",
    "Theme: light": "Тема: светлая",
    "Theme: dark": "Тема: тёмная",
    "Theme: auto": "Тема: авто",
    "Late Caffeine": "Поздний кофеин",
    "Late Meal": "Поздний ужин",
    "Illness": "Болезнь",
    "Meditation": "Медитация",
    "Stretching": "Растяжка",
    "Sauna": "Сауна",
    "Cold Exposure": "Холодовое воздействие",
    "Ice Bath": "Ледяная ванна",
    "Heavy Meal": "Обильная еда",
    "Late Workout": "Поздняя тренировка",
    "Hydration": "Питьё воды",
    "Smoking": "Курение",
    "Travel": "Поездка",
    "Medication": "Лекарство",
    "Hot Tub": "Джакузи",
    "Massage": "Массаж",
    "Napping": "Дневной сон",
    "Screen Time Before Bed": "Экран перед сном",
    "Sleep Aid": "Снотворное",
    "Daytime Nap": "Дневной сон",
    "Allergy Symptoms": "Симптомы аллергии",
    "Asthma Symptoms": "Симптомы астмы",
    "Migraines": "Мигрени",
    "Migraine": "Мигрень",
    "Running": "Бег",
    "Walking": "Ходьба",
    "Cycling": "Велосипед",
    "Hiking": "Поход",
    "Swimming": "Плавание",
    "Strength Training": "Силовая тренировка",
    "Strength": "Силовая",
    "Yoga": "Йога",
    "Pilates": "Пилатес",
    "Cardio": "Кардио",
    "Indoor Cardio": "Кардио в помещении",
    "Treadmill Running": "Бег на дорожке",
    "Indoor Cycling": "Велотренажёр",
    "Elliptical": "Эллипс",
    "Rowing": "Гребля",
    "HIIT": "HIIT",
    "Trail Running": "Трейл",
    "Virtual Run": "Виртуальный бег",
    "Lap Swimming": "Плавание в бассейне",
    "Open Water Swimming": "Плавание на открытой воде",
    "Mountain Biking": "Горный велосипед",
    "Road Cycling": "Шоссейный велосипед",
    "Skiing": "Лыжи",
    "Stair Stepper": "Степпер",
    "Breathwork": "Дыхательная практика",
    "Apparent temp — max (°C)": "Ощущаемая температура — макс. (°C)",
    "Bedroom temp — max (°C)": "Температура в спальне — макс. (°C)",
    "Bedroom temp — mean (°C)": "Температура в спальне — средняя (°C)",
    "Bedroom temp — min (°C)": "Температура в спальне — мин. (°C)",
    "Bedroom temp — overnight (°C)": "Температура в спальне — за ночь (°C)",
    "Body battery (low)": "Body Battery (минимум)",
    "Body battery (peak)": "Body Battery (максимум)",
    "Body battery (wake)": "Body Battery (при пробуждении)",
    "Cycle day (1–40)": "День цикла (1–40)",
    "Deep sleep (s)": "Глубокий сон (с)",
    "Light sleep (s)": "Лёгкий сон (с)",
    "REM sleep (s)": "REM-сон (с)",
    "Total sleep (s)": "Общий сон (с)",
    "Flow intensity (0–3)": "Обильность (0–3)",
    "High-stress %": "Доля высокого стресса, %",
    "Humidity — mean (%)": "Влажность — средняя (%)",
    "Moderate-intensity min": "Минуты умеренной интенсивности",
    "Vigorous-intensity min": "Минуты высокой интенсивности",
    "Outside temp — max (°C)": "Температура на улице — макс. (°C)",
    "Outside temp — mean (°C)": "Температура на улице — средняя (°C)",
    "Outside temp — min (°C)": "Температура на улице — мин. (°C)",
    "Ozone (µg/m³)": "Озон (мкг/м³)",
    "Phase: Follicular (0/1)": "Фаза: фолликулярная (0/1)",
    "Phase: Luteal (0/1)": "Фаза: лютеиновая (0/1)",
    "Phase: Menstrual (0/1)": "Фаза: менструация (0/1)",
    "Phase: Ovulatory (0/1)": "Фаза: овуляторная (0/1)",
    "Pollen — birch": "Пыльца — берёза",
    "Pollen — grass": "Пыльца — злаки",
    "Precipitation (mm)": "Осадки (мм)",
    "Respiration (rpm)": "Дыхание (вдохов/мин)",
    "Resting HR (bpm)": "Пульс покоя (уд/мин)",
    "SpO2 avg (%)": "SpO2 средний (%)",
    "UV index — max": "УФ-индекс — макс.",
    "Wind — max (km/h)": "Ветер — макс. (км/ч)",
    "Nothing to ask": "Спрашивать не о чем",
    "Hill score": "Горный индекс",
    "Bedroom T from Home Assistant. Overnight mean is 22:00–08:00. Optimal bedroom T is roughly 18-25°C (Okamoto-Mizuno 2012 favours the cooler ~18°C end; Baniassadi 2023 found 20-25°C optimal in older adults).": "Температура в спальне из Home Assistant. Ночное среднее — за 22:00–08:00. Оптимальная температура в спальне примерно 18–25 °C (Okamoto-Mizuno 2012 предпочитает прохладные ~18 °C; Baniassadi 2023 нашли оптимум 20–25 °C у пожилых).",
    "ms": "мс",
    "bodyBatteryDuringSleep": "Body Battery во сне",
    "lowestSpo2Value": "Минимальный SpO2",
    "sedentarySeconds": "Сидячее время (с)",
    "Expand welcome": "Развернуть приветствие",
    "Conversation cleared. What would you like to know about your health data?": "Беседа очищена. Что вы хотите узнать о ваших данных о здоровье?",
    "No saved chat memory yet for this user.": "Для этого пользователя пока нет сохранённой памяти чата.",
    "Recent Chat Memory": "Недавняя память чата",
    "Your usuals": "Ваши привычные блюда",
  };

  // Названия инструментов ИИ в строке «Запрашиваю данные: …».
  const TOOLS_RU = {
    get_daily_metrics: 'ежедневные показатели',
    get_my_baselines: 'моя норма',
    get_sleep_data: 'данные сна',
    get_activity_history: 'история тренировок',
    get_body_composition: 'состав тела',
    get_checkins: 'самочувствие',
    get_daily_notes: 'заметки по дням',
    get_day_answers: 'ответы за день',
    get_environment_data: 'окружающая среда',
    get_environment_forecast: 'прогноз среды',
    get_bedroom_environment: 'условия в спальне',
    get_experiments: 'эксперименты',
    get_fitness_markers: 'показатели формы',
    get_glucose_data: 'глюкоза',
    get_heat_acclimation: 'адаптация к жаре',
    get_intraday_data: 'внутридневные данные',
    get_last_session_summary: 'итог прошлой беседы',
    get_lifestyle_analytics: 'анализ образа жизни',
    get_lifestyle_behaviors: 'привычки',
    get_meal_responses: 'реакция на еду',
    get_meal_suggestions: 'подсказки по питанию',
    get_menstrual_cycle: 'цикл',
    get_metric_correlations: 'связи показателей',
    get_overnight_physiology: 'физиология ночью',
    get_peak_time_of_day: 'пик по времени суток',
    get_recent_insights: 'недавние выводы',
    get_scale_readings: 'данные весов',
    get_training_readiness: 'готовность к тренировке',
    get_training_status: 'статус тренировок',
    get_user_profile: 'профиль',
    get_behavior_root_cause: 'причины отклонений',
    compare_behavior_impact: 'влияние привычек',
    compare_metric_with_behavior: 'показатель и привычки',
    detect_anomalies: 'поиск аномалий',
    find_anomalies: 'поиск аномалий',
    run_full_anomaly_scan: 'полный поиск аномалий',
    detect_illness_signature: 'признаки болезни',
    detect_metric_trend: 'тренд показателя',
    detect_trend: 'тренд',
    detect_social_jet_lag: 'социальный джетлаг',
    find_matching_behavior: 'похожие привычки',
    log_meal: 'запись приёма пищи',
    save_daily_note: 'сохранение заметки',
    save_user_note: 'сохранение заметки',
    start_experiment: 'запуск эксперимента',
  };
  // ---- шаблоны для текста, который app.js собирает на лету -------------------
  // pl(n, 'день', 'дня', 'дней') — склонение по числу
  const pl = (n, one, few, many) => {
    const a = Math.abs(parseInt(String(n).replace(/\D/g, ''), 10)) || 0;
    const m10 = a % 10, m100 = a % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  };
  const UNIT = { s: 'с', m: 'мин', h: 'ч', d: 'дн' };
  const ruDur = d => d.replace(/(\d+) h (\d+) min/, '$1 ч $2 мин').replace(/(\d+) min/, '$1 мин').replace(/(\d+) h\b/, '$1 ч');
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December'];
  const MONTHS_RU = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август',
    'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  const PART = { morning: 'утро', afternoon: 'день', evening: 'вечер' };
  const MOOD = { busy: ['загруженное', 'загруженный', 'загруженный'], active: ['активное', 'активный', 'активный'],
    steady: ['спокойное', 'спокойный', 'спокойный'] };
  const dayShape = m => m.split(', ').map(g => {
    const mm = g.match(/^(busy|active|steady) (.+)$/i);
    if (!mm) return g;
    const mood = MOOD[mm[1].toLowerCase()];
    const parts = mm[2].toLowerCase().split(' and ');
    if (parts[0] === 'all day') return `${mood[1]} весь день`;
    if (parts.length === 1) return `${parts[0] === 'morning' ? mood[0] : mood[1]} ${PART[parts[0]]}`;
    return `${mood[0]} ${parts.map(p => PART[p]).join(' и ')}`;
  }).join(', ');
  const CAUSES = { alcohol: 'алкоголь', 'late meal': 'поздний ужин', 'heavy meal': 'обильная еда',
    'late caffeine': 'кофеин вечером', illness: 'болезнь', 'late workout': 'поздняя тренировка' };
  const ruCauses = c => c.replace(/ and /g, ', ').split(', ').map(x => CAUSES[x.trim()] || x.trim()).join(', ');
  const ruEvidence = e => e
    .replace(/sleep stress (\d+) \(usually (\d+)\)/g, 'стресс во сне $1 (обычно $2)')
    .replace(/resting HR (\d+) \(usually (\d+)\)/g, 'пульс покоя $1 (обычно $2)')
    .replace(/HRV (\d+) \(usually (\d+)\)/g, 'ВСР $1 (обычно $2)');
  const ruActs = a => a.replace(/ and /g, ', ').split(', ').map(x => {
    const m = x.trim().match(/^(.+) \((.+)\)$/);
    return m ? `${RU[m[1]] || m[1]} (${ruDur(m[2])})` : x.trim();
  }).join(', ');
  const PATTERNS = [
    [/^Synced (\d+)([mhd]) ago$/, (_, n, u) => `Синхронизировано ${n} ${UNIT[u]} назад`],
    [/^Good (morning|afternoon|evening)(?:, (.+))?\.$/,
      (_, part, name) => `${{ morning: 'Доброе утро', afternoon: 'Добрый день', evening: 'Добрый вечер' }[part]}${name ? `, ${name}` : ''}.`],
    [/^\d[\d.,]* (?:kcal|g (?:protein|fibre|carbs))(?: · \d[\d.,]* (?:kcal|g (?:protein|fibre|carbs)))*$/,
      m => m.replace(/kcal/g, 'ккал').replace(/g protein/g, 'г белка').replace(/g fibre/g, 'г клетчатки').replace(/g carbs/g, 'г углеводов')],
    [/^Stress (\d+) for (.+)$/, (_, v, d) => `Стресс ${v} в течение ${ruDur(d)}`],
    [/^Heart rate (\d+) bpm while still$/, (_, v) => `Пульс ${v} уд/мин в покое`],
    [/^Glucose ([\d.]+) → ([\d.]+)$/, (_, a, b) => `Глюкоза ${a} → ${b}`],
    [/^Glucose down to ([\d.]+)$/, (_, v) => `Глюкоза упала до ${v}`],
    [/^On your feet for (.+)$/, (_, d) => `На ногах: ${ruDur(d)}`],
    [/^Awake for (.+)$/, (_, d) => `Не спали: ${ruDur(d)}`],
    [/^(\d+) of (\d+) answered$/, (_, a, b) => `Отвечено: ${a} из ${b}`],
    [/^(\d+) to answer$/, (_, n) => `Осталось ответить: ${n}`],
    [/^\+ (\d+) more days with questions — pick them on the calendar\.$/,
      (_, n) => `Ещё ${n} ${pl(n, 'день', 'дня', 'дней')} с вопросами — выберите их в календаре.`],
    [/^(?:(?:[Bb]usy|[Aa]ctive|[Ss]teady) (?:morning|afternoon|evening|all day)(?: and (?:afternoon|evening))*(?:, |$))+$/,
      m => { const s = dayShape(m); return s[0].toUpperCase() + s.slice(1); }],
    [/^Body Battery (\d+) → (\d+)( so far)?\.$/, (_, a, b, f) => `Body Battery: с ${a} до ${b}${f ? ' на данный момент' : ''}.`],
    [/^Stress peaked at (\d+) around (\d\d:\d\d)(?: \(you said: (.+)\))?\.$/,
      (_, v, t, said) => `Пик стресса ${v} около ${t}${said ? ` (вы ответили: ${RU[said] || said})` : ''}.`],
    [/^Glucose ([\d.]+)–([\d.]+) mmol\/L, (\d+)% in range(?:, (\d+) lows?)?\.$/,
      (_, a, b, p, n) => `Глюкоза ${a}–${b} ммоль/л, ${p}% в диапазоне${n ? `, ${n} ${pl(n, 'падение', 'падения', 'падений')} ниже нормы` : ''}.`],
    [/^([\d,]+) steps\.$/, (_, n) => `${n} ${pl(n, 'шаг', 'шага', 'шагов')}.`],
    [/^([\d.,]+(?: g)?) to go$/, (_, v) => `Осталось ${v.replace(' g', ' г')}`],
    [/^([\d.,]+(?: g)?) left$/, (_, v) => `Осталось ${v.replace(' g', ' г')}`],
    [/^([\d.,]+(?: g)?) over$/, (_, v) => `Превышено на ${v.replace(' g', ' г')}`],
    [/^\/ ([\d.,]+) points$/, (_, v) => `/ ${v} балл.`],
    [/^(\d+) plants? · ✓ goal reached$/, (_, n) => `${n} ${pl(n, 'растение', 'растения', 'растений')} · ✓ цель достигнута`],
    [/^(\d+) plants? · ([\d.]+) to go$/, (_, n, v) => `${n} ${pl(n, 'растение', 'растения', 'растений')} · осталось ${v}`],
    [/^Goal \((\d+)\)$/, (_, n) => `Цель (${n})`],
    [/^Totals may read low: (.+)\.$/, (_, w) => `Итоги могут быть занижены: ${w.replace(/(\d+) without (\w+)/g, '$1 без данных: $2')}.`],
    [/^Calorie target from your Garmin Connect nutrition goal \(([\d,]+) kcal(?:, ([\d,]+) with today's activity)?\)\.$/,
      (_, a, b) => `Цель по калориям взята из вашей цели по питанию в Garmin Connect (${a} ккал${b ? `, с учётом сегодняшней активности ${b}` : ''}).`],
    [/^Logged (\d+) supplements$/, (_, n) => `Записано добавок: ${n}`],
    [/^✓ Logged (\d\d:\d\d)$/, (_, t) => `✓ Записано в ${t}`],
    [/^Logged in as (.+)$/, (_, u) => `Вы вошли как ${u}`],
    [/^Logged (.+)$/, (_, what) => `Записано: ${what}`],
    [/^Could not log: (.+)$/, (_, why) => `Не удалось записать: ${why}`],
    [/^No check-ins logged on (\S+)\.$/, (_, d) => `За ${d} отметок нет.`],
    [/^Glucose \((.+)\)$/, (_, u) => `Глюкоза (${u})`],
    [/^Tight range (.+)$/, (_, r) => `Узкий диапазон ${r}`],
    [/^In ([\d.]+)–([\d.]+)$/, (_, a, b) => `В диапазоне ${a}–${b}`],
    [/^(\d) \/ 5$/, (_, n) => `${n} / 5`],
    [/^([+−-][\d.,]+) vs 7d avg$/, (_, d) => `${d} к ср. за 7 дн.`],
    [/^(\d+)h (\d+)m asleep$/, (_, h, m) => `Сон: ${h} ч ${m} мин`],
    [/^(Deep|REM|Light|Awake) (\d+)h (\d+)m$/,
      (_, st, h, m) => `${{ Deep: 'Глубокий', REM: 'REM', Light: 'Лёгкий', Awake: 'Бодрствование' }[st]} ${h} ч ${m} мин`],
    [/^(\d+) to (\d+)$/, (_, a, b) => `${a}–${b}`],
    [new RegExp(`^(${MONTHS.join('|')}) (\\d{4})$`),
      (_, mon, y) => `${MONTHS_RU[MONTHS.indexOf(mon)][0].toUpperCase()}${MONTHS_RU[MONTHS.indexOf(mon)].slice(1)} ${y}`],
    [/^([\d.]+) hours$/, (_, h) => `${h} ч`],
    [/^On the night to (.+) you slept$/, (_, d) => `В ночь на ${d} вы спали`],
    [/^Overnight HRV is$/, () => 'Ночная ВСР:'],
    [/^Yesterday's steps came in$/, () => 'Вчерашние шаги:'],
    [/^\. (Overnight HRV|Yesterday's steps) (is|came in)$/,
      (_, w) => (w === 'Overnight HRV' ? '. Ночная ВСР:' : '. Вчерашние шаги:')],
    [/^at (\d+) ms, and yesterday's steps came in$/, (_, n) => `, ${n} мс; вчерашние шаги:`],
    [/^at (\d+) ms\.$/, (_, n) => `, ${n} мс.`],
    [/^([\d,]+) (over|under)$/, (_, n, d) => `на ${n} ${d === 'over' ? 'больше' : 'меньше'}`],
    // ---- общие ----
    [/^(\d+) charts?$/, (_, n) => `${n} ${pl(n, 'график', 'графика', 'графиков')}`],
    [/^(\d+) days?$/, (_, n) => `${n} ${pl(n, 'день', 'дня', 'дней')}`],
    [/^(\d+)d ago$/, (_, n) => (n === '0' ? 'сегодня' : `${n} ${pl(n, 'день', 'дня', 'дней')} назад`)],
    [/^(\d+)h ago$/, (_, n) => `${n} ч назад`],
    [/^(\d+)m ago$/, (_, n) => `${n} мин назад`],
    [/^Tier ([A-C])$/, (_, t) => `Уровень ${t}`],
    [/^Peak: (.+) \((\d+)\)$/, (_, r, v) => `Пик: ${r} (${v})`],
    [/^Slump: (.+) \((\d+)\)$/, (_, r, v) => `Спад: ${r} (${v})`],
    [/^Current SRI: (.+) \/ 100$/, (_, v) => `Текущий индекс регулярности сна: ${v} / 100`],
    [/^Median ([\d,]+) steps · (\d+)% of days ≥ 7\.5k · ([\d.]+)% ≥ 10k$/,
      (_, m, a, b) => `Медиана ${m} ${pl(m, 'шаг', 'шага', 'шагов')} · ${a}% дней ≥ 7,5 тыс. · ${b}% ≥ 10 тыс.`],
    [/^(\d+)% of days ≥7,000 · last (\d+) days$/,
      (_, p, n) => `${p}% дней ≥7 000 · последние ${n} ${pl(n, 'день', 'дня', 'дней')}`],
    [/^(\d+) short$/, (_, n) => `не хватает ${n}`],
    [/^of (\d+)$/, (_, n) => `из ${n}`],
    [/^(\d+) active days$/, (_, n) => `${n} ${pl(n, 'активный день', 'активных дня', 'активных дней')}`],
    [/^([\d,.]+) min\/week · target ≥2 days, 30–60 min\. Recorded sessions only$/,
      (_, m) => `${m} мин/нед · цель ≥2 дней по 30–60 мин. Только записанные тренировки`],
    [/^(\d+) of (\d+) days had a brisk 30-min bout \(≥100 steps\/min\)$/,
      (_, a, b) => `В ${a} из ${b} ${pl(b, 'дня', 'дней', 'дней')} была бодрая 30-минутная ходьба (≥100 шагов/мин)`],
    [/^([\d.]+) now vs ([\d.]+) two months ago \(medians\)$/, (_, a, b) => `Сейчас ${a}, два месяца назад ${b} (медианы)`],
    [/^\(str (\d+) \/ end (\d+)\)$/, (_, a, b) => `(сила ${a} / выносливость ${b})`],
    [/^High-stress threshold: (.+) stress$/, (_, v) => `Порог высокого стресса: ${v} стресса`],
    [/^([+−-]\d+)pp$/, (_, v) => `${v} п.п.`],
    [/^OR ([\d.]+)$/, (_, v) => `ОШ ${v.replace('.', ',')}`],
    [/^([\d.]+) °C max$/, (_, v) => `${v} °C макс.`],
    [/^([\d.]+) °C min$/, (_, v) => `${v} °C мин.`],
    [/^PM2\.5 ([\d.]+) µg\/m³$/, (_, v) => `PM2.5 ${v} мкг/м³`],
    [/^Pollen peak (\d+) grains\/m³$/, (_, v) => `Пик пыльцы ${v} зёрен/м³`],
    [/^(Grass|Birch|Ragweed|Olive|Alder|Mugwort): (Low|Moderate|High|Very High) \(([\d.]+)\)$/,
      (_, s, l, v) => `${{ Grass: 'Злаки', Birch: 'Берёза', Ragweed: 'Амброзия', Olive: 'Олива', Alder: 'Ольха', Mugwort: 'Полынь' }[s]}: ${{ Low: 'низкий', Moderate: 'умеренный', High: 'высокий', 'Very High': 'очень высокий' }[l]} (${v})`],
    [/^· Day (\d+) of ~(\d+)$/, (_, a, b) => `· день ${a} из ~${b}`],
    [/^· day (\d+) \/ ~(\d+) · (\d+) cycles? starts? in window$/, (_, a, b, c) => `· день ${a} / ~${b} · начал${c === '1' ? 'ся' : 'ись'} циклов в периоде: ${c}`],
    [/^(\d+) cycles? · mean ([\d.]+) d · range (\d+)–(\d+) d$/,
      (_, n, m, a, b) => `${n} ${pl(n, 'цикл', 'цикла', 'циклов')} · среднее ${m} дн · диапазон ${a}–${b} дн`],
    [/^(.+) \((\d+)\)$/, (_, name, n) => (Object.prototype.hasOwnProperty.call(RU, name) ? `${RU[name]} (${n})` : null)],
    [/^([↑↓]) (\d+) bpm (.+)$/, (_, a, n, rest) => `${a} ${n} уд/мин ${rest}`],
    // ---- всплывающие подсказки на графиках ----
    [/^(.+) · (\d{4}-\d\d-\d\d) z = (.+)$/, (_, n, d, z) => `${RU[n] || n} · ${d} z = ${z}`],
    [/^(.+) ↔ (.+): (-?[\d.]+)$/, (_, a, b, r) => `${RU[a] || a} ↔ ${RU[b] || b}: ${r}`],
    [/^(.+) & (.+): (\d+) days?$/, (_, a, b, n) => `${RU[a] || a} и ${RU[b] || b}: ${n} ${pl(n, 'день', 'дня', 'дней')}`],
    [/^(p=[\d.]+) · not significant \(FDR q=0\.05\)$/, (_, p) => `${p} · не значимо (FDR q=0,05)`],
    [/^(p=[\d.]+) · significant \(FDR q=0\.05\)$/, (_, p) => `${p} · значимо (FDR q=0,05)`],
    [/^(\d{4}-\d\d-\d\d) · (Menstrual|Follicular|Ovulatory|Luteal) · day (\d+)(?: · flow (\w+))?$/,
      (_, d, ph, n, fl) => `${d} · ${RU[ph]} · день ${n}${fl ? ` · обильность: ${{ LIGHT: 'слабая', MEDIUM: 'средняя', HEAVY: 'сильная', SPOTTING: 'мазня' }[fl] || fl.toLowerCase()}` : ''}`],
    [/^(.+) · (\d{4}-\d\d-\d\d) · ([\d.]+|—)$/, (_, n, d, v) => `${RU[n] || n} · ${d} · ${v}`],
    [/^Log (.+) now$/, (_, s) => `Записать «${RU[s] || s}» сейчас`],
    [/^\+ (Creatine|Vitamin D|Electrolytes|Magnesium)$/, (_, s) => `+ ${RU[s] || s}`],
    [/^Last DB write: (.+)$/, (_, t) => `Последняя запись в БД: ${t}`],
    [/^No meals logged on (\S+)\.$/, (_, d) => `За ${d} блюда не записаны.`],
    [/^(\d+) question\(s\) waiting$/, (_, n) => `Ждут ответа вопросов: ${n}`],
    // ---- «Мой день»: предложения собирает сервер ----
    [/^Slept (.+?)(?: \(sleep score (\d+)\))?\.$/, (_, d, s) => `Вы спали ${ruDur(d)}${s ? ` (оценка сна ${s})` : ''}.`],
    [/^Short night: (.+?) asleep(?: \(sleep score (\d+)\))?\.$/, (_, d, s) => `Короткая ночь: сон ${ruDur(d)}${s ? ` (оценка сна ${s})` : ''}.`],
    [/^Awake in the night around (.+)\.$/, (_, t) => `Вы просыпались ночью около ${t.replace(/ and /g, ' и ')}.`],
    [/^Restless night — (.+)\.$/, (_, e) => `Беспокойная ночь — ${ruEvidence(e)}.`],
    [/^Strain this morning — (.+)\.$/, (_, e) => `Утром признаки перегрузки — ${ruEvidence(e)}.`],
    [/^Likely: (.+)\.$/, (_, c) => `Вероятные причины: ${ruCauses(c)}.`],
    [/^You said: (.+)\.$/, (_, w) => `Вы ответили: ${w.split(' — ').map(x => RU[x] || x).join(' — ')}.`],
    [/^Recovery normal \(resting HR (\d+), HRV (\d+)\)\.$/, (_, a, b) => `Восстановление в норме (пульс покоя ${a}, ВСР ${b}).`],
    [/^Body Battery peaked (\d+), now (\d+)\.$/, (_, a, b) => `Body Battery достиг ${a}, сейчас ${b}.`],
    [/^Stress ran high (once|(\d+)×) — biggest (\d+) at (\d\d:\d\d)\.$/,
      (_, w, n, p, t) => `Стресс был высоким ${w === 'once' ? 'один раз' : `${n} ${pl(n, 'раз', 'раза', 'раз')}`} — максимум ${p} в ${t}.`],
    [/^No big stress spikes\.$/, () => 'Сильных пиков стресса не было.'],
    [/^Did (.+)\.$/, (_, a) => `Вы занимались: ${ruActs(a)}.`],
    [/^No workouts recorded\.$/, () => 'Тренировок не записано.'],
    [/^([\d,]+) steps so far\.$/, (_, n) => `Пока ${n} ${pl(n, 'шаг', 'шага', 'шагов')}.`],
    [/^Glucose in range (\d+)% \(([\d.]+)–([\d.]+) mmol\/L\)\.$/, (_, p, a, b) => `Глюкоза в диапазоне ${p}% (${a}–${b} ммоль/л).`],
    [/^Biggest rise \+([\d.]+) at (\d\d:\d\d)(?: after (.+))?\.$/,
      (_, r, t, a) => `Самый большой подъём +${r} в ${t}${a ? ` после: ${a.replace(/ \+ (\d+) more$/, ' + ещё $1')}` : ''}.`],
    [/^(\d+) lows? under ([\d.]+)\.$/, (_, n, v) => `${n} ${pl(n, 'падение', 'падения', 'падений')} ниже ${v}.`],
    [/^(.+) you flagged as sensor pressure left out\.$/, (_, d) => `Исключено ${ruDur(d)}: вы отметили давление на датчик.`],
    [/^(\d+) moments? still to explain\.$/, (_, n) => `Осталось объяснить: ${n} ${pl(n, 'момент', 'момента', 'моментов')}.`],
    [/^Everything's explained\.$/, () => 'Всё объяснено.'],
    [/^(.+?) (\d+ h \d\d min|\d+ min)\.$/, (_, n, d) => (RU[n] ? `${RU[n]} ${ruDur(d)}.` : null)],
    [/^Glucose down to ([\d.]+) — sensor pressure$/, (_, v) => `Глюкоза упала до ${v} — давление на датчик`],
    // ---- моменты дня: части текста, разделённые « · » ----
    [/^(\d+ h \d+ min|\d+ min) after (.+?)( \(post-meal dip\))?$/, (_, d, w, dip) => `${ruDur(d)} после: ${w}${dip ? ' (спад после еды)' : ''}`],
    [/^sitting still$/, () => 'сидел без движения'],
    [/^([\d,]+) steps$/, (_, n) => `${n} ${pl(n, 'шаг', 'шага', 'шагов')}`],
    [/^([\d,]+) steps, not recorded as an activity$/, (_, n) => `${n} ${pl(n, 'шаг', 'шага', 'шагов')}, не записано как тренировка`],
    [/^Body Battery (\d+) → (\d+)$/, (_, a, b) => `Body Battery ${a} → ${b}`],
    [/^heart rate up to (\d+) bpm$/, (_, v) => `пульс до ${v} уд/мин`],
    [/^No activity recorded$/, () => 'Активность не записана'],
    [/^during or just after activity$/, () => 'во время или сразу после активности'],
    [/^sensor's first day — readings can run low$/, () => 'первый день датчика — показания могут быть занижены'],
    [/^Up ([\d.]+) mmol\/L in (.+)$/, (_, v, d) => `Рост на ${v} ммоль/л за ${ruDur(d)}`],
    [/^(\d+ h \d+ min|\d+ min) asleep$/, (_, d) => `сон ${ruDur(d)}`],
    [/^score (\d+)$/, (_, v) => `оценка ${v}`],
    [/^woke on Body Battery (\d+)$/, (_, v) => `проснулись с Body Battery ${v}`],
    [/^([\d.]+) g carbs$/, (_, v) => `${v} г углеводов`],
    [/^glucose ([\d.]+) → ([\d.]+)$/, (_, a, b) => `глюкоза ${a} → ${b}`],
    [/^avg (\d+) bpm$/, (_, v) => `в среднем ${v} уд/мин`],
    [/^(.+) at ≥ (\d+) bpm \(resting (\d+)\)$/, (_, d, v, r) => `${ruDur(d)} при ≥ ${v} уд/мин (покой ${r})`],
    [/^little movement$/, () => 'почти без движения'],
    [/^(.+) under ([\d.]+)$/, (_, d, v) => `${ruDur(d)} ниже ${v}`],
    [/^(.+) after falling asleep$/, (_, d) => `через ${ruDur(d)} после засыпания`],
    [/^sleep stress (\d+) \(usually (\d+)\)$/, (_, v, u) => `стресс во сне ${v} (обычно ${u})`],
    [/^resting HR (\d+) \(usually (\d+)\)$/, (_, v, u) => `пульс покоя ${v} (обычно ${u})`],
    [/^HRV (\d+) \(usually (\d+)\)$/, (_, v, u) => `ВСР ${v} (обычно ${u})`],
    [/^likely: (.+)$/, (_, c) => `вероятно: ${ruCauses(c)}`],
    [/^while asleep$/, () => 'во сне'],
    [/^coming back up from a low$/, () => 'восстановление после падения'],
    [/^the reading recovering after sensor pressure$/, () => 'показания восстанавливаются после давления на датчик'],
    [/^Left out of the day's glucose numbers because you said the sensor was lain on$/,
      () => 'Исключено из данных по глюкозе за день: вы отметили, что лежали на датчике'],
    [/^(\d+ h \d+ min|\d+ min)$/, (_, d) => ruDur(d)],
    [/^(\d+(?:\.\d+)?)k$/, (_, n) => `${n} тыс.`],
    [/^(.*\d) ms(\s.*)?$/, (_, a, b) => `${a} мс${b || ''}`],
    [/^· (.+)$/, (_, r) => { const t = lookup(r, 1); return t == null ? null : '· ' + t; }],
    [/^Showing (\d+) behaviou?rs with ≥(\d+) occurrences\. Bars show the average SLEEP on days WITH vs WITHOUT the behavior\.(?: † (.+?): the gap mostly closes once drinking days are removed — alcohol is doing the work)?/,
      (_, n, k, b) => `Показано привычек: ${n} (≥${k} случаев). Столбики показывают средний СОН в дни С привычкой и БЕЗ неё.${b ? ` † ${RU[b] || b}: разница почти исчезает, если убрать дни с алкоголем — работает именно алкоголь` : ''}`],
    [/^Querying: (.+?)…?$/, (_, names) => 'Запрашиваю данные: ' + names.split(/,\s*/).map(n => TOOLS_RU[n] || n).join(', ') + '…'],
    [/^Error: (.+)$/, (_, e) => 'Ошибка: ' + e],
    [/^Connection error: (.+)$/, (_, e) => 'Ошибка соединения: ' + e],
    [/^Failed to load history: (.+)$/, (_, e) => 'Не удалось загрузить историю: ' + e],
    [/^Estimate \((low|medium|high) confidence\)(?:: (.+?))?\. (.*?)\s*Check, then save\.$/, (_, c, items, notes) =>
      `Оценка (уверенность: ${{ low: 'низкая', medium: 'средняя', high: 'высокая' }[c]})${items ? ': ' + items.replace(/(\d) g\b/g, '$1 г') : ''}. ` +
      `${(notes || '').replace(/\((\d+) photos? could not be read\.\)/, '(не удалось прочитать фото: $1.)')} Проверьте и сохраните.`.replace(/\s+/g, ' ')],
    [/^Read from the page\. (.*?)\s*Set × for how much you had, then save\.$/, (_, notes) =>
      `Данные взяты со страницы. ${notes} Укажите ×, сколько вы съели, и сохраните.`.replace(/\s+/g, ' ')],
    [/^(.+?): macros for (\d+) g( \(one serving\)| \(per 100 g — set your grams\))?\. Check, then save\.$/, (_, name, g, tail) =>
      `${name}: БЖУ на ${g} г${tail ? (tail.includes('one serving') ? ' (одна порция)' : ' (на 100 г: укажите свои граммы)') : ''}. Проверьте и сохраните.`],
    [/^You had "(.+)" ~([\d.]+)h ago — how's your energy and focus right now\?$/, (_, d, h) =>
      `Вы ели «${d}» ~${h.replace('.', ',')} ч назад. Как сейчас ваши энергия и концентрация?`],
    [/^for (\d{1,2}:\d{2})$/, (_, t) => `на ${t}`],
  ];

  // ---- научные подсказки (i): нормализованный текст оригинала -> русский HTML --
  const TIPS = {
    "Garmin's composite sleep quality score (0–100) from sleep stages, restlessness & SpO₂ dips. Most recent complete night.≥80 good · 60–79 fair · <60 poor": "Комплексная оценка качества сна от Garmin (0–100): учитывает фазы сна, беспокойство и падения SpO₂. Последняя полностью завершённая ночь.<br><br>≥80 хорошо · 60–79 удовлетворительно · <60 плохо",
    "Heart rate at rest, measured during sleep. Lower is better for cardiovascular fitness. Last night's reading.≤58 bpm good · ≤65 fair · >65 elevated": "Пульс в покое, измеренный во время сна. Чем ниже, тем лучше для сердечно-сосудистой формы. Показатель прошлой ночи.<br><br>≤58 уд/мин хорошо · ≤65 удовлетворительно · >65 повышен",
    "Heart Rate Variability — millisecond variation between heartbeats overnight. Higher = better recovery & nervous system readiness. Last night's reading.≥50 ms good · ≥35 ms fair · <35 ms low": "Вариабельность сердечного ритма (ВСР) — разброс интервалов между ударами сердца за ночь, в миллисекундах. Чем выше, тем лучше восстановление и готовность нервной системы. Показатель прошлой ночи.<br><br>≥50 мс хорошо · ≥35 мс удовлетворительно · <35 мс низкая",
    "Garmin's energy reserve score (0–100) at the moment you woke up. Powered by overnight HRV, sleep quality, and stress recovery.≥70 well rested · ≥50 moderate · <50 drained": "Оценка запаса энергии по версии Garmin (0–100) в момент пробуждения. Рассчитывается по ночной ВСР, качеству сна и восстановлению после стресса.<br><br>≥70 хорошо отдохнули · ≥50 умеренно · <50 силы на исходе",
    "Total steps from the last fully completed day. Today's count is excluded — it's still accumulating and would undercount your day.≥10,000 good · ≥7,000 fair · <7,000 low": "Сумма шагов за последний полностью завершённый день. Сегодняшний день не учитывается: он ещё не закончился, и число занизило бы итог.<br><br>≥10 000 хорошо · ≥7 000 удовлетворительно · <7 000 мало",
    "[Tier B] Garmin \"stress\" is HRV-derived physiological / autonomic strain, not validated mental stress. A high score can follow alcohol, illness, heat, pain, caffeine, late exercise or emotional stress — interpret with context.≤20% calm · ≤35% moderate · >35% high": "<b>[Уровень B]</b> «Стресс» по Garmin вычисляется из ВСР и отражает <em>физиологическую / вегетативную нагрузку</em>, а не подтверждённый психологический стресс. Высокое значение может быть после алкоголя, болезни, жары, боли, кофеина, поздней тренировки или эмоционального напряжения — оценивайте с учётом контекста.<br><br>≤20% спокойно · ≤35% умеренно · >35% высоко",
    "[Tier B] Hourly composite readiness index (0–100) across waking hours, blending your own Garmin autonomic strain (inverted), Body Battery, subjective energy check-ins and CGM time-in-range when available. Each signal is z-scored against your personal history; the shaded band shows the 95% confidence interval across days. Personal pattern only, not a clinical score.": "<b>[Уровень B]</b> Почасовой сводный индекс готовности (0–100) за время бодрствования. Объединяет вашу вегетативную нагрузку по Garmin (с обратным знаком), Body Battery, субъективные оценки энергии и время в целевом диапазоне глюкозы (CGM), если они есть. Каждый сигнал стандартизован (z-оценка) относительно вашей истории; закрашенная полоса — 95%-й доверительный интервал по дням. Это только ваша личная закономерность, а не клиническая оценка.",
    "[Tier B, medium-confidence measurement] Device-estimated deep, REM, light and awake minutes per night. Consumer wearables differ meaningfully from polysomnography (Chinoy 2021; Schyvens 2024 Garmin validation) — Garmin tends to overestimate light and underestimate deep in some studies. Read as a personal trend vs your own baseline, not clinical staging. Do not treat the 13–23% deep-sleep population norm as a clinical deficit.": "<b>[Уровень B, измерение средней достоверности]</b> Оценка устройства: минуты глубокого сна, REM, лёгкого сна и бодрствования за ночь. Потребительские трекеры заметно расходятся с полисомнографией (Chinoy 2021; проверка Garmin: Schyvens 2024) — в ряде исследований Garmin завышает лёгкий сон и занижает глубокий. Смотрите на <em>личную динамику относительно собственной нормы</em>, а не как на клиническую стадию сна. Популяционную норму глубокого сна 13–23% не следует считать клиническим дефицитом.",
    "Each metric is expressed as a % of its 7-day rolling average, so all four fit on one scale. A drop below 100% means that metric is below your recent norm — useful for spotting multi-signal bad days.": "Каждый показатель выражен в процентах от его скользящего среднего за 7 дней, поэтому все четыре помещаются на одну шкалу. Значение ниже 100% означает, что показатель ниже вашей недавней нормы — удобно находить дни, когда плохо сразу несколько сигналов.",
    "[Tier B] Daily autonomic strain (\"stress\") plotted against Body Battery — both are HRV-derived, so this is two views of the same underlying signal. Not validated as mental stress. Confounders include alcohol, illness, heat, caffeine, late exercise, dehydration and luteal-phase physiology.": "<b>[Уровень B]</b> Дневная вегетативная нагрузка («стресс») в сопоставлении с Body Battery. Оба показателя вычисляются из ВСР, так что это два взгляда на один и тот же сигнал. Не подтверждён как <em>психологический</em> стресс. На него влияют алкоголь, болезнь, жара, кофеин, поздние тренировки, обезвоживание и лютеиновая фаза цикла.",
    "[Tier C] Load-spike context signal — ACWR compares your 7-day load vs your 28-day average. Useful for flagging sudden ramp-ups, but Gabbett 2016 has been heavily critiqued (Impellizzeri 2020, BJSM; Wang 2024, BJSM): ACWR alone is not a validated injury predictor.0.8–1.3 = typical · >1.5 = recent spike — consider easing back": "<b>[Уровень C]</b> <em>Контекстный сигнал всплеска нагрузки</em> — ACWR сравнивает нагрузку за 7 дней со средней за 28 дней. Помогает заметить резкий рост нагрузки, но подход Gabbett 2016 подвергся серьёзной критике (Impellizzeri 2020, BJSM; Wang 2024, BJSM): один ACWR <em>не является</em> подтверждённым предиктором травм.<br><br>0,8–1,3 = обычная нагрузка · >1,5 = недавний всплеск — стоит снизить темп",
    "[Device metric] Garmin's estimate of how adapted your body is to exercising in heat, as a percentage. It builds with repeated heat exposure and decays over roughly 1–2 weeks without it — this is what \"how long it takes to adjust to outside temperature\" refers to. Requires training in temperatures above ~22 °C to accumulate. Only shown when your device reports it.": "<b>[Метрика устройства]</b> Оценка Garmin того, насколько ваш организм адаптирован к тренировкам в жару, в процентах. Растёт при регулярном воздействии жары и спадает примерно за 1–2 недели без неё — именно это имеется в виду под «сколько времени нужно, чтобы привыкнуть к температуре на улице». Для накопления нужны тренировки при температуре выше ~22&nbsp;°C. Показывается, только если ваше устройство передаёт этот показатель.",
    "Weight, body fat % and muscle mass from your scale or manual Garmin Connect entries. Smart-scale body fat / muscle figures are impedance estimates, not measurements — best read as a personal trend, not absolute values. Weight itself is accurate.": "Вес, процент жира и мышечная масса по данным ваших весов или ручным записям в Garmin Connect. Показатели жира и мышц у умных весов — это <b>оценки по импедансу</b>, а не измерения: ориентируйтесь на личную динамику, а не на абсолютные значения. Сам вес измеряется точно.",
    "Body water %, bone mass and visceral-fat rating from smart-scale weigh-ins synced via Garmin Connect. All are bio-impedance estimates — hydration, recent meals and exercise shift them day to day, so track the trend against your own baseline rather than single readings. Only shown when your scale reports these fields.": "Процент воды в организме, масса костей и уровень висцерального жира по взвешиваниям на умных весах, синхронизированным через Garmin Connect. Все показатели — <b>оценки по биоимпедансу</b>: водный баланс, недавняя еда и тренировки сдвигают их изо дня в день, поэтому следите за динамикой относительно собственной нормы, а не за отдельными замерами. Показывается, только если ваши весы передают эти поля.",
    "[Personal trend, not diagnostic] FreeStyle Libre readings in mmol/L, from Juggluco / xDrip+ (Nightscout feed) or a LibreView CSV import. The shaded band is the non-diabetic “tight range” 3.9–7.8. The sensor reads tissue fluid ~5–15 min behind blood, roughly ±10% (worse when low). Two artefacts are greyed and left out of the daily figures: the first 24 h of each sensor (least accurate) and overnight compression lows — sudden short dips from lying on the sensor arm.": "<b>[Личная динамика, не диагностика]</b> Показания FreeStyle Libre в ммоль/л из Juggluco / xDrip+ (поток Nightscout) или из импорта CSV из LibreView. Закрашенная полоса — «узкий диапазон» для людей без диабета, 3,9–7,8. Датчик измеряет глюкозу в тканевой жидкости, которая отстаёт от крови примерно на 5–15 минут, погрешность около ±10% (хуже при низких значениях). Два вида артефактов выделены серым и не входят в дневные итоги: <b>первые 24 часа работы каждого датчика</b> (наименее точные) и ночные <b>«провалы от сдавливания»</b> — внезапные короткие падения от того, что вы лежите на руке с датчиком.",
    "[Personal n-of-1 data] For each logged meal with sensor coverage: rise (peak above the 30 min before eating, within 2 h), the time it peaked, the area above baseline, and the dip — how far glucose fell below baseline 2–4 h later, which predicts hunger and energy slumps (Wyatt 2021, PREDICT 2). Meals eaten within 2 h of another, with a workout between eating and the peak, or eaten from a low (baseline under 4.0, or straight after a workout) are flagged and left out of the food ranking; a walk afterwards is not a reason to discard a meal. A food is only marked reliable after 3 clean servings — the same meal’s response varies a lot between days (Hall 2018; Berry 2020).": "<b>[Личные данные n-of-1]</b> Для каждого записанного приёма пищи, который покрыт данными датчика: <b>подъём</b> (пик относительно 30 минут до еды, в течение 2 часов), время пика, площадь над базовым уровнем и <b>провал</b> — насколько глюкоза упала <i>ниже</i> базового уровня через 2–4 часа; он предсказывает голод и упадок сил (Wyatt 2021, PREDICT 2). Приёмы пищи, которые были менее чем за 2 часа до другого, с тренировкой между едой и пиком или начатые с низкого уровня (базовый ниже 4,0 или сразу после тренировки), помечаются и не попадают в рейтинг продуктов; прогулка после еды не повод отбрасывать приём. Продукт считается надёжным только после 3 «чистых» порций — реакция на одно и то же блюдо сильно меняется изо дня в день (Hall 2018; Berry 2020).",
    "[Tier B, medium-confidence measurement] Fat mass, fat-free mass and estimated BMR from Bluetooth scans of your 8-electrode scale, decoded server-side from the raw impedance frames. These are bio-impedance estimates, not lab measurements — hydration, meals and exercise timing shift them day to day, so read the trend against your own baseline rather than any single reading. Only shown once a Bluetooth scan has produced a reading.": "<b>[Уровень B, измерение средней достоверности]</b> Масса жира, безжировая масса и расчётный базовый обмен веществ (BMR) по Bluetooth-сканам ваших 8-электродных весов: расшифровываются на сервере из «сырых» кадров импеданса. Это <b>оценки по биоимпедансу</b>, а не лабораторные измерения: водный баланс, еда и время тренировок сдвигают их изо дня в день, поэтому смотрите на динамику относительно собственной нормы, а не на отдельный замер. Показывается, только когда Bluetooth-скан дал результат.",
    "[Tier B, medium-confidence measurement] Muscle in each arm, leg and the trunk as a percentage of the standard for your height and weight, from Fitdays’ own body-composition model applied to the scale’s 10 segmental impedance readings (two frequencies across five body segments). Above 100% means more muscle than standard. Garmin Connect cannot store per-limb data, so this history lives only here. Bio-impedance estimates — compare against your own trend, and note hydration and recent exercise shift them.": "<b>[Уровень B, измерение средней достоверности]</b> Мышцы каждой руки, ноги и туловища в процентах от стандарта для вашего роста и веса — по собственной модели состава тела Fitdays, применённой к 10 сегментным показаниям импеданса весов (две частоты на пять сегментов тела). Выше 100% — мышц больше стандарта. Garmin Connect не хранит данные по отдельным конечностям, поэтому эта история есть только здесь. Это оценки по биоимпедансу: сравнивайте с собственной динамикой и помните, что водный баланс и недавние тренировки сдвигают их.",
    "[Tier B, medium-confidence measurement] Fat in each arm, leg and the trunk as a percentage of the standard for your height and weight, from Fitdays’ body-composition model. The vendor app labels segmental fat an inferred value — it is derived from the impedance readings, not measured per limb — so treat left/right differences of a few points as noise. Kept locally; Garmin Connect has no field for it.": "<b>[Уровень B, измерение средней достоверности]</b> Жир каждой руки, ноги и туловища в процентах от стандарта для вашего роста и веса — по модели состава тела Fitdays. Приложение производителя называет сегментный жир <b>выведенным</b> значением: оно рассчитывается из показаний импеданса, а не измеряется по каждой конечности, поэтому различия между левой и правой стороной в несколько пунктов считайте шумом. Хранится локально, в Garmin Connect для него нет поля.",
    "Each cell shows how far that day's metric was from your 30-day average, measured in standard deviations (z-score). Green = above your norm · Red = below your norm · Darker = further from normal. Useful for spotting clusters of good or bad days.": "В каждой клетке показано, насколько показатель за этот день отличался от вашего среднего за 30 дней, в стандартных отклонениях (z-оценка). Зелёный — выше вашей нормы · красный — ниже нормы · чем темнее, тем дальше от нормы. Помогает находить серии хороших или плохих дней.",
    "GPS track for any activity in the selected date range. Click an activity to view its route, distance, and per-point heart rate on the map.": "GPS-трек любой активности за выбранный период. Нажмите на активность, чтобы увидеть на карте маршрут, дистанцию и пульс в каждой точке.",
    "[Tier B] Current cycle phase, day-of-cycle and predicted length from Garmin's Women's Health tracking. Luteal phase typically shows +2–5 bpm RHR and lower rMSSD HRV; late-luteal/PMS days are associated with reduced device-estimated deep/REM and more awakenings. Use cycle phase as a confounder/context label, not a single cause — the same pattern can resemble illness, alcohol, training strain or sleep debt.Sources: Shilaih 2017 (Sci Rep); Brar 2015 (J Clin Diagn Res); Baker 2007; Alzueta 2022 (Oura); de Jager 2026 (Sports Med SR).": "<b>[Уровень B]</b> Текущая фаза цикла, день цикла и прогнозируемая длина по данным раздела «Женское здоровье» в Garmin. В лютеиновой фазе обычно пульс покоя выше на 2–5 уд/мин, а ВСР (rMSSD) ниже; в поздней лютеиновой фазе и дни ПМС оценка устройства показывает меньше глубокого сна и REM и больше пробуждений. <em>Используйте фазу цикла как поясняющий контекст, а не как единственную причину</em> — такая же картина бывает при болезни, алкоголе, тренировочной нагрузке или недосыпе.<br><br>Источники: Shilaih 2017 (Sci Rep); Brar 2015 (J Clin Diagn Res); Baker 2007; Alzueta 2022 (Oura); de Jager 2026 (Sports Med SR).",
    "[Tier B] Daily temperature, precipitation, European AQI and pollen at your configured home location (HOME_LAT/HOME_LON), via the free Open-Meteo API. Heat (apparent T > ~28 °C overnight), high PM2.5 / O₃, and high pollen counts can each elevate RHR, suppress HRV, and disrupt sleep — treat as confounders when interpreting recovery deviations, not as a primary cause.Sources: Buguet 2007 (J Neurol Sci, heat & sleep); Liu 2018 (Environ Int, PM2.5 & HRV meta-analysis); Hadjipanayis 2021 (allergic rhinitis & sleep).": "<b>[Уровень B]</b> Ежедневные температура, осадки, европейский индекс качества воздуха (AQI) и пыльца в заданной вами домашней точке (HOME_LAT/HOME_LON) через бесплатный API <a href=\"https://open-meteo.com/\" target=\"_blank\" rel=\"noopener\">Open-Meteo</a>. Жара (ощущаемая температура ночью выше ~28&nbsp;°C), высокие PM2.5 / O&#8323; и большое количество пыльцы — каждый из факторов может повышать пульс покоя, снижать ВСР и нарушать сон. Учитывайте их как поясняющие факторы при разборе отклонений в восстановлении, а не как основную причину.<br><br>Источники: Buguet 2007 (J Neurol Sci, жара и сон); Liu 2018 (Environ Int, метаанализ PM2.5 и ВСР); Hadjipanayis 2021 (аллергический ринит и сон).",
    "[Tier B] Overlays daily heat (apparent T), European AQI, PM2.5 and pollen peak against the physiological recovery markers Garmin records the same / next morning — RHR, overnight HRV, respiration rate, sleep score. Pollen uses a next-day lag because Buekers 2023 (n=72, 2,497 person-days, wearable telemonitoring of allergic rhinitis) found a +0.08 bpm next-day RHR rise per symptom-point, demonstrating systemic autonomic load beyond the respiratory tract. Heat / AQ / PM2.5 use same-day per Niu 2020 PM2.5↔HRV meta-analysis. Treat the table below as confounder-ranking evidence, not causation.Sources: Buekers 2023 (Clin Transl Allergy); Niu 2020 (Environ Pollut); Cokorudy 2024 (ERJ Open Res, asthma digital-marker SR); Baniassadi 2023 (Sci Total Environ, bedroom T & sleep); Lin 2022 (Biosensors, 24-study wearable env review); Matzke 2024 (JMIR mHealth, heat & activity in rural Kenya).": "<b>[Уровень B]</b> Сопоставляет дневную жару (ощущаемая температура), европейский AQI, PM2.5 и пик пыльцы с показателями восстановления, которые Garmin записывает в тот же или на следующий день: пульс покоя, ночная ВСР, частота дыхания, оценка сна. Для пыльцы взят сдвиг на <em>следующий день</em>: Buekers 2023 (n=72, 2 497 человеко-дней, дистанционный мониторинг аллергического ринита с помощью носимых устройств) обнаружили рост пульса покоя на следующий день на 0,08 уд/мин на каждый балл симптомов, что говорит о системной вегетативной нагрузке за пределами дыхательных путей. Для жары, качества воздуха и PM2.5 используется тот же день, как в метаанализе Niu 2020 (PM2.5 ↔ ВСР). Таблицу ниже читайте как ранжирование поясняющих факторов, а не как причинно-следственную связь.<br><br>Источники: Buekers 2023 (Clin Transl Allergy); Niu 2020 (Environ Pollut); Cokorudy 2024 (ERJ Open Res, систематический обзор цифровых маркеров астмы); Baniassadi 2023 (Sci Total Environ, температура в спальне и сон); Lin 2022 (Biosensors, обзор 24 исследований носимых устройств и среды); Matzke 2024 (JMIR mHealth, жара и активность в сельской Кении).",
    "[Tier B] Compares the days you logged \"Allergy Symptoms\" or \"Allergy Severity\" in Garmin against the species-level daily-peak pollen from Open-Meteo and your same-day recovery markers (RHR, HRV, respiration, sleep score). Log-confirmed pollen days are a stronger signal than population-level pollen alone — Buekers 2023 (n=72, 2,497 days, wearable allergic-rhinitis telemonitoring) showed +0.08 bpm next-day RHR per symptom-point.": "<b>[Уровень B]</b> Сравнивает дни, когда вы записали в Garmin «Симптомы аллергии» или «Тяжесть аллергии», с суточным пиком пыльцы по видам растений из Open-Meteo и с вашими показателями восстановления в тот же день (пульс покоя, ВСР, дыхание, оценка сна). Дни с подтверждённой записью — более сильный сигнал, чем пыльца на уровне населения: Buekers 2023 (n=72, 2 497 дней, мониторинг аллергического ринита носимыми устройствами) показали рост пульса покоя на следующий день на 0,08 уд/мин на каждый балл симптомов.",
    "[Tier B] Days you logged \"Asthma symptoms\" vs PM2.5 / European AQI / O3 / NO2 from Open-Meteo. Cokorudy 2024 (ERJ Open Res, asthma digital-marker SR) found wearable HR / respiration deviations track environmental exposure in asthma cohorts. Treat as confounder ranking, not diagnosis.": "<b>[Уровень B]</b> Дни, когда вы записали «Симптомы астмы», в сопоставлении с PM2.5, европейским AQI, O3 и NO2 из Open-Meteo. Cokorudy 2024 (ERJ Open Res, систематический обзор цифровых маркеров астмы) выяснили, что отклонения пульса и дыхания по данным носимых устройств отслеживают воздействие среды в группах пациентов с астмой. Используйте как ранжирование поясняющих факторов, а не как диагноз.",
    "[Tier B] Overnight bedroom temperature (22:00–08:00 mean from Home Assistant) vs sleep score, overnight HRV, awakening count, and RHR. A cool room aids sleep, but the optimal range is roughly 18–24 °C: general guidance favours ~18 °C (Okamoto-Mizuno 2012), while Baniassadi 2023 (Sci Total Environ) found 20–25 °C optimal in older adults, with sleep efficiency falling as temperature rises above ~25 °C.": "<b>[Уровень B]</b> Ночная температура в спальне (среднее за 22:00–08:00 из Home Assistant) в сопоставлении с оценкой сна, ночной ВСР, числом пробуждений и пульсом покоя. Прохладная комната помогает спать, но оптимальный диапазон примерно 18–24 °C: общие рекомендации — около 18 °C (Okamoto-Mizuno 2012), тогда как Baniassadi 2023 (Sci Total Environ) для пожилых людей нашли оптимальными 20–25 °C, причём эффективность сна падает при температуре выше ~25 °C.",
    "[Tier B, medium-confidence measurement] How far heart rate fell from sleep onset to its overnight low (bars), and how far through the night that low arrived (line). A smaller fall with a later trough is the classic signature of alcohol, a late meal, late training or a hot room — Pietilä 2018 (JMIR Ment Health, ~4,000 adults) showed alcohol's autonomic effect is strongest in the first hours of sleep and scales with dose; Ben-Dov 2007 (Arch Intern Med) established the reduced nocturnal fall as an autonomic-load marker. Read this against your own nights, not a population cut-off, and check your log before naming a cause.": "<b>[Уровень B, измерение средней достоверности]</b> Насколько пульс снизился от засыпания до ночного минимума (столбцы) и насколько поздно ночью этот минимум наступил (линия). Меньшее снижение и более поздний минимум — классический признак алкоголя, позднего приёма пищи, поздней тренировки или жаркой комнаты: Pietilä 2018 (JMIR Ment Health, ~4 000 взрослых) показали, что вегетативный эффект алкоголя сильнее всего в первые часы сна и растёт с дозой; Ben-Dov 2007 (Arch Intern Med) утвердили ослабленное ночное снижение как маркер вегетативной нагрузки. Сравнивайте с <b>собственными</b> ночами, а не с популяционными порогами, и прежде чем назвать причину, загляните в свой журнал.",
    "[Tier C, low-confidence measurement] Bars: SpO2 drops of 3+ points below the local overnight baseline, per hour. This is a device-estimated burden index from sparse wrist pulse-ox — not a clinical ODI and not a sleep-apnoea finding; the AASM position statement (Khosla 2018) is explicit that consumer sleep technology cannot substitute for a medical evaluation. Line: minutes awake between falling asleep and final waking (WASO) — a sleep-continuity measure independent of duration, which the NSF consensus (Ohayon 2017) puts under ~20 min for adults 18–64. Stages are device-estimated, so compare against your own nights.": "<b>[Уровень C, измерение низкой достоверности]</b> Столбцы: падения SpO2 на 3 и более пунктов ниже локального ночного базового уровня, в пересчёте на час. Это <b>расчётный индекс нагрузки по редким данным пульсоксиметра на запястье — не клинический ODI и не заключение о сонном апноэ</b>; позиция AASM (Khosla 2018) прямо говорит, что потребительские технологии сна не заменяют медицинское обследование. Линия: минуты бодрствования между засыпанием и окончательным пробуждением (WASO) — показатель непрерывности сна, не зависящий от длительности; по консенсусу NSF (Ohayon 2017) у взрослых 18–64 лет он должен быть меньше ~20 мин. Фазы сна оценивает устройство, поэтому сравнивайте с собственными ночами.",
    "[Tier C] For each day you logged \"Migraines\", lists the prior 48h lifestyle behaviors (alcohol, late caffeine, poor sleep, heavy meals, etc.) and same-day environmental extremes (apparent T, AQI, PM2.5, humidity, precipitation). Confounder ranking only — common migraine triggers from Pellegrino 2018 (Headache); use to spot patterns, not as a diagnostic.": "<b>[Уровень C]</b> Для каждого дня, когда вы записали «Мигрень», показывает поведение за предыдущие 48 часов (алкоголь, кофеин вечером, плохой сон, обильная еда и т. д.) и экстремальные значения среды в тот же день (ощущаемая температура, AQI, PM2.5, влажность, осадки). Только ранжирование поясняющих факторов — частые триггеры мигрени по Pellegrino 2018 (Headache); используйте, чтобы заметить закономерности, а не для диагностики.",
    "[Tier B] Illness-like recovery strain pattern — composite z-score of elevated RHR, suppressed HRV and elevated respiration vs your 30-day baseline. Not diagnostic. The same pattern can follow alcohol, heat, poor sleep, late training, travel, DOMS, emotional stress or luteal-phase physiology.Sources: Quer 2021 (Nat Med); Radin 2020, Mitratza 2022 (Lancet Digital Health systematic review — performance varies, treat as screening, not diagnosis).": "<b>[Уровень B]</b> <em>Картина восстановления, похожая на болезнь</em> — сводная z-оценка повышенного пульса покоя, сниженной ВСР и повышенного дыхания относительно вашей нормы за 30 дней. <em>Не диагностика.</em> Такая же картина бывает после алкоголя, жары, плохого сна, поздней тренировки, поездки, крепатуры, эмоционального стресса или в лютеиновой фазе.<br><br>Источники: Quer 2021 (Nat Med); Radin 2020, Mitratza 2022 (систематический обзор Lancet Digital Health — результаты разнятся, считайте это скринингом, а не диагнозом).",
    "[Tier B] Cumulative deficit when your morning Body Battery falls below your personal baseline. Persistent debt means recovery isn't keeping pace — context: illness-like strain, overreaching, alcohol load, or sustained poor sleep. Body Battery is HRV-derived, so the same caveats as Stress apply.": "<b>[Уровень B]</b> Накопленный дефицит, когда утренний Body Battery ниже вашей личной нормы. Устойчивый долг означает, что восстановление не успевает за нагрузкой. Возможные причины: нагрузка, похожая на болезнь, перетренированность, алкоголь или длительный недосып. Body Battery вычисляется из ВСР, поэтому действуют те же оговорки, что и для стресса.",
    "[Tier C] Composite physiological strain z-score (RHR + respiration − sleep efficiency). This is not a measurement of inflammatory biomarkers — Garmin can't measure CRP, cytokines or white-cell counts. Use as a deviation-from-baseline trend, not a clinical inflammation reading.": "<b>[Уровень C]</b> Сводная z-оценка <em>физиологической нагрузки</em> (пульс покоя + дыхание − эффективность сна). Это <em>не</em> измерение воспалительных биомаркеров: Garmin не измеряет СРБ, цитокины и количество лейкоцитов. Используйте как динамику отклонения от своей нормы, а не как клинический показатель воспаления.",
    "[Tier A] Measures how consistent your sleep timing is day-to-day (0–100). Calculated as the probability you're asleep at any given minute today vs the same minute yesterday, averaged over 7 days (Windred 2024, Nature). High scores are linked to better metabolic and cardiovascular health — even independent of sleep duration.≥87 regular · <60 irregular": "<b>[Уровень A]</b> Показывает, насколько регулярно время вашего сна изо дня в день (0–100). Считается как вероятность того, что вы спите в данную минуту сегодня и в ту же минуту вчера, усреднённая за 7 дней (Windred 2024, Nature). Высокие значения связаны с лучшим обменом веществ и здоровьем сердца и сосудов — независимо от продолжительности сна.<br><br>≥87 регулярный · <60 нерегулярный",
    "[Tier B] Difference in your sleep midpoint (halfway between bedtime and wake) on weekdays vs weekends. A gap >1 hour (\"social jet lag\") is associated with metabolic dysfunction, mood issues and cardiovascular risk, independent of total sleep duration. Wittmann 2006 (Chronobiol Int).": "<b>[Уровень B]</b> Разница между серединой вашего сна (точка посередине между отходом ко сну и пробуждением) в будни и в выходные. Разрыв больше часа («социальный джетлаг») связан с нарушениями обмена веществ, проблемами с настроением и сердечно-сосудистым риском независимо от общей продолжительности сна. Wittmann 2006 (Chronobiol Int).",
    "[Tier B] Overnight recovery relative to your 30-day baseline of HRV-derived autonomic strain. Higher = your autonomic nervous system is bouncing back efficiently. Chronic low scores mean strain is outpacing recovery. Note Garmin \"stress\" is autonomic, not mental — alcohol, heat, illness, late training, and luteal-phase physiology all push it up.": "<b>[Уровень B]</b> Ночное восстановление относительно вашей нормы за 30 дней по вегетативной нагрузке, вычисляемой из ВСР. Выше — ваша вегетативная нервная система эффективно восстанавливается. Хронически низкие значения означают, что нагрузка опережает восстановление. Помните: «стресс» по Garmin вегетативный, а не психологический — его повышают алкоголь, жара, болезнь, поздние тренировки и лютеиновая фаза.",
    "[Tier B] How fast Body Battery depletes during waking hours, in points/hour. A steep drop (large negative number) means autonomic strain is draining you faster than usual — from high physiological stress, intense activity, illness-like patterns, or poor sleep. Flatter decay = better-paced day.": "<b>[Уровень B]</b> Скорость, с которой Body Battery расходуется в часы бодрствования, в пунктах в час. Крутой спад (большое отрицательное число) означает, что вегетативная нагрузка истощает вас быстрее обычного: из-за сильного физиологического стресса, интенсивной активности, картины, похожей на болезнь, или плохого сна. Более пологий спад — день с лучше распределёнными силами.",
    "[Tier B] For each logged behaviour, median days for your HRV to return within 0.5σ of your personal baseline. Longer bars = larger impact on your recovery. Personalised analytic — uses your own baseline, not population norms.": "<b>[Уровень B]</b> Для каждой записанной привычки — медианное число дней, за которое ваша ВСР возвращается в пределы 0,5σ от вашей личной нормы. Чем длиннее столбец, тем сильнее влияние на <em>ваше</em> восстановление. Персонализированный анализ: опирается на вашу собственную норму, а не на популяционные.",
    "[Tier B] How quantities of a behaviour correlate with next-night sleep, HRV, deep sleep and RHR. Only meaningful for numeric quantities (e.g. \"Alcohol: 2 drinks\"). Binary yes/no behaviours pile at x=0. Note: device-estimated deep sleep is a personal trend, not a clinical staging measurement.": "<b>[Уровень B]</b> Как количество, связанное с привычкой, коррелирует со сном следующей ночи, ВСР, глубоким сном и пульсом покоя. Имеет смысл только для числовых значений (например, «Алкоголь: 2 порции»). Привычки типа «да/нет» собираются в точке x=0. Обратите внимание: глубокий сон по оценке устройства — это личная динамика, а не клиническая стадия сна.",
    "[Tier B] Behaviours over-represented on your top-quintile autonomic-strain days. Garmin \"stress\" is HRV-derived strain, not mental stress — read this as \"behaviours that coincide with high physiological load\". Correlational, not causal.": "<b>[Уровень B]</b> Привычки, которые чаще встречаются в дни с самой высокой (верхний квинтиль) вегетативной нагрузкой. «Стресс» по Garmin — нагрузка, вычисляемая из ВСР, а не психологический стресс: читайте как «привычки, совпадающие с высокой физиологической нагрузкой». Это корреляция, а не причинность.",
    "[Tier A] Distribution of your daily step counts. Read as \"X% of my days I walked fewer than Y steps.\" Paluch 2022 (Lancet Public Health) — ~7,500 steps/day is associated with significant all-cause mortality reduction, with further benefit up to ~10,000; gains plateau after.": "<b>[Уровень A]</b> Распределение вашего ежедневного числа шагов. Читайте так: «в X% дней я проходил меньше Y шагов». Paluch 2022 (Lancet Public Health): около 7 500 шагов в день связаны со значимым снижением общей смертности, дальнейшая польза растёт примерно до 10 000, после чего выигрыш выходит на плато.",
    "[Tier A] WHO recommends ≥150 min/week moderate or ≥75 min vigorous (vigorous counts double). Bars stack moderate + vigorous×2 minutes per week; dashed line = 150-min threshold. Bull et al. 2020 (BJSM) — consistent weeks above target are associated with reduced risk of heart disease, diabetes and depression.": "<b>[Уровень A]</b> ВОЗ рекомендует не менее 150 минут умеренной или 75 минут интенсивной активности в неделю (интенсивная считается вдвое). Столбцы складывают минуты умеренной активности и интенсивной ×2 за неделю; пунктир — порог 150 минут. Bull et al. 2020 (BJSM): стабильные недели выше нормы связаны с меньшим риском болезней сердца, диабета и депрессии.",
    "Each tile compares your recent data with a recent study or guideline; the chip shows its evidence tier. Always measured back from today, whatever date range is selected.Steps [Tier A] — ~7,000/day captures most of the mortality benefit (Ding 2025, Lancet Public Health).Weekly activity [Tier B] — 150 min moderate-equivalent; fitting it into 1–2 days counts the same (Khurshid 2023, JAMA).Vigorous bursts [Tier B] — short daily bursts help non-exercisers (Stamatakis 2022, Nat Med).Strength [Tier A] — ≥2 days and 30–60 min/week (Momma 2022, BJSM; WHO 2020). Recorded sessions only.HRV readiness [Tier B] — 7-day HRV vs your own normal range (Plews 2013; Manresa-Rocamora 2021).Walking cadence [Tier B, low-confidence measurement] — ≥100 steps/min ≈ moderate intensity (Tudor-Locke 2018; del Pozo Cruz 2022). Garmin stores 15-min buckets, so this reads lower than the research measure.Resting HR trend [Tier B] — falls as aerobic fitness improves (Reimers 2018; Zhang 2016).": "Каждая плитка сравнивает ваши недавние данные с недавним исследованием или рекомендацией; значок показывает уровень доказательности. Всегда отсчитывается назад от сегодняшнего дня, какой бы период ни был выбран.<br><br><b>Шаги</b> [Уровень A] — ~7 000 в день дают большую часть пользы для снижения смертности (Ding 2025, Lancet Public Health).<br><b>Недельная активность</b> [Уровень B] — 150 минут умеренной активности в эквиваленте; если уложить её в 1–2 дня, эффект такой же (Khurshid 2023, JAMA).<br><b>Короткие интенсивные всплески</b> [Уровень B] — короткие ежедневные всплески помогают тем, кто не тренируется (Stamatakis 2022, Nat Med).<br><b>Силовые</b> [Уровень A] — ≥2 дней и 30–60 мин в неделю (Momma 2022, BJSM; ВОЗ 2020). Только записанные тренировки.<br><b>Готовность по ВСР</b> [Уровень B] — ВСР за 7 дней относительно вашего нормального диапазона (Plews 2013; Manresa-Rocamora 2021).<br><b>Каденс при ходьбе</b> [Уровень B, измерение низкой достоверности] — ≥100 шагов/мин ≈ умеренная интенсивность (Tudor-Locke 2018; del Pozo Cruz 2022). Garmin хранит 15-минутные интервалы, поэтому значение получается ниже, чем в исследованиях.<br><b>Динамика пульса покоя</b> [Уровень B] — снижается по мере роста аэробной формы (Reimers 2018; Zhang 2016).",
    "[Tier B] Average HRV-derived autonomic strain by hour of day, weekday vs weekend. Garmin \"stress\" is autonomic, not mental — read the curve as physiological load. Useful for spotting consistent high-strain hours (post-coffee, post-commute, late evening).": "<b>[Уровень B]</b> Средняя вегетативная нагрузка по ВСР в разбивке по часам суток, будни и выходные. «Стресс» по Garmin вегетативный, а не психологический — читайте кривую как физиологическую нагрузку. Помогает заметить постоянные часы высокой нагрузки (после кофе, после дороги, поздний вечер).",
    "[Tier A] Garmin estimates biological fitness age from VO2 max (your body's maximum oxygen uptake). Below your real age = above-average aerobic capacity for your demographic. \"Achievable fitness age\" is Garmin's modelled ceiling — surpassing it is a good sign.Lang 2024 (BJSM overview of meta-analyses, >20M observations) confirms cardiorespiratory fitness is one of the strongest predictors of all-cause mortality.": "<b>[Уровень A]</b> Garmin оценивает биологический возраст формы по VO2 max (максимальное потребление кислорода организмом). Ниже реального возраста — аэробные возможности выше среднего для вашей демографической группы. «Достижимый возраст формы» — расчётный потолок по модели Garmin: превзойти его — хороший знак.<br><br>Lang 2024 (обзор метаанализов BJSM, >20 млн наблюдений) подтверждает, что кардиореспираторная форма — один из самых сильных предикторов общей смертности.",
    "[Tier A] Garmin's slow-moving performance estimates: VO2 max (running/cycling) and modelled race times for 5k / 10k / half / marathon, plus endurance and hill scores. These update infrequently, so the window auto-extends to ~180 days. Race predictions are model estimates from your training load and VO2 max, not test results.Lang 2024 (BJSM, >20M observations): cardiorespiratory fitness is among the strongest predictors of all-cause mortality.": "<b>[Уровень A]</b> Медленно меняющиеся оценки результативности от Garmin: VO2 max (бег / велосипед) и расчётное время на 5 км, 10 км, полумарафоне и марафоне, а также показатели выносливости и подъёмов. Обновляются редко, поэтому окно автоматически расширяется до ~180 дней. Прогнозы на забеги — это <em>модельные оценки</em> по вашей тренировочной нагрузке и VO2 max, а не результаты теста.<br><br>Lang 2024 (BJSM, >20 млн наблюдений): кардиореспираторная форма — один из самых сильных предикторов общей смертности.",
    "[Tier B] RHR, overnight HRV, sleep score and morning Body Battery averaged within each menstrual phase. Expected pattern: RHR lowest in follicular, rising 2–5 bpm in luteal; HRV typically drops in late luteal — normal physiology, not illness or overtraining.Use phase as a confounder before attributing changes to a single cause.Sources: Shilaih 2017 (Sci Rep); Maijala 2019 (Oura); Alzueta 2022; de Jager 2026 (Sports Med SR); Schmalenberger 2020.": "<b>[Уровень B]</b> Пульс покоя, ночная ВСР, оценка сна и утренний Body Battery, усреднённые по каждой фазе менструального цикла. Ожидаемая картина: пульс покоя ниже всего в фолликулярной фазе, в лютеиновой растёт на 2–5 уд/мин; ВСР обычно снижается в поздней лютеиновой фазе — <em>это нормальная физиология, а не болезнь или перетренированность</em>.<br><br>Прежде чем искать единственную причину изменений, учтите фазу цикла как поясняющий фактор.<br><br>Источники: Shilaih 2017 (Sci Rep); Maijala 2019 (Oura); Alzueta 2022; de Jager 2026 (Sports Med SR); Schmalenberger 2020.",
    "[Tier B] Your sleeping RHR and overnight HRV averaged at each day-of-cycle. Look for the biphasic pattern: follicular trough (days 6–13), ovulatory inflection, luteal rise (days 18–28). ML models can classify cycle phase from sleeping HR alone.Caveat: reduced sleep raises RHR independent of phase — control for sleep duration before attributing changes to your cycle.Sources: Shilaih 2017 (Sci Rep); de Jager 2026 (Sports Med SR); Masuda 2025 (cycle-phase classification from sleeping HR).": "<b>[Уровень B]</b> Ваш пульс покоя во сне и ночная ВСР, усреднённые по каждому дню цикла. Ищите двухфазную картину: минимум в фолликулярной фазе (дни 6–13), перегиб при овуляции, рост в лютеиновой фазе (дни 18–28). Модели машинного обучения умеют определять фазу цикла по одному только пульсу во сне.<br><br>Оговорка: недосып повышает пульс покоя независимо от фазы — учитывайте продолжительность сна, прежде чем связывать изменения с циклом.<br><br>Источники: Shilaih 2017 (Sci Rep); de Jager 2026 (Sports Med SR); Masuda 2025 (определение фазы цикла по пульсу во сне).",
    "Last ~60 days colored by phase, with period days marked by flow intensity. Phases: Menstrual (red), Follicular (green), Ovulatory (yellow), Luteal (purple). Flow markers — dot = light, ● = medium, ⬤ = heavy.": "Последние ~60 дней, раскрашенные по фазам; дни менструации отмечены по интенсивности. Фазы: менструальная (красный), фолликулярная (зелёный), овуляторная (жёлтый), лютеиновая (фиолетовый). Маркеры выделений: точка — слабые, ● — средние, ⬤ — обильные.",
    "[Tier B, medium-confidence measurement] Average minutes of device-estimated deep, REM, light, and awake sleep within each menstrual phase. Late-luteal/PMS commonly shows reduced REM and more awake time; follicular phase tends to have the most restorative sleep.Consumer-wearable sleep-stage estimates differ meaningfully from polysomnography (Chinoy 2021; Schyvens 2024 Garmin validation) — read this as a personal trend across phases, not clinical staging.Sources: Baker 2007 (Sleep Med Rev); PMS & sleep quality cross-sectional, 2025 (PMC11842786).": "<b>[Уровень B, измерение средней достоверности]</b> Среднее число минут глубокого сна, REM, лёгкого сна и бодрствования по оценке устройства в каждой фазе цикла. В поздней лютеиновой фазе и при ПМС обычно меньше REM и больше времени бодрствования; наиболее восстанавливающий сон чаще бывает в фолликулярной фазе.<br><br>Оценки фаз сна у потребительских трекеров заметно расходятся с полисомнографией (Chinoy 2021; проверка Garmin: Schyvens 2024) — читайте как <em>личную динамику по фазам</em>, а не как клиническую стадию сна.<br><br>Источники: Baker 2007 (Sleep Med Rev); ПМС и качество сна, поперечное исследование, 2025 (PMC11842786).",
    "[Tier B] Average daily autonomic-strain (\"stress\") %, high-strain %, lowest Body Battery and Body Battery drained per day within each phase. Autonomic strain often elevates in late-luteal/PMS alongside lower Body Battery recovery. Garmin \"stress\" is HRV-derived, not validated mental stress.Sources: Schmalenberger 2020 (Front Endocrinol — HRV across cycle); de Jager 2026 (Sports Med SR — wearable HRV across reproductive life stages).": "<b>[Уровень B]</b> Средний ежедневный процент вегетативной нагрузки («стресса»), процент высокой нагрузки, минимальный Body Battery и израсходованный за день Body Battery в каждой фазе. В поздней лютеиновой фазе и при ПМС вегетативная нагрузка часто выше, а восстановление Body Battery слабее. «Стресс» по Garmin вычисляется из ВСР и не является подтверждённым психологическим стрессом.<br><br>Источники: Schmalenberger 2020 (Front Endocrinol — ВСР в течение цикла); de Jager 2026 (Sports Med SR — ВСР по носимым устройствам на разных этапах репродуктивной жизни).",
    "Length of every cycle in the last 365 days, alongside Garmin's predicted length and the typical 21–35-day reference band (ACOG). Sustained drift outside this range, or a swing >7 days between cycles, is worth discussing with a clinician.Source: ACOG Committee Opinion 651 (2015) — Menstruation as a Vital Sign.": "Длина каждого цикла за последние 365 дней рядом с прогнозируемой длиной Garmin и типичным диапазоном 21–35 дней (ACOG). Если значения устойчиво выходят за этот диапазон или длина соседних циклов различается больше чем на 7 дней, стоит обсудить это с врачом.<br><br>Источник: заключение комитета ACOG № 651 (2015) — «Менструация как жизненно важный показатель».",
    "Mean RHR, overnight HRV, sleep score and morning Body Battery for each cycle in the last 365 days, with a linear trendline. A persistent upward drift in RHR or downward drift in HRV across cycles can flag chronic stress, illness, or training overload independent of cycle-phase noise.Sources: Plews 2013 (IJSPP); Shilaih 2017 (Sci Rep).": "Средний пульс покоя, ночная ВСР, оценка сна и утренний Body Battery для каждого цикла за последние 365 дней с линейным трендом. Устойчивый рост пульса покоя или снижение ВСР от цикла к циклу может указывать на хронический стресс, болезнь или перегрузку тренировками независимо от «шума» фаз цикла.<br><br>Источники: Plews 2013 (IJSPP); Shilaih 2017 (Sci Rep).",
    "Days spent in each phase per cycle. A consistently short luteal phase (<10 days) can indicate low progesterone; a lengthening follicular phase can indicate delayed ovulation. Patterns trend more meaningfully than single cycles.Source: Kuhl 2005 (Climacteric); Vollman 1977 (Major Probl Obstet Gynecol).": "Число дней, проведённых в каждой фазе за цикл. Постоянно короткая лютеиновая фаза (<10 дней) может указывать на низкий прогестерон; удлинение фолликулярной фазы — на запоздалую овуляцию. Закономерности информативнее отдельных циклов.<br><br>Источники: Kuhl 2005 (Climacteric); Vollman 1977 (Major Probl Obstet Gynecol).",
    "One tap logs your usual set. Past dates log at 08:00 (Morning) or 22:00 (Night). Each supplement becomes a daily behaviour the Health Agent can test against sleep, HRV and glucose — e.g. \"do magnesium nights change my deep sleep?\". Creatine is worth logging for the scale too: it holds water in muscle, which bio-impedance reads as body-composition change.": "Одно нажатие записывает ваш обычный набор. Прошедшие даты записываются на 08:00 (утро) или 22:00 (вечер). Каждая добавка становится ежедневной привычкой, которую ИИ-ассистент может сопоставить со сном, ВСР и глюкозой — например, «меняется ли глубокий сон в ночи с магнием?». Креатин стоит записывать и ради весов: он удерживает воду в мышцах, а биоимпеданс воспринимает это как изменение состава тела.",
    "Log what you ate and when. Just type it: meals you have logged before appear as you type and refill their own macros (free, no estimate), and Get stats estimates the macros from your words alone — no photo needed. Camera / Gallery asks Gemini (or Claude) to estimate portions and macros from 1–5 photos (check and correct before saving) — a photo or screenshot of a nutrition label is read exactly rather than estimated. Paste a product or recipe link and press Get stats to read the nutrition from that page. Barcode scans or looks the product up on Open Food Facts. The time follows the clock until you change it; the chips under it set it back by a few minutes. Your usuals at the top are what you normally eat at this hour on this kind of day, learned from your own log: tap one to put it on This sitting, add anything else with ＋ Add to sitting, then save the sitting once — everything lands at the same time as one meal with one glucose response. Repeating the same meals makes the food ranking trustworthy.": "Записывайте, что и когда вы ели. Просто напишите: блюда, которые вы уже записывали, появятся при вводе и подставят свои макроэлементы (бесплатно, без оценки), а кнопка <b>«Посчитать»</b> оценит макроэлементы только по вашему описанию — фото не нужно. <b>«Камера / Галерея»</b> просит Gemini (или Claude) оценить порции и макроэлементы по 1–5 фото (проверьте и поправьте перед сохранением) — фото или снимок экрана с <b>этикеткой пищевой ценности</b> считывается точно, а не оценивается. Вставьте <b>ссылку на продукт или рецепт</b> и нажмите «Посчитать», чтобы прочитать пищевую ценность со страницы. <b>«Штрихкод»</b> сканирует код или ищет продукт в Open Food Facts. Время идёт вместе с часами, пока вы его не измените; кнопки под ним сдвигают его назад на несколько минут. <b>«Ваше обычное»</b> вверху — то, что вы обычно едите в этот час в такой же день, по вашему же журналу: нажмите на блюдо, чтобы добавить его в <b>«Этот приём»</b>, добавьте остальное через <b>«＋ Добавить в приём»</b> и сохраните приём один раз — всё запишется на одно время как один приём пищи с одной реакцией глюкозы. Чем чаще повторяются одни и те же блюда, тем надёжнее рейтинг продуктов.",
    "[Tier B] Quick 1–5 subjective check-in — especially useful 2–3 h after a meal to link post-meal glucose dips with afternoon sluggishness (Wyatt 2021, PREDICT 2), and across the day to sharpen your personal Peak Time of Day curve.": "<b>[Уровень B]</b> Быстрая субъективная отметка по шкале 1–5 — особенно полезна через 2–3 часа после еды, чтобы связать послеобеденные провалы глюкозы с дневной вялостью (Wyatt 2021, PREDICT 2), а в течение дня — чтобы уточнить вашу личную кривую «Пик в течение дня».",
    "Looks through the day's Garmin and glucose data for moments worth a second look: stress that stayed high (≥60, peaking ≥75) for 15 minutes or more, heart rate 40+ bpm above resting while you were still, glucose rising 2 mmol/L or more within an hour or dropping under 3.9, and long stretches on your feet that weren't recorded as an activity. Workouts, logged meals and sleep are shown for context. Anything the data can't explain gets a question. Answers do three jobs: they are saved to the day and read by the AI as first-hand ground truth, they are grouped into causes (What your answers show) so repeat triggers surface, and your most-used answers move to the front of the chip list. A glucose low you put down to lying on the sensor also drops those readings from that day's glucose numbers, and a rise you put down to eating offers to log that meal at the right time. Garmin \"stress\" is a heart-rate-variability estimate of physiological strain, not a measure of how you felt.": "Просматривает данные Garmin и глюкозы за день и находит моменты, на которые стоит взглянуть ещё раз: <b>стресс</b>, державшийся высоким (≥60, пик ≥75) 15 минут и дольше; <b>пульс</b> на 40 и более уд/мин выше покоя, пока вы не двигались; <b>глюкоза</b>, выросшая на 2 ммоль/л и более за час или опустившаяся ниже 3,9; а также долгие периоды на ногах, не записанные как активность. Тренировки, записанные приёмы пищи и сон показываются для контекста. Если данные чего-то не объясняют, появляется вопрос. Ответы работают в трёх направлениях: сохраняются за этот день, и ИИ читает их как первичные факты; группируются по причинам (<b>«Что показывают ваши ответы»</b>), так что повторяющиеся триггеры становятся заметны; а самые частые ваши ответы перемещаются в начало списка. Если вы отнесли падение глюкозы на счёт того, что <b>лежали на датчике</b>, эти показания также исключаются из глюкозы за день, а если вы объяснили подъём едой, приложение предложит записать этот приём пищи в нужное время. «Стресс» по Garmin — это оценка физиологической нагрузки по вариабельности пульса, а не мера того, как вы себя чувствовали.",
    "Adds up every meal logged for the day. Targets follow UK government recommendations: fibre at least 30 g and carbohydrate about 50% of energy (SACN 2015), fat no more than 35% of energy, protein at least 0.75 g per kg body weight (UK RNI), sugars under the 90 g total-sugars reference intake (meal estimates count all sugars, including fruit and milk; free sugars should stay under 30 g). The calorie target is your Garmin Connect nutrition goal when available (it rises with the day's activity), otherwise the UK average requirement. Totals are only as good as the meal estimates.": "Суммирует все приёмы пищи за день. Цели соответствуют рекомендациям правительства Великобритании: <b>клетчатка</b> не менее 30 г и <b>углеводы</b> около 50% энергии (SACN 2015), <b>жиры</b> не более 35% энергии, <b>белок</b> не менее 0,75 г на кг массы тела (UK RNI), <b>сахара</b> ниже референсной нормы 90 г общих сахаров (в оценках приёмов пищи считаются все сахара, включая фруктовые и молочные; свободных сахаров должно быть меньше 30 г). Цель по <b>калориям</b> берётся из цели питания в Garmin Connect, если она задана (растёт вместе с активностью за день), иначе используется средняя потребность по нормам Великобритании. Итоги настолько точны, насколько точны оценки приёмов пищи.",
    "The American Gut Project (McDonald et al. 2018, mSystems, 11,336 people) found that people eating more than 30 different plant types a week had more diverse gut microbiomes than people eating 10 or fewer. Only those two groups were compared, so 30 is a guideline, not a cliff. Vegetables, fruit, wholegrains, beans and pulses, nuts and seeds count 1 each per week (Monday–Sunday); herbs and spices count ¼. Refined grains (white bread, white rice, plain pasta) don't count. Plants are read from the meal descriptions, so name them when logging.": "Американский проект «Кишечник» (McDonald et al. 2018, <i>mSystems</i>, 11 336 человек) показал, что у людей, евших <b>больше 30 разных растительных продуктов в неделю</b>, микробиом кишечника разнообразнее, чем у евших 10 и меньше. Сравнивались только эти две группы, поэтому 30 — ориентир, а не обрыв. Овощи, фрукты, цельные злаки, бобовые, орехи и семена считаются по 1 за неделю (понедельник–воскресенье); зелень и специи — по ¼. Очищенные злаки (белый хлеб, белый рис, обычная паста) не считаются. Растения определяются по описаниям блюд, поэтому называйте их при записи.",
    "For FreeStyle Libre sensors read with the LibreLink app: in LibreView (libreview.com) open Glucose History → Download glucose data and choose the CSV here. Re-importing an overlapping file is safe. With Juggluco or xDrip+ on the phone and NIGHTSCOUT_URL set, readings arrive automatically instead.": "Для датчиков FreeStyle Libre, считываемых в приложении LibreLink: в LibreView (libreview.com) откройте <b>Glucose History &rarr; Download glucose data</b> и выберите здесь файл CSV. Повторная загрузка пересекающегося файла безопасна. Если на телефоне работает Juggluco или xDrip+ и задан <code>NIGHTSCOUT_URL</code>, показания приходят автоматически.",
    "Uploads straight to your Garmin Connect account using the same login the fetcher already holds — nothing goes through a third-party service. The reading syncs back onto the dashboard after your watch next syncs (often an hour or more). Only weight is required; fill in whatever your scale shows.": "Данные отправляются прямо в <b>ваш аккаунт Garmin Connect</b> с тем же входом, который уже использует загрузчик, — ничего не идёт через сторонние сервисы. Измерение появится на панели после следующей синхронизации ваших часов (часто через час и дольше). Обязателен только вес; заполните то, что показывают ваши весы.",
    "Everything this weigh-in measured, from Fitdays’ own body-composition model. Rows marked local only have no field in Garmin Connect, so they are kept in this app’s database and charted under Fitness & Body rather than synced. All figures except weight are bio-impedance estimates, not lab measurements.": "Всё, что измерило это взвешивание, по собственной модели состава тела Fitdays. Строки с пометкой <b>только локально</b> не имеют поля в Garmin Connect, поэтому хранятся в базе этого приложения и показываются на графиках в разделе «Форма и тело», а не синхронизируются. Все показатели, кроме веса, — <b>оценки по биоимпедансу</b>, а не лабораторные измерения.",
  };

  // Поиск перевода: точное совпадение, затем шаблоны, затем части, разделённые « · ».
  function lookup(key, depth) {
    if (Object.prototype.hasOwnProperty.call(RU, key)) return RU[key];
    for (const [re, fn] of PATTERNS) {
      const m = key.match(re);
      if (m) { const r = fn(...m); if (r != null) return r; }
    }
    if (!depth && key.includes(' · ')) {
      let changed = false;
      const parts = key.split(' · ').map(p => {
        const r = lookup(p.trim(), 1);
        if (r != null) { changed = true; return r; }
        return p;
      });
      if (changed) return parts.join(' · ');
    }
    return null;
  }

  function tr(text, node) {
    if (!isRu || typeof text !== 'string') return text;
    // Браузер с русской локалью пишет «3 024» (неразрывный пробел), шаблоны ждут «3,024».
    const grouped = /\d[\u00a0\u202f]\d{3}(?!\d)/.test(text);
    const key = (grouped ? text.replace(/(\d)[\u00a0\u202f](\d{3})(?!\d)/g, '$1,$2') : text)
      .replace(/\s+/g, ' ').trim();
    if (!key) return text;
    // Пробелы по краям узла сохраняем, чтобы не слиплись соседние фрагменты.
    let lead = text.match(/^\s*/)[0];
    const trail = text.match(/\s*$/)[0];
    let out = lookup(key);
    // «3,024 over» в фразе про шаги и в карточке питания выглядят одинаково: смотрим на соседний текст.
    const sm = key.match(/^([\d,]+) (over|under)$/);
    const prev = node && (node.previousSibling || (node.parentElement && node.parentElement.previousSibling));
    if (sm && prev && /(шаги:|steps came in)\s*$/.test(prev.nodeValue || '')) {
      out = `на ${sm[1]} ${sm[2] === 'over' ? 'больше' : 'меньше'}`;
    }
    // С русской локалью дробные числа приходят как «55,7»; шаблоны написаны для «55.7».
    if (out == null && /\d,\d{1,2}(?!\d)/.test(key)) {
      out = lookup(key.replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2'));
      if (out != null) out = out.replace(/(\d)\.(\d{1,2})(?!\d)/g, '$1,$2');
    }
    if (grouped) out = out == null ? out : out.replace(/(\d),(\d{3})(?!\d)/g, '$1\u00a0$2');
    if (out == null) {
      // Список «Настроить»: app.js берёт название графика вместе с текстом подсказки (i + пояснение).
      const mm = key.match(/^(.{3,90}?) i(?:\[|[A-ZА-ЯЁ0-9“"'(«])/);
      if (mm && Object.prototype.hasOwnProperty.call(RU, mm[1])) out = RU[mm[1]];
    }
    if (out == null) return text;
    if (/^[,.;:!?)]/.test(out)) lead = '';
    return lead + out + trail;
  }

  // Слова пользователя и ИИ, а также научные подсказки не трогаем.
  const SKIP = 'script, style, textarea, input, code, pre, #chat-messages, .info-tooltip, ' +
    '.journal-list, .journal-item-text, .meal-name, .meal-list .meal-item > span:not(.resp-chip), ' +
    '#journal-text, #user-select, .user-badge, .food-meal-desc';
  const ATTRS = ['placeholder', 'title', 'aria-label'];

  // Подсказки «i»: переводим целиком (с разметкой), ключ — нормализованный текст оригинала.
  function translateTips(root) {
    if (!isRu || !root || root.nodeType !== Node.ELEMENT_NODE) return;
    const list = [];
    if (root.matches && root.matches('.info-tooltip')) list.push(root);
    if (root.querySelectorAll) list.push(...root.querySelectorAll('.info-tooltip'));
    for (const el of list) {
      if (el.dataset.ru) continue;
      const html = TIPS[el.textContent.replace(/\s+/g, ' ').trim()];
      if (html) { el.innerHTML = html; el.dataset.ru = '1'; }
    }
  }


  // Чат с ИИ целиком пропускается (#chat-messages): там слова пользователя и ответы ИИ.
  // Переводим только то, что пишет само приложение: подпись, приветствие, строку «Запрашиваю…», ошибки.
  const CHAT_UI = '#chat-messages .message.assistant > .message-bubble > strong, ' +
    '#chat-messages .message.assistant > .message-bubble > p, ' +
    '#chat-messages .message.assistant.tool-status em';
  function translateChatUi(root) {
    if (!isRu || !root || root.nodeType !== Node.ELEMENT_NODE) return;
    const list = [];
    if (root.matches && root.matches(CHAT_UI)) list.push(root);
    if (root.querySelectorAll) list.push(...root.querySelectorAll(CHAT_UI));
    for (const el of list) {
      for (const n of el.childNodes) {
        if (n.nodeType !== Node.TEXT_NODE) continue;
        const out = tr(n.nodeValue, n);
        if (out !== n.nodeValue) n.nodeValue = out;
      }
    }
    const t = document.getElementById('chat-welcome-toggle');
    if (t && (root === t || root.contains(t))) {
      const v = t.getAttribute('title');
      if (v) { const out = tr(v); if (out !== v) t.setAttribute('title', out); }
    }
  }

  // Подсказки-вопросы в чате: на кнопке русский текст, а в чат уходит английский запрос.
  // Подменяем запрос на русский, чтобы в пузыре и в памяти чата был русский текст.
  const PROMPTS_RU = {
    "How was last night's sleep compared to my baseline?": 'Как прошла прошлая ночь по сравнению с моей нормой?',
    'Any noteworthy anomalies in the last 7 days?': 'Были ли заметные аномалии за последние 7 дней?',
    'Summarise my current baselines for RHR, overnight HRV, sleep score and body battery.':
      'Кратко опиши мою текущую норму: пульс покоя, ночная ВСР, оценка сна и Body Battery.',
    'Does alcohol affect my sleep score and overnight HRV? Use compare_behavior_impact with enough history.':
      'Влияет ли алкоголь на мою оценку сна и ночную ВСР? Используй compare_behavior_impact и возьми достаточно истории.',
    'Are there any active personal experiments, and how are they going?': 'Есть ли активные личные эксперименты и как они идут?',
    'How has bedroom temperature related to my sleep over the last 30 days?':
      'Как температура в спальне связана с моим сном за последние 30 дней?',
  };
  function translateChips(root) {
    if (!isRu || !root || !root.querySelectorAll) return;
    const chips = [...root.querySelectorAll('.chat-chip[data-prompt]')];
    if (root.matches && root.matches('.chat-chip[data-prompt]')) chips.push(root);
    for (const c of chips) {
      const ru = PROMPTS_RU[c.dataset.prompt];
      if (ru) c.dataset.prompt = ru;
    }
  }

  function translateNode(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      const el = root.parentElement;
      if (el && !el.closest(SKIP)) {
        const out = tr(root.nodeValue, root);
        if (out !== root.nodeValue) root.nodeValue = out;
      }
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(SKIP)) return;
    for (const el of [root, ...root.querySelectorAll('[placeholder],[title],[aria-label]')]) {
      if (el.closest(SKIP) && el.tagName !== 'TEXTAREA' && el.tagName !== 'INPUT') continue;
      for (const a of ATTRS) {
        const v = el.getAttribute(a);
        if (v) { const out = tr(v); if (out !== v) el.setAttribute(a, out); }
      }
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.parentElement && n.parentElement.closest(SKIP)
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const out = tr(n.nodeValue, n);
      if (out !== n.nodeValue) n.nodeValue = out;
    }
  }

  // Даты: app.js форматирует по языку браузера (undefined), в русском интерфейсе берём ru-RU.
  if (isRu) {
    for (const fn of ['toLocaleDateString', 'toLocaleString', 'toLocaleTimeString']) {
      const orig = Date.prototype[fn];
      Date.prototype[fn] = function (locales, options) {
        return orig.call(this, locales === undefined ? 'ru-RU' : locales, options);
      };
    }
  }

  // Chart.js: легенда, подписи осей и подсказки.
  function registerChart() {
    if (!isRu || !window.Chart || typeof window.Chart.register !== 'function') return false;
    window.Chart.register({
      id: 'ruLabels',
      beforeUpdate(chart) {
        for (const ds of chart.data.datasets || []) {
          if (typeof ds.label === 'string' && !ds.label.startsWith('_')) ds.label = tr(ds.label);
        }
        const scales = chart.options && chart.options.scales;
        for (const key of Object.keys(scales || {})) {
          const t = scales[key] && scales[key].title;
          if (t && typeof t.text === 'string') t.text = tr(t.text);
        }
      },
    });
    return true;
  }
  registerChart();

  // Один переключатель языка: китайская кнопка автора скрыта, на её месте RU/EN.
  function initToggle() {
    const zh = document.getElementById('lang-btn');
    if (!zh || document.getElementById('lang-btn-ru')) return;
    const btn = zh.cloneNode();
    btn.id = 'lang-btn-ru';
    btn.textContent = isRu ? 'EN' : 'RU';
    btn.title = isRu ? 'Переключить на английский' : 'Switch to Russian';
    btn.setAttribute('aria-label', btn.title);
    btn.addEventListener('click', () => {
      try { localStorage.setItem(LANG_KEY, isRu ? 'en' : 'ru'); } catch (e) { /* приватный режим */ }
      location.reload();
    });
    zh.after(btn);
    zh.style.display = 'none';
  }

  function start() {
    initToggle();
    if (!isRu) return;
    registerChart();
    translateTips(document.body);
    translateChips(document.body);
    translateChatUi(document.body);
    document.documentElement.lang = 'ru';
    translateNode(document.body);
    document.title = tr(document.title);
    new MutationObserver(muts => {
      for (const m of muts) {
        if (m.type === 'characterData') translateNode(m.target);
        else if (m.type === 'attributes') translateNode(m.target);
        else m.addedNodes.forEach(n => { translateTips(n); translateChips(n); translateChatUi(n); translateNode(n); });
      }
    }).observe(document.body, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ATTRS,
    });
  }

  window.i18nRu = { tr };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

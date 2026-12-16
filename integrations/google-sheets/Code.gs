/**
 * Приём заявок с сайта: строка в Google Таблице + уведомление в Telegram.
 * Настройка — SETUP.md. Первый запуск: функция installAll.
 *
 * Свойства скрипта (Настройки проекта → Свойства скрипта):
 *   TELEGRAM_TOKEN     — токен бота от @BotFather (вписывается вручную);
 *   TELEGRAM_CHAT_IDS  — кому слать заявки; заполняется само, когда человек
 *                        открывает ссылку-приглашение бота и жмёт Start;
 *   SUBSCRIBE_CODE     — секрет ссылки-приглашения (создаётся сам);
 *   STATS_KEY          — ключ доступа к странице /stats/ (придумывается вручную).
 * Без Telegram заявки всё равно сохраняются в таблицу.
 */

// Таблица заявок. Пусто — таблица, к которой привязан скрипт.
const SPREADSHEET_ID = '';

const SHEET_NAME = 'Заявки';
const HEADERS = ['Дата', 'Статус', 'Тема', 'Имя', 'Контакт', 'Задача', 'Язык', 'Страница', 'Ответственный', 'Комментарий', 'ID', 'UTM источник', 'UTM канал', 'UTM кампания', 'Переход с', 'Устройство'];

// Статистика посещений: простые события с сайта (без имён и контактов).
const STATS_SHEET_NAME = 'Статистика';
const STATS_HEADERS = ['Дата', 'Событие', 'Параметр', 'Посетитель', 'Язык', 'utm_source', 'utm_medium', 'Переход с', 'Устройство'];
const EVENTS = ['page_view', 'contact_click', 'cta_click', 'language_change', 'form_start'];
// Защита от флуда событиями: не больше стольких за 10 минут.
const MAX_EVENTS_PER_10_MIN = 600;
// Сколько последних строк статистики читает отчёт.
const STATS_MAX_ROWS = 50000;
// Статистика лежит в одной таблице с заявками: переполнить её накруткой нельзя.
const STATS_HARD_LIMIT = 200000;
const STATS_PAGE_URL = 'https://equipment-landing.pages.dev/stats/';
// Утренняя сводка в Telegram уходит в этот час (по часовому поясу Алматы).
const DIGEST_HOUR = 9;
const STATUSES = ['Новая', 'В работе', 'КП отправлено', 'Сделка', 'Отказ'];
const STATUS_COLORS = {
  'Новая': '#fde2cf',
  'В работе': '#dbe7f3',
  'КП отправлено': '#e6e0f5',
  'Сделка': '#d5ecd9',
  'Отказ': '#eceae6',
};
const TOPICS = {
  consultation: 'Бесплатная консультация',
  launchCost: 'Стоимость запуска',
  equipment: 'Подбор оборудования',
  funding: 'Господдержка',
  investment: 'Инвестиционный проект',
};
const LANGUAGES = { ru: 'Русский', kk: 'Қазақша', en: 'English', zh: '中文' };
// Защита от флуда: не больше стольких заявок за 10 минут.
const MAX_PER_10_MIN = 30;

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (data.type === 'event') return json(saveEvent(data));
    // Боты заполняют скрытое поле и отправляют форму мгновенно.
    // Им отвечаем «успешно», но ничего не сохраняем.
    if (data.website) return json({ ok: true });
    if (Date.now() - Number(data.startedAt || 0) < 3000) return json({ ok: true });

    const lead = {
      topic: TOPICS.hasOwnProperty(data.topic) ? TOPICS[data.topic] : 'Другое',
      name: clean(data.name, 80),
      contact: clean(data.contact, 150),
      task: clean(data.task, 3000),
      language: LANGUAGES.hasOwnProperty(data.locale) ? LANGUAGES[data.locale] : clean(data.locale, 10),
      page: clean(data.page, 300),
      utmSource: clean(data.utm_source, 100),
      utmMedium: clean(data.utm_medium, 100),
      utmCampaign: clean(data.utm_campaign, 150),
      referrer: clean(data.referrer, 300),
      device: data.device === 'mobile' ? 'mobile' : data.device === 'desktop' ? 'desktop' : '',
    };
    if (!lead.name || !lead.contact || lead.task.length < 10) return json({ ok: false, error: 'invalid' });
    if (!underLimit()) return json({ ok: false, error: 'busy' });

    const id = Utilities.getUuid().slice(0, 8);
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      getSheet().appendRow([
        new Date(), 'Новая', lead.topic, safe(lead.name), safe(lead.contact), safe(lead.task),
        safe(lead.language), safe(lead.page), '', '', id,
        safe(lead.utmSource), safe(lead.utmMedium), safe(lead.utmCampaign), safe(lead.referrer), lead.device,
      ]);
    } finally {
      lock.releaseLock();
    }

    // Заявка уже сохранена: ошибки оформления или Telegram не должны её потерять.
    try {
      ensureSetup();
    } catch (error) {
      console.error('setup: ' + error);
    }
    try {
      // Бот разбирает новые сообщения и без таймера: первый /start станет получателем.
      pollTelegram();
      notify(lead, id);
    } catch (error) {
      console.error('Telegram: ' + error);
    }
    return json({ ok: true, id: id });
  } catch (error) {
    console.error(error);
    return json({ ok: false, error: 'server' });
  }
}

// Проверка в браузере: адрес веб-приложения должен ответить «ok».
// ?action=stats&key=...&days=30 — сводка для страницы /stats/ (нужен свойство STATS_KEY).
function doGet(e) {
  const params = (e && e.parameter) || {};
  if (params.action !== 'stats') return ContentService.createTextOutput('ok');
  try {
    const key = PropertiesService.getScriptProperties().getProperty('STATS_KEY');
    if (!key || params.key !== key) return json({ ok: false, error: 'forbidden' });
    return json(buildStats(params.days));
  } catch (error) {
    console.error(error);
    return json({ ok: false, error: 'server' });
  }
}

// Одно событие статистики. Любые незнакомые названия отклоняются.
function saveEvent(data) {
  const event = String(data.event || '');
  if (EVENTS.indexOf(event) === -1) return { ok: false, error: 'event' };
  const cache = CacheService.getScriptCache();
  const limitKey = 'events-' + Math.floor(Date.now() / 600000);
  const count = Number(cache.get(limitKey) || 0);
  if (count >= MAX_EVENTS_PER_10_MIN) return { ok: false, error: 'busy' };
  cache.put(limitKey, String(count + 1), 700);

  const device = data.device === 'mobile' ? 'mobile' : data.device === 'desktop' ? 'desktop' : '';
  const row = [
    new Date(), event, safe(clean(data.param, 40)), safe(clean(data.visitor, 64)), safe(clean(data.lang, 5)),
    safe(clean(data.utm_source, 100)), safe(clean(data.utm_medium, 100)), safe(clean(data.referrer, 300)), device,
  ];
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return { ok: false, error: 'busy' };
  try {
    const sheet = getStatsSheet();
    if (sheet.getLastRow() >= STATS_HARD_LIMIT) return { ok: false, error: 'full' };
    sheet.appendRow(row);
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

function getStatsSheet() {
  const book = getBook();
  const existing = book.getSheetByName(STATS_SHEET_NAME);
  if (existing) return existing;
  const sheet = book.insertSheet(STATS_SHEET_NAME);
  sheet.getRange(1, 1, 1, STATS_HEADERS.length).setValues([STATS_HEADERS])
    .setFontWeight('bold').setBackground('#1f3b57').setFontColor('#ffffff');
  sheet.setFrozenRows(1);
  sheet.getRange('A2:A').setNumberFormat('dd.mm.yyyy hh:mm:ss');
  return sheet;
}

function hostOf(url) {
  const match = /^https?:\/\/([^\/?#]+)/i.exec(url || '');
  return match ? match[1].replace(/^www\./, '') : '';
}

function bump(map, key, step) {
  map[key] = (map[key] || 0) + (step || 1);
}

function topList(map, limit) {
  return Object.keys(map)
    .map(function (name) { return { name: name, count: map[name] }; })
    .sort(function (a, b) { return b.count - a.count; })
    .slice(0, limit || 50);
}

// Проверочные визиты (идентификатор начинается с этой строки) в отчёт не входят.
const TEST_VISITOR_PREFIX = 'selftest';

// Сводка за последние days дней для страницы /stats/.
// Посетитель — это браузер: идентификатор случайный и хранится на его стороне.
function buildStats(daysParam) {
  const days = Math.min(Math.max(Number(daysParam) || 30, 1), 365);
  const zone = Session.getScriptTimeZone();
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (days - 1));
  const prevSince = new Date(since.getTime());
  prevSince.setDate(prevSince.getDate() - days);
  const dayKey = function (date) { return Utilities.formatDate(date, zone, 'yyyy-MM-dd'); };
  const size = function (map) { return Object.keys(map).length; };

  const daily = {};
  for (let i = 0; i < days; i++) {
    const date = new Date(since.getTime());
    date.setDate(date.getDate() + i);
    daily[dayKey(date)] = { views: 0, visitors: {}, leads: 0 };
  }

  const visitors = {}, contactVisitors = {}, formVisitors = {};
  const sourceOf = {}, deviceOf = {}, languageOf = {};
  const contacts = {}, cta = {}, langChange = {}, topics = {};
  const prevVisitors = {};
  const totals = { views: 0, visitors: 0, contacts: 0, contactVisitors: 0, formVisitors: 0, leads: 0, trackedLeads: 0 };
  const prev = { views: 0, visitors: 0, contacts: 0, leads: 0 };
  let statsSince = null;
  let truncated = false;

  const stats = getStatsSheet();
  const last = stats.getLastRow();
  if (last > 1) {
    const start = Math.max(2, last - STATS_MAX_ROWS + 1);
    truncated = start > 2;
    const rows = stats.getRange(start, 1, last - start + 1, STATS_HEADERS.length).getValues();
    rows.forEach(function (row) {
      const date = row[0];
      const visitor = String(row[3] || '');
      if (!(date instanceof Date) || visitor.indexOf(TEST_VISITOR_PREFIX) === 0) return;
      if (!statsSince || date < statsSince) statsSince = date;
      const event = row[1], param = String(row[2] || '');
      if (date < since) {
        if (date < prevSince) return;
        if (event === 'page_view') { prev.views++; prevVisitors[visitor] = true; }
        else if (event === 'contact_click') prev.contacts++;
        return;
      }
      const day = daily[dayKey(date)];
      if (!day) return;
      if (event === 'page_view') {
        totals.views++;
        day.views++;
        day.visitors[visitor] = true;
        visitors[visitor] = true;
        // Источник и устройство — по первому визиту посетителя за период.
        if (!(visitor in sourceOf)) {
          sourceOf[visitor] = String(row[5] || hostOf(String(row[7] || '')) || 'direct');
          deviceOf[visitor] = String(row[8] || '—');
          languageOf[visitor] = String(row[4] || '—');
        }
      } else if (event === 'contact_click') {
        totals.contacts++;
        contactVisitors[visitor] = true;
        bump(contacts, param || '—');
      } else if (event === 'form_start') {
        formVisitors[visitor] = true;
      } else if (event === 'cta_click') {
        bump(cta, param || '—');
      } else if (event === 'language_change') {
        bump(langChange, param || '—');
      }
    });
  }
  totals.visitors = size(visitors);
  totals.contactVisitors = size(contactVisitors);
  totals.formVisitors = size(formVisitors);
  prev.visitors = size(prevVisitors);

  const leads = getSheet();
  const leadsLast = leads.getLastRow();
  if (leadsLast > 1) {
    leads.getRange(2, 1, leadsLast - 1, 3).getValues().forEach(function (row) {
      const date = row[0];
      if (!(date instanceof Date) || date < prevSince) return;
      if (date < since) { prev.leads++; return; }
      const day = daily[dayKey(date)];
      if (!day) return;
      totals.leads++;
      day.leads++;
      bump(topics, String(row[2] || '—'));
      // В конверсию идут только заявки, пришедшие после начала сбора статистики.
      if (statsSince && date >= statsSince) totals.trackedLeads++;
    });
  }

  const countValues = function (map) {
    const result = {};
    Object.keys(map).forEach(function (key) { bump(result, map[key]); });
    return topList(result, 12);
  };

  return {
    ok: true,
    version: 2,
    days: days,
    generated: new Date().toISOString(),
    statsSince: statsSince ? statsSince.toISOString() : null,
    // Сравнивать честно можно, только если статистика шла весь прошлый период.
    comparable: !!statsSince && statsSince <= prevSince,
    truncated: truncated,
    totals: totals,
    prev: prev,
    daily: Object.keys(daily).sort().map(function (key) {
      return { day: key, views: daily[key].views, visitors: size(daily[key].visitors), leads: daily[key].leads };
    }),
    sources: countValues(sourceOf),
    devices: countValues(deviceOf),
    languages: countValues(languageOf),
    contacts: topList(contacts),
    cta: topList(cta),
    langChange: topList(langChange),
    topics: topList(topics),
  };
}

/** Один раз после вставки кода: создаёт лист, статусы и оформление. */
function setup() {
  const sheet = getSheet();
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight('bold').setBackground('#1f3b57').setFontColor('#ffffff');
  sheet.setFrozenRows(1);
  const widths = [140, 120, 180, 150, 170, 380, 90, 160, 140, 260, 80];
  widths.forEach(function (width, i) { sheet.setColumnWidth(i + 1, width); });
  sheet.getRange('A2:A').setNumberFormat('dd.mm.yyyy hh:mm');
  sheet.getRange('F2:F').setWrap(true);
  sheet.getRange('J2:J').setWrap(true);

  const statuses = sheet.getRange('B2:B');
  statuses.setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build(),
  );
  const rules = Object.keys(STATUS_COLORS).map(function (status) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(status).setBackground(STATUS_COLORS[status]).setRanges([statuses]).build();
  });
  sheet.setConditionalFormatRules(rules);
  if (!sheet.getFilter()) sheet.getRange(1, 1, sheet.getMaxRows(), HEADERS.length).createFilter();
}

/** Пробное уведомление без записи в таблицу. */
function testTelegram() {
  notify({ topic: 'Проверка', name: 'Тест', contact: '+7 700 000 00 00', task: 'Проверка уведомлений с сайта.', language: 'Русский', page: '' }, 'test');
}

function notify(lead, id) {
  const token = PropertiesService.getScriptProperties().getProperty('TELEGRAM_TOKEN');
  const chats = getChats();
  if (!token || !chats.length) return;
  const text = [
    '<b>Новая заявка с сайта</b>',
    '',
    '<b>Тема:</b> ' + html(lead.topic),
    '<b>Имя:</b> ' + html(lead.name),
    '<b>Контакт:</b> ' + html(lead.contact),
    '<b>Задача:</b> ' + html(lead.task),
    '<b>Язык:</b> ' + html(lead.language),
    '',
    '<a href="' + getBook().getUrl() + '">Открыть таблицу заявок</a> · ID ' + html(id),
  ].join('\n');
  chats.forEach(function (chat) {
    sendTelegram(chat, text);
  });
}

function statsBlock(title, totals) {
  return [
    '<b>' + title + '</b>',
    'Посетители: ' + totals.visitors,
    'Просмотры: ' + totals.views,
    'Клики по контактам: ' + totals.contacts,
    'Заявки: ' + totals.leads,
  ].join('\n');
}

const STATS_LINK = '<a href="' + STATS_PAGE_URL + '">Открыть отчёт</a>';

// Ответ на команду /stats.
function statsMessage() {
  const today = buildStats(1);
  return [
    statsBlock('Сегодня', today.totals),
    statsBlock('Вчера', today.prev),
    statsBlock('За 7 дней, включая сегодня', buildStats(7).totals),
    STATS_LINK,
  ].join('\n\n');
}

/** Утренняя сводка всем получателям заявок. Запускается по таймеру, см. installStats. */
function sendDailyStats() {
  const chats = getChats();
  if (!PropertiesService.getScriptProperties().getProperty('TELEGRAM_TOKEN') || !chats.length) return;
  const text = [
    statsBlock('Статистика сайта за вчера', buildStats(1).prev),
    statsBlock('За 7 дней, включая сегодня', buildStats(7).totals),
    STATS_LINK,
  ].join('\n\n');
  chats.forEach(function (chat) {
    sendTelegram(chat, text);
  });
}

/** Один раз из редактора: включает утреннюю сводку и, если нужно, самого бота. */
function installStats() {
  const handlers = ScriptApp.getProjectTriggers().map(function (trigger) {
    if (trigger.getHandlerFunction() === 'sendDailyStats') ScriptApp.deleteTrigger(trigger);
    return trigger.getHandlerFunction();
  });
  ScriptApp.newTrigger('sendDailyStats').timeBased().everyDays(1).atHour(DIGEST_HOUR).inTimezone('Asia/Almaty').create();
  if (handlers.indexOf('pollTelegram') < 0) installTelegram();
  console.log('Сводка включена: каждый день после ' + DIGEST_HOUR + ':00.');
}

/** Кнопка «Меню» в чате с ботом. Достаточно запустить один раз. */
function installMenu() {
  const result = telegram('setMyCommands', {
    commands: [
      { command: 'stats', description: 'Статистика сайта' },
      { command: 'stop', description: 'Отключить уведомления' },
    ],
  });
  console.log(result.ok ? 'Меню бота обновлено.' : 'Меню не обновлено: ' + JSON.stringify(result));
}

/** Первый запуск: оформляет таблицу и включает бота. */
function installAll() {
  setup();
  installTelegram();
}

/**
 * Включает бота: раз в минуту он проверяет новые сообщения.
 * В журнале появится ссылка-приглашение — её открывает тот, кто должен
 * получать заявки (заказчик, менеджер или группа).
 */
function installTelegram() {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('TELEGRAM_TOKEN');
  if (!token) throw new Error('Сначала добавьте свойство TELEGRAM_TOKEN');
  subscribeCode();
  telegram('deleteWebhook', {});
  installMenu();
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === 'pollTelegram') ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger('pollTelegram').timeBased().everyMinutes(1).create();
  console.log('Бот включён. Ссылка для получателей заявок: ' + inviteLink());
}

function inviteLink() {
  const me = telegram('getMe', {});
  return 'https://t.me/' + me.result.username + '?start=' + subscribeCode();
}

function subscribeCode() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SUBSCRIBE_CODE')) props.setProperty('SUBSCRIBE_CODE', Utilities.getUuid().replace(/-/g, '').slice(0, 16));
  return props.getProperty('SUBSCRIBE_CODE');
}

// Оформление листа включается само при первой заявке.
function ensureSetup() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('SETUP_DONE')) return;
  setup();
  props.setProperty('SETUP_DONE', '1');
}

/** Раз в минуту: подключает и отключает получателей. */
function pollTelegram() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('TELEGRAM_TOKEN')) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  const statsChats = [];
  try {
    const offset = Number(props.getProperty('TELEGRAM_OFFSET') || 0);
    const updates = telegram('getUpdates', { offset: offset, timeout: 0, allowed_updates: ['message'] }).result || [];
    updates.forEach(function (update) {
      props.setProperty('TELEGRAM_OFFSET', String(update.update_id + 1));
      const message = update.message;
      if (!message || !message.text || !message.chat) return;
      const chat = String(message.chat.id);
      if (handleCommand(chat, message.text.trim()) === 'stats') statsChats.push(chat);
    });
  } finally {
    lock.releaseLock();
  }
  // Статистика считается уже без блокировки, чтобы не задерживать запись событий.
  if (statsChats.length) {
    const text = statsMessage();
    statsChats.forEach(function (chat) {
      sendTelegram(chat, text);
    });
  }
}

function handleCommand(chat, text) {
  const code = subscribeCode();
  const parts = text.split(/\s+/);
  const command = parts[0].replace(/@.*$/, '').toLowerCase();
  // Получателем становится только тот, кто открыл ссылку-приглашение с секретным кодом.
  if (command === '/start' && parts[1] === code) {
    setChats(getChats().concat(getChats().indexOf(chat) < 0 ? [chat] : []));
    sendTelegram(chat, 'Готово! Сюда будут приходить заявки с сайта.\nСтатистика: /stats\nОтключить: /stop');
  } else if (command === '/stop') {
    setChats(getChats().filter(function (id) { return id !== chat; }));
    sendTelegram(chat, 'Заявки сюда больше не приходят.');
  } else if (command === '/stats' && getChats().indexOf(chat) >= 0) {
    // Цифры видят только подключённые получатели заявок.
    return 'stats';
  } else if (command === '/start' || command === '/help' || command === '/stats') {
    sendTelegram(chat, 'Это бот для заявок с сайта. Чтобы получать их, откройте ссылку-приглашение от администратора.');
  }
}

function getChats() {
  return (PropertiesService.getScriptProperties().getProperty('TELEGRAM_CHAT_IDS') || '')
    .split(',').map(function (s) { return s.trim(); }).filter(String);
}

function setChats(chats) {
  PropertiesService.getScriptProperties().setProperty('TELEGRAM_CHAT_IDS', chats.join(','));
}

function sendTelegram(chat, text) {
  const result = telegram('sendMessage', { chat_id: chat, text: text, parse_mode: 'HTML', disable_web_page_preview: true });
  if (!result.ok) console.error('Telegram ' + chat + ': ' + JSON.stringify(result));
}

function telegram(method, payload) {
  const token = PropertiesService.getScriptProperties().getProperty('TELEGRAM_TOKEN');
  const response = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/' + method, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  });
  return JSON.parse(response.getContentText() || '{}');
}

function getBook() {
  return SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActive();
}

function getSheet() {
  const book = getBook();
  const named = book.getSheetByName(SHEET_NAME);
  if (named) return named;
  // Пустой первый лист (или лист с одной строкой заголовков) становится листом заявок.
  const first = book.getSheets()[0];
  if (first && first.getLastRow() <= 1) return first.setName(SHEET_NAME);
  return book.insertSheet(SHEET_NAME, 0);
}

function underLimit() {
  const cache = CacheService.getScriptCache();
  const key = 'leads-' + Math.floor(Date.now() / 600000);
  const count = Number(cache.get(key) || 0);
  if (count >= MAX_PER_10_MIN) return false;
  cache.put(key, String(count + 1), 700);
  return true;
}

function clean(value, max) {
  return String(value == null ? '' : value).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
}

// Значение, начинающееся с = + - @, таблица приняла бы за формулу.
function safe(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function html(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function json(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

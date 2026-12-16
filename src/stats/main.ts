import { ENDPOINT } from "../config";
import "./stats.css";

// Отчёт по собственной статистике. Данные отдаёт Google-скрипт по ключу доступа.
type Count = { name: string; count: number };
type Day = { day: string; views: number; visitors: number; leads: number };
type Stats = {
  ok: boolean;
  error?: string;
  version?: number;
  days: number;
  generated: string;
  statsSince: string | null;
  comparable: boolean;
  truncated: boolean;
  totals: { views: number; visitors: number; contacts: number; contactVisitors: number; formVisitors: number; leads: number; trackedLeads: number };
  prev: { views: number; visitors: number; contacts: number; leads: number };
  daily: Day[];
  sources: Count[]; devices: Count[]; languages: Count[]; contacts: Count[]; cta: Count[]; langChange: Count[]; topics: Count[];
};

const KEY_STORE = "stats-key";
const THEME_STORE = "stats-theme";
const PERIODS = [7, 30, 90];
// Как часто открытая страница сама запрашивает свежие данные.
const REFRESH_MS = 15000;
const LABELS: Record<string, string> = {
  direct: "Прямой заход", whatsapp: "WhatsApp", telegram: "Telegram", phone: "Телефон", email: "Email",
  ru: "Русский", kk: "Қазақша", en: "English", zh: "中文", mobile: "Телефон", desktop: "Компьютер",
  consultation: "Консультация", launchCost: "Стоимость запуска", equipment: "Оборудование", funding: "Господдержка", investment: "Инвестпроект",
};
const SVG = "http://www.w3.org/2000/svg";

type Attrs = Record<string, string | number>;
function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: (Node | string)[]) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, String(value));
  node.append(...children);
  return node;
}
function svg(tag: string, attrs: Attrs = {}, text?: string) {
  const node = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

const num = (value: number) => value.toLocaleString("ru-RU");
const percent = (part: number, whole: number) =>
  whole > 0 ? `${((part / whole) * 100).toLocaleString("ru-RU", { maximumFractionDigits: 1 })}%` : "—";
const shortDay = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString("ru-RU", { day: "numeric", month: "short" });

let period = 30;
let data: Stats | null = null;
let request = 0;
let busy = false;
let tableOpen = false;
let shown = "";

const app = document.getElementById("app")!;
const error = el("p", { class: "error", role: "alert" });
const keyInput = el("input", { type: "password", id: "key", autocomplete: "current-password", required: "" });
const login = el("form", { class: "card login" },
  el("div", { class: "brand" }, el("img", { src: "/favicon.svg", alt: "" }), el("h1", {}, "Статистика сайта")),
  el("label", { for: "key", class: "muted" }, "Ключ доступа", keyInput),
  el("button", { type: "submit" }, "Войти"),
  error,
);
const report = el("main", { class: "wrap", hidden: "" });
const waiting = el("p", { class: "waiting muted", role: "status", hidden: "" }, "Загружаем статистику…");
app.append(login, waiting, report);

// Ключ и тема запоминаются в браузере; ключ стирает кнопка «Выйти».
function store(name: string, value: string) {
  try {
    if (value) localStorage.setItem(name, value);
    else localStorage.removeItem(name);
  } catch {}
}
function stored(name: string) {
  try {
    return localStorage.getItem(name) ?? "";
  } catch {
    return "";
  }
}

// Без сохранённого выбора тема берётся из настроек системы.
const root = document.documentElement;
root.dataset.theme = stored(THEME_STORE) || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
function themeButton() {
  const button = el("button", { type: "button" });
  const label = () => { button.textContent = root.dataset.theme === "dark" ? "Светлая тема" : "Тёмная тема"; };
  button.onclick = () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    store(THEME_STORE, root.dataset.theme);
    label();
  };
  label();
  return button;
}

function updatedText(stats: Stats) {
  const time = new Date(stats.generated).toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  return `Обновлено ${time} · само каждые ${REFRESH_MS / 1000} секунд`;
}

const problemText = el("p", { class: "error", role: "alert" });

// background — тихое обновление по таймеру: без затемнения и перерисовки, если ничего не изменилось.
async function load(background = false) {
  const key = keyInput.value.trim();
  if (!key || (background && busy)) return;
  const current = ++request;
  busy = true;
  error.textContent = "";
  if (!background) report.classList.add("loading");
  try {
    if (!ENDPOINT) throw new Error("Сайт собран без адреса Google-скрипта (VITE_INQUIRY_ENDPOINT).");
    const url = `${ENDPOINT}?action=stats&days=${period}&key=${encodeURIComponent(key)}`;
    const result = (await (await fetch(url, { cache: "no-store" })).json()) as Stats;
    // Ответ на устаревший запрос (период уже переключили) не показываем.
    if (current !== request) return;
    if (result.error === "forbidden") {
      // Ключ сменили: возвращаемся ко входу.
      store(KEY_STORE, "");
      report.hidden = true;
      login.hidden = false;
    }
    if (!result.ok) throw new Error(result.error === "forbidden" ? "Неверный ключ доступа." : "Скрипт не смог собрать статистику.");
    if (result.version !== 2) throw new Error("В Google-скрипте старая версия отчёта. Опубликуйте новую версию из репозитория.");
    data = result;
    store(KEY_STORE, key);
    login.hidden = true;
    report.hidden = false;
    problemText.remove();
    const snapshot = JSON.stringify({ ...result, generated: "" });
    const updated = report.querySelector(".updated");
    if (background && snapshot === shown && updated) updated.textContent = updatedText(result);
    else render();
    shown = snapshot;
  } catch (problem) {
    if (current !== request) return;
    const message = problem instanceof SyntaxError || problem instanceof TypeError
      ? "Нет ответа от скрипта. Проверьте интернет и повторите."
      : (problem as Error).message;
    if (report.hidden) {
      login.hidden = false;
      error.textContent = message;
    } else {
      problemText.textContent = message;
      report.prepend(problemText);
    }
  } finally {
    if (current === request) {
      busy = false;
      report.classList.remove("loading");
      waiting.hidden = true;
    }
  }
}

function header(stats: Stats) {
  const segmented = el("div", { class: "segmented", role: "group", "aria-label": "Период" });
  for (const days of PERIODS) {
    const button = el("button", { type: "button", "aria-pressed": String(days === period) }, `${days} дней`);
    button.onclick = () => { period = days; load(); };
    segmented.append(button);
  }
  const refresh = el("button", { type: "button" }, "Обновить");
  refresh.onclick = () => load();
  const logout = el("button", { type: "button" }, "Выйти");
  logout.onclick = () => {
    store(KEY_STORE, "");
    // Ответ уже отправленного запроса не должен вернуть отчёт на экран.
    request++;
    busy = false;
    keyInput.value = "";
    report.hidden = true;
    login.hidden = false;
  };
  return el("header", { class: "top" },
    el("div", { class: "brand" },
      el("img", { src: "/favicon.svg", alt: "" }),
      el("div", {},
        el("h1", {}, "Статистика сайта"),
        el("div", { class: "muted updated" }, updatedText(stats)),
      ),
    ),
    el("div", { class: "tools" }, segmented, refresh, themeButton(), logout),
  );
}

function note(stats: Stats) {
  const since = stats.statsSince
    ? `Визиты собираются с ${new Date(stats.statsSince).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}. `
    : "Визитов пока не зафиксировано. ";
  return el("p", { class: "muted note" },
    since + "Не учитываются браузеры с «Не отслеживать» (Do Not Track) и открытые с ?notrack=1. Посетитель — это один браузер." +
    (stats.truncated ? " Показаны только последние 50 000 событий." : ""));
}

function kpi(title: string, value: number, previous: number | null, hint: string) {
  let delta = el("span", { class: "muted" }, "нет данных для сравнения");
  if (previous !== null) {
    const diff = value - previous;
    const change = previous ? ` (${diff > 0 ? "+" : ""}${Math.round((diff / previous) * 100)}%)` : "";
    delta = el("span", { class: diff > 0 ? "up" : diff < 0 ? "down" : "muted" },
      diff === 0 ? "без изменений" : `${diff > 0 ? "▲" : "▼"} ${num(Math.abs(diff))}${change}`);
  }
  return el("div", { class: "card kpi", title: hint }, el("span", { class: "muted" }, title), el("b", {}, num(value)), delta);
}

function kpis(stats: Stats) {
  const { totals, prev, comparable } = stats;
  return el("section", { class: "kpis", "aria-label": "Главные показатели" },
    kpi("Посетители", totals.visitors, comparable ? prev.visitors : null, "Разные браузеры за период"),
    kpi("Просмотры", totals.views, comparable ? prev.views : null, "Каждая загрузка страницы"),
    kpi("Клики по контактам", totals.contacts, comparable ? prev.contacts : null, "Телефон, WhatsApp, Telegram, email"),
    kpi("Заявки", totals.leads, comparable ? prev.leads : null, "Все строки листа «Заявки» за период"),
  );
}

// Круглый шаг сетки, чтобы на оси были целые числа.
function niceMax(value: number) {
  const step = Math.max(1, Math.ceil(value / 4));
  const power = 10 ** Math.floor(Math.log10(step));
  const nice = [1, 2, 5, 10].map((m) => m * power).find((m) => m >= step)!;
  return { step: nice, max: nice * 4 };
}

type Series = { key: "views" | "visitors" | "leads"; name: string; color: string };

// График по дням: линии или столбцы, общая ось, подсказка при наведении и с клавиатуры.
function chart(box: HTMLElement, days: Day[], series: Series[], kind: "line" | "bar", height: number) {
  const width = box.clientWidth;
  if (!width) return;
  const left = 34, right = 8, top = 8, bottom = 22;
  const inner = width - left - right;
  const slot = inner / days.length;
  const x = (i: number) => left + slot * (i + 0.5);
  const { step, max } = niceMax(Math.max(...days.flatMap((d) => series.map((s) => d[s.key]))));
  const y = (value: number) => top + (height - top - bottom) * (1 - value / max);
  const root = svg("svg", { height, viewBox: `0 0 ${width} ${height}`, role: "img", tabindex: 0, "aria-label": series.map((s) => s.name).join(", ") + " по дням" });

  for (let value = 0; value <= max; value += step) {
    root.append(
      svg("line", { x1: left, x2: width - right, y1: y(value), y2: y(value), stroke: "var(--grid)" }),
      svg("text", { x: left - 8, y: y(value) + 4, "text-anchor": "end" }, num(value)),
    );
  }
  const every = Math.ceil(days.length / Math.max(2, Math.floor(inner / 70)));
  days.forEach((d, i) => {
    // Подписи считаются от сегодняшнего дня, чтобы он всегда был подписан.
    if ((days.length - 1 - i) % every === 0) {
      root.append(svg("text", { x: x(i), y: height - 4, "text-anchor": i === days.length - 1 ? "end" : "middle" }, shortDay(d.day)));
    }
  });
  const cursor = svg("line", { y1: top, y2: height - bottom, stroke: "var(--ink-2)", "stroke-dasharray": "3 3", visibility: "hidden" });
  root.append(cursor);

  for (const s of series) {
    if (kind === "bar") {
      const w = Math.min(24, Math.max(2, slot - 2));
      days.forEach((d, i) => {
        if (!d[s.key]) return;
        const h = y(0) - y(d[s.key]), r = Math.min(4, w / 2, h);
        root.append(svg("path", { fill: s.color, d: `M${x(i) - w / 2} ${y(0)}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z` }));
      });
    } else {
      root.append(svg("polyline", { points: days.map((d, i) => `${x(i)},${y(d[s.key])}`).join(" "), fill: "none", stroke: s.color, "stroke-width": 2, "stroke-linejoin": "round" }));
      const last = days.length - 1;
      root.append(svg("circle", { cx: x(last), cy: y(days[last][s.key]), r: 4, fill: s.color, stroke: "var(--surface)", "stroke-width": 2 }));
    }
  }

  const tip = el("div", { class: "tip", hidden: "" });
  let active = days.length - 1;
  const show = (i: number) => {
    active = Math.min(days.length - 1, Math.max(0, i));
    const d = days[active];
    tip.replaceChildren(el("b", {}, shortDay(d.day)), ...series.map((s) => el("div", {}, `${s.name}: ${num(d[s.key])}`)));
    tip.hidden = false;
    const px = x(active);
    cursor.setAttribute("x1", String(px));
    cursor.setAttribute("x2", String(px));
    cursor.setAttribute("visibility", "visible");
    tip.style.left = `${px + 12 + tip.offsetWidth > width ? px - 12 - tip.offsetWidth : px + 12}px`;
  };
  const hide = () => { tip.hidden = true; cursor.setAttribute("visibility", "hidden"); };
  root.addEventListener("pointermove", (e) => show(Math.floor(((e as PointerEvent).clientX - root.getBoundingClientRect().left - left) / slot)));
  root.addEventListener("pointerleave", hide);
  root.addEventListener("focus", () => show(active));
  root.addEventListener("blur", hide);
  root.addEventListener("keydown", (e) => {
    const key = (e as KeyboardEvent).key;
    if (key === "ArrowLeft" || key === "ArrowRight") {
      e.preventDefault();
      show(active + (key === "ArrowLeft" ? -1 : 1));
    }
  });
  box.replaceChildren(root, tip);
}

let redraw = () => {};

function traffic(stats: Stats) {
  const box = el("div", { class: "chart" });
  const rows = [...stats.daily].reverse().map((d) =>
    el("tr", {}, el("td", {}, shortDay(d.day)), el("td", {}, num(d.visitors)), el("td", {}, num(d.views)), el("td", {}, num(d.leads))));
  const table = el("div", { class: "table-scroll", hidden: "" },
    el("table", {},
      el("thead", {}, el("tr", {}, el("th", {}, "День"), el("th", {}, "Посетители"), el("th", {}, "Просмотры"), el("th", {}, "Заявки"))),
      el("tbody", {}, ...rows)));
  const toggle = el("button", { type: "button" }, "Таблица");
  const legend = el("div", { class: "legend muted" },
    el("span", { style: "--key: var(--series-1)" }, "Посетители"),
    el("span", { style: "--key: var(--series-2)" }, "Просмотры"));
  const series: Series[] = [
    { key: "visitors", name: "Посетители", color: "var(--series-1)" },
    { key: "views", name: "Просмотры", color: "var(--series-2)" },
  ];
  const draw = () => chart(box, stats.daily, series, "line", 240);
  const showTable = () => {
    table.hidden = !tableOpen;
    box.hidden = legend.hidden = tableOpen;
    toggle.textContent = tableOpen ? "График" : "Таблица";
  };
  showTable();
  toggle.onclick = () => {
    tableOpen = !tableOpen;
    showTable();
    draw();
  };
  const card = el("section", { class: "card" },
    el("div", { class: "card-head" }, el("h2", {}, "Посещаемость"), el("div", { class: "tools" }, legend, toggle)),
    box, table);
  return { card, draw };
}

function meter(label: string, value: string, share: number) {
  const fill = el("i");
  fill.style.width = `${Math.min(100, Math.max(0, share * 100))}%`;
  return el("div", { class: "meter" },
    el("div", { class: "meter-top" }, el("span", {}, label), el("span", { class: "value" }, value)),
    el("div", { class: "track" }, fill));
}

function conversion({ totals }: Stats) {
  const card = el("section", { class: "card" },
    el("div", { class: "card-head" }, el("h2", {}, "Что делают посетители"), el("span", { class: "muted" }, "доля от посетителей")));
  if (!totals.visitors) {
    card.append(el("p", { class: "empty" }, "Появится после первых визитов."));
    return card;
  }
  const rows: [string, number][] = [
    ["Нажали на контакт", totals.contactVisitors],
    ["Начали заполнять форму", totals.formVisitors],
    ["Оставили заявку", totals.trackedLeads],
  ];
  for (const [label, count] of rows) {
    card.append(meter(label, `${num(count)} · ${percent(count, totals.visitors)}`, count / totals.visitors));
  }
  return card;
}

function breakdown(title: string, unit: string, items: Count[]) {
  const card = el("section", { class: "card" },
    el("div", { class: "card-head" }, el("h2", {}, title), el("span", { class: "muted" }, unit)));
  const total = items.reduce((sum, item) => sum + item.count, 0);
  if (!total) card.append(el("p", { class: "empty" }, "Пока нет данных"));
  for (const item of items) {
    card.append(meter(LABELS[item.name] ?? item.name, `${num(item.count)} · ${percent(item.count, total)}`, item.count / total));
  }
  return card;
}

function render() {
  const stats = data!;
  const visits = traffic(stats);
  const leadsBox = el("div", { class: "chart" });
  const leadsCard = el("section", { class: "card" },
    el("div", { class: "card-head" }, el("h2", {}, "Заявки по дням"), el("span", { class: "muted" }, `всего ${num(stats.totals.leads)}`)),
    leadsBox);
  report.replaceChildren(
    header(stats),
    note(stats),
    kpis(stats),
    visits.card,
    el("div", { class: "row-2" }, leadsCard, conversion(stats)),
    el("div", { class: "row-3" },
      breakdown("Источники", "посетители", stats.sources),
      breakdown("Устройства", "посетители", stats.devices),
      breakdown("Языки", "посетители", stats.languages),
      breakdown("Способы связи", "клики", stats.contacts),
      breakdown("Темы заявок", "заявки", stats.topics),
      breakdown("Смена языка", "переключения", stats.langChange),
      ...(stats.cta.length ? [breakdown("Выбор темы", "клики", stats.cta)] : []),
    ),
  );
  redraw = () => {
    visits.draw();
    chart(leadsBox, stats.daily, [{ key: "leads", name: "Заявки", color: "var(--series-1)" }], "bar", 160);
  };
  redraw();
}

let resize = 0;
window.addEventListener("resize", () => {
  cancelAnimationFrame(resize);
  resize = requestAnimationFrame(() => redraw());
});
login.addEventListener("submit", (e) => {
  e.preventDefault();
  load();
});
keyInput.value = stored(KEY_STORE);
// Обновляем, только пока вкладку видно, и сразу при возвращении на неё.
const refreshVisible = () => {
  if (!document.hidden && !report.hidden) load(true);
};
window.setInterval(refreshVisible, REFRESH_MS);
document.addEventListener("visibilitychange", refreshVisible);

if (keyInput.value) {
  // Уже входили: вместо формы входа показываем загрузку.
  login.hidden = true;
  waiting.hidden = false;
  load();
}

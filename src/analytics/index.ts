import { ENDPOINT } from "../config";

// Собственная статистика посещений: простые события уходят в Google-скрипт.
// Сторонних счётчиков нет, имён и контактов в событиях нет.
const VISITOR_KEY = "equipment-vid";
const ATTRIBUTION_KEY = "equipment-attribution";
const NOTRACK_KEY = "equipment-notrack";
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;

export interface Attribution {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_term: string;
  utm_content: string;
  referrer: string;
  device: "mobile" | "desktop";
}

let memoryVisitor = "";
let cachedSource: Omit<Attribution, "device"> | null = null;

function randomId() {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {}
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

// Случайный идентификатор посетителя. Без хранилища живёт до перезагрузки страницы.
function visitorId() {
  try {
    const saved = localStorage.getItem(VISITOR_KEY);
    if (saved) return saved;
    const created = randomId();
    localStorage.setItem(VISITOR_KEY, created);
    return created;
  } catch {
    return memoryVisitor || (memoryVisitor = randomId());
  }
}

// Переход с самого сайта источником не считается.
function externalReferrer() {
  try {
    if (!document.referrer) return "";
    return new URL(document.referrer).host === location.host ? "" : document.referrer;
  } catch {
    return "";
  }
}

function readSource(): Omit<Attribution, "device"> {
  const params = new URLSearchParams(location.search);
  const data = { referrer: externalReferrer() } as Omit<Attribution, "device">;
  for (const key of UTM_KEYS) data[key] = params.get(key) ?? "";
  return data;
}

// Источник запоминается при первой загрузке и не затирается при перезагрузках.
export function getAttribution(): Attribution {
  if (!cachedSource) {
    try {
      const saved = sessionStorage.getItem(ATTRIBUTION_KEY);
      if (saved) cachedSource = JSON.parse(saved);
    } catch {}
    if (!cachedSource) {
      cachedSource = readSource();
      try {
        sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(cachedSource));
      } catch {}
    }
  }
  let device: Attribution["device"] = "desktop";
  try {
    if (window.matchMedia("(max-width: 768px)").matches) device = "mobile";
  } catch {}
  return { ...cachedSource!, device };
}

// Открыв сайт один раз с ?notrack=1, команда отключает учёт своих визитов.
function applyNoTrackParam() {
  try {
    const url = new URL(location.href);
    if (url.searchParams.get("notrack") !== "1") return;
    try {
      localStorage.setItem(NOTRACK_KEY, "1");
    } catch {}
    url.searchParams.delete("notrack");
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
  } catch {}
}

function disabled() {
  try {
    if (navigator.webdriver || navigator.doNotTrack === "1") return true;
    return localStorage.getItem(NOTRACK_KEY) === "1";
  } catch {
    return false;
  }
}

// Код языка сайта: ru, kk, en, zh (на zh-Hans атрибут lang отличается).
function currentLang() {
  return (document.documentElement.lang || "ru").slice(0, 2).toLowerCase();
}

// Никогда не бросает ошибку и не блокирует интерфейс.
// lang можно передать явно, если атрибут lang страницы ещё не обновился.
export function track(event: string, param?: string, lang?: string) {
  try {
    if (!ENDPOINT || disabled()) return;
    const payload: Record<string, string> = {
      type: "event",
      event,
      param: param ?? "",
      visitor: visitorId(),
      lang: lang ?? currentLang(),
    };
    if (event === "page_view") {
      const { utm_source, utm_medium, referrer, device } = getAttribution();
      Object.assign(payload, { utm_source, utm_medium, referrer, device });
    }
    const body = JSON.stringify(payload);
    if (typeof navigator.sendBeacon === "function" && navigator.sendBeacon(ENDPOINT, body)) return;
    void fetch(ENDPOINT, {
      method: "POST",
      body,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      keepalive: true,
      mode: "no-cors",
    }).catch(() => {});
  } catch {}
}

// Один раз при старте приложения: обрабатывает ?notrack=1 и считает просмотр страницы.
export function initAnalytics() {
  applyNoTrackParam();
  getAttribution();
  track("page_view");
}

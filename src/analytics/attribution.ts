const KEY = "equipment-attribution";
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

type Stored = Omit<Attribution, "device">;

let cache: Stored | null = null;

function read(): Stored {
  const params = new URLSearchParams(typeof location === "undefined" ? "" : location.search);
  const data = { referrer: typeof document === "undefined" ? "" : document.referrer } as Stored;
  for (const key of UTM_KEYS) data[key] = params.get(key) ?? "";
  return data;
}

// При первой загрузке запоминает метки из адреса и источник перехода.
// Повторный заход в той же вкладке не затирает первоначальные данные.
export function captureAttribution() {
  if (cache) return;
  try {
    const saved = sessionStorage.getItem(KEY);
    // Метки из нового адреса важнее ранее сохранённых: первый заход мог быть без них.
    if (saved && !/[?&]utm_/.test(location.search)) {
      cache = JSON.parse(saved) as Stored;
      return;
    }
  } catch {}
  cache = read();
  try {
    sessionStorage.setItem(KEY, JSON.stringify(cache));
  } catch {}
}

export function getAttribution(): Attribution {
  captureAttribution();
  let device: Attribution["device"] = "desktop";
  try {
    if (window.matchMedia("(max-width: 768px)").matches) device = "mobile";
  } catch {}
  return { ...(cache as Stored), device };
}

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import type { ReactNode } from "react";
import ru from "./locales/ru";
import kk from "./locales/kk";
import en from "./locales/en";
import zh from "./locales/zh";

export const LOCALES = {
  // mark и greeting показываются в меню языка на самом этом языке.
  ru: {
    content: ru,
    label: "Русский",
    mark: "Ру",
    greeting: "Здравствуйте",
    htmlLang: "ru",
  },
  kk: {
    content: kk,
    label: "Қазақша",
    mark: "Қа",
    greeting: "Сәлеметсіз бе",
    htmlLang: "kk",
  },
  en: {
    content: en,
    label: "English",
    mark: "En",
    greeting: "Hello",
    htmlLang: "en",
  },
  zh: {
    content: zh,
    label: "中文",
    mark: "中",
    greeting: "您好",
    htmlLang: "zh-Hans",
  },
};
export type Locale = keyof typeof LOCALES;

// Тот же ключ и порядок выбора повторяет скрипт в index.html.
const KEY = "equipment-lang";
const isLocale = (value: string): value is Locale =>
  Object.prototype.hasOwnProperty.call(LOCALES, value);

function initialLocale(): Locale {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && isLocale(saved)) return saved;
  } catch {}
  for (const language of navigator.languages ?? []) {
    const code = language.slice(0, 2).toLowerCase();
    if (isLocale(code)) return code;
  }
  return "ru";
}

const LocaleContext = createContext<{
  locale: Locale;
  setLocale: (locale: Locale) => void;
} | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setState] = useState<Locale>(initialLocale);
  // До эффектов дочерних компонентов: анимации измеряют текст уже
  // с языковыми стилями.
  useLayoutEffect(() => {
    document.documentElement.lang = LOCALES[locale].htmlLang;
  }, [locale]);
  useEffect(() => {
    const { meta } = LOCALES[locale].content;
    document.title = meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", meta.description);
  }, [locale]);
  // Сохраняется только явный выбор, а не язык, определённый по браузеру.
  const setLocale = (next: Locale) => {
    setState(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {}
  };
  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useLocale requires LocaleProvider");
  return context;
}

export const useSite = () => LOCALES[useLocale().locale].content;

export { isLocale };

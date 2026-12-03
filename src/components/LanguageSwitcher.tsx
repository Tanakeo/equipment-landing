import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LOCALES, useLocale, useSite } from "../i18n";
import type { Locale } from "../i18n";
import { mountSpringDropdown, ROW } from "./springDropdownMotion";

const codes = Object.keys(LOCALES) as Locale[];

// Выбор языка на основе Spring Dropdown. Фокус остаётся на кнопке, а активную
// строку сообщает aria-activedescendant.
export default function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  const site = useSite();
  const selected = codes.indexOf(locale);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(selected);
  // Два слота кнопки: старое значение уезжает, новое выкатывается.
  const [value, setValue] = useState({ front: 0, slots: [locale, locale] });
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const controller = useRef<ReturnType<typeof mountSpringDropdown> | null>(null);
  const closeTimer = useRef(0);
  // iOS Safari снимает фокус с кнопки ещё до нажатия на строку меню
  // (preventDefault на pointerdown там фокус не удерживает). Пока палец
  // на меню, такая потеря фокуса не должна закрывать список.
  const pressingMenu = useRef(false);
  // Касание выбирает строку по pointerup; следующий за ним click (если
  // браузер его пришлёт) не должен выбирать второй раз.
  const pickedByTouch = useRef(false);

  useLayoutEffect(() => {
    const instance = mountSpringDropdown(root.current!, selected);
    controller.current = instance;
    return () => {
      clearTimeout(closeTimer.current);
      controller.current = null;
      instance.dispose();
    };
    // Монтируется один раз; дальнейший выбор приходит через эффекты ниже.
  }, []);

  if (value.slots[value.front] !== locale) {
    const front = value.front ^ 1;
    const slots = [...value.slots];
    slots[front] = locale;
    setValue({ front, slots });
  }
  useLayoutEffect(() => {
    controller.current?.roll(value.front);
  }, [value.front]);
  useLayoutEffect(() => {
    controller.current?.check(selected);
  }, [selected]);
  useLayoutEffect(() => {
    controller.current?.setOpen(open);
  }, [open]);
  useLayoutEffect(() => {
    if (open) controller.current?.hover(active);
  }, [open, active]);

  useEffect(() => {
    if (!open) return;
    // Нажатие в любом другом месте закрывает меню.
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) hide();
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function hide() {
    clearTimeout(closeTimer.current);
    setOpen(false);
  }
  function show() {
    clearTimeout(closeTimer.current);
    setActive(selected);
    setOpen(true);
  }
  function select(index: number) {
    setActive(index);
    setLocale(codes[index]);
    controller.current?.press(0.955);
    clearTimeout(closeTimer.current);
    // Пауза из оригинала: галочка успевает нарисоваться.
    closeTimer.current = window.setTimeout(() => setOpen(false), 240);
  }

  return (
    <div ref={root} className="language-dropdown">
      <button
        ref={trigger}
        type="button"
        className="dropdown-trigger"
        role="combobox"
        aria-label={site.ui.language}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls="language-listbox"
        aria-activedescendant={open ? `language-${codes[active]}` : undefined}
        onClick={() => {
          // Safari не фокусирует кнопку по клику, а клавиатуре нужен фокус.
          trigger.current?.focus({ preventScroll: true });
          controller.current?.press(0.965);
          if (open) hide();
          else show();
        }}
        onBlur={(event) => {
          if (pressingMenu.current) return;
          if (root.current?.contains(event.relatedTarget as Node)) return;
          hide();
        }}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          const { key } = event;
          if (key === "ArrowDown" || key === "ArrowUp") {
            event.preventDefault();
            if (!open) show();
            else
              setActive((index) =>
                Math.max(
                  0,
                  Math.min(
                    codes.length - 1,
                    index + (key === "ArrowDown" ? 1 : -1),
                  ),
                ),
              );
          } else if (!open) {
            return;
          } else if (key === "Home" || key === "End") {
            event.preventDefault();
            setActive(key === "Home" ? 0 : codes.length - 1);
          } else if (key === "Enter" || key === " ") {
            event.preventDefault();
            select(active);
          } else if (key === "Escape") {
            event.preventDefault();
            hide();
          }
        }}
        // Firefox нажимает кнопку по отпусканию пробела.
        onKeyUp={(event) => {
          if (event.key === " " && open) event.preventDefault();
        }}
      >
        <span className="dropdown-value">
          {value.slots.map((code, slot) => (
            <span
              className="dropdown-slot"
              key={slot}
              aria-hidden={slot !== value.front}
            >
              <span className="dropdown-mark" aria-hidden="true">
                {LOCALES[code].mark}
              </span>
              <span className="dropdown-name" lang={LOCALES[code].htmlLang}>
                {LOCALES[code].label}
              </span>
            </span>
          ))}
        </span>
        <svg className="dropdown-chevron" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div
        className="dropdown-menu"
        id="language-listbox"
        role="listbox"
        aria-label={site.ui.language}
        // Фокус не уходит с кнопки при нажатии на строку.
        onPointerDown={(event) => {
          // Только для мыши: на iPhone и iPad preventDefault на касании
          // отменяет click целиком. Для касания фокус держит pressingMenu.
          if (event.pointerType === "mouse") event.preventDefault();
          pressingMenu.current = true;
          const release = () => {
            // После click: он приходит сразу за pointerup.
            setTimeout(() => {
              pressingMenu.current = false;
            }, 0);
            document.removeEventListener("pointerup", release, true);
            document.removeEventListener("pointercancel", release, true);
          };
          document.addEventListener("pointerup", release, true);
          document.addEventListener("pointercancel", release, true);
        }}
      >
        <i className="dropdown-highlight" aria-hidden="true" />
        {codes.map((code, index) => (
          <div
            className="dropdown-option"
            key={code}
            id={`language-${code}`}
            role="option"
            aria-selected={code === locale}
            style={{ height: ROW }}
            onPointerEnter={() => setActive(index)}
            onPointerMove={() => setActive(index)}
            onPointerUp={(event) => {
              if (event.pointerType === "mouse") return;
              pickedByTouch.current = true;
              select(index);
              trigger.current?.focus({ preventScroll: true });
              setTimeout(() => {
                pickedByTouch.current = false;
              }, 400);
            }}
            onClick={() => {
              if (pickedByTouch.current) return;
              if (open || pressingMenu.current) select(index);
              // Вернуть фокус кнопке, если iOS его снял: клавиатура и
              // закрытие по нажатию снаружи продолжат работать.
              trigger.current?.focus({ preventScroll: true });
            }}
          >
            <span className="dropdown-mark" aria-hidden="true">
              {LOCALES[code].mark}
            </span>
            <span className="dropdown-name" lang={LOCALES[code].htmlLang}>
              {LOCALES[code].label}
            </span>
            <svg
              className="dropdown-tick"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}

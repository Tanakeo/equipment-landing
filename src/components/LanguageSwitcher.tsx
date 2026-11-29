import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { LOCALES, useLocale, useSite } from "../i18n";
import type { Locale } from "../i18n";
import { createMotion } from "../motion/spring";

const codes = Object.keys(LOCALES) as Locale[];

export default function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  const site = useSite();
  const [open, setOpen] = useState(false);
  const selected = codes.indexOf(locale);
  // Пункт под указателем или в фокусе: за ним следует подсветка.
  const [active, setActive] = useState(selected);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const options = useRef<(HTMLButtonElement | null)[]>([]);
  const highlight = useRef<HTMLSpanElement>(null);
  const move = useRef<((index: number, snap: boolean) => void) | null>(null);
  const wasOpen = useRef(false);

  // Как в боковой навигации: передний край подсветки быстрее заднего,
  // поэтому при переходе она растягивается.
  useEffect(() => {
    const motion = createMotion(() => {
      const element = highlight.current!;
      element.style.transform = `translateY(${top.x}px)`;
      element.style.height = `${Math.max(0, bottom.x - top.x)}px`;
    });
    const top = motion.spring(0, 640, 38);
    const bottom = motion.spring(0, 640, 38);
    move.current = (index, snap) => {
      const option = options.current[index];
      if (!option) return;
      const nextTop = option.offsetTop;
      const nextBottom = nextTop + option.offsetHeight;
      const down = nextTop > top.t;
      const [lead, trail] = down ? [bottom, top] : [top, bottom];
      lead.k = 640;
      lead.c = 38;
      trail.k = 230;
      trail.c = 22;
      motion.set(top, nextTop);
      motion.set(bottom, nextBottom);
      if (snap) {
        for (const spring of [top, bottom]) {
          spring.x = spring.t;
          spring.v = 0;
        }
      }
    };
    return () => {
      move.current = null;
      motion.dispose();
    };
  }, []);
  useEffect(() => {
    // При открытии подсветка сразу стоит на выбранном языке.
    move.current?.(active, !wasOpen.current);
    wasOpen.current = open;
  }, [active, open]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() =>
      options.current[selected]?.focus({ preventScroll: true }),
    );
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open, selected]);

  function show() {
    setActive(selected);
    setOpen(true);
  }
  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div
      ref={root}
      className={`language-switcher${open ? " is-open" : ""}`}
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null;
        if (next && !event.currentTarget.contains(next)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          close();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="language-trigger"
        aria-label={`${site.ui.language}: ${LOCALES[locale].label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="language-menu"
        onClick={() => (open ? close() : show())}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          if (open) options.current[selected]?.focus();
          else show();
        }}
      >
        <span className="language-mark" key={locale} aria-hidden="true">
          {LOCALES[locale].mark}
        </span>
        <span className="language-current" lang={LOCALES[locale].htmlLang}>
          {LOCALES[locale].label}
        </span>
        <ChevronDown
          className="language-chevron"
          size={15}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </button>
      <div className="language-panel" inert={!open}>
        <p className="language-title" aria-hidden="true">
          {site.ui.language}
        </p>
        <div
          id="language-menu"
          className="language-menu"
          role="menu"
          aria-label={site.ui.language}
          onPointerLeave={() => {
            const focused = options.current.indexOf(
              document.activeElement as HTMLButtonElement,
            );
            setActive(focused < 0 ? selected : focused);
          }}
          onKeyDown={(event) => {
            if (event.key === "Tab") {
              // Фокус возвращается на кнопку, дальше Tab работает как обычно.
              close();
              return;
            }
            const index = options.current.indexOf(
              document.activeElement as HTMLButtonElement,
            );
            let next: number;
            if (event.key === "ArrowDown") next = (index + 1) % codes.length;
            else if (event.key === "ArrowUp")
              next = (index - 1 + codes.length) % codes.length;
            else if (event.key === "Home") next = 0;
            else if (event.key === "End") next = codes.length - 1;
            else return;
            event.preventDefault();
            options.current[next]?.focus();
          }}
        >
          <span
            ref={highlight}
            className="language-highlight"
            aria-hidden="true"
          />
          {codes.map((code, index) => {
            const item = LOCALES[code];
            return (
              <button
                key={code}
                ref={(element) => {
                  options.current[index] = element;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={code === locale}
                aria-label={item.label}
                lang={item.htmlLang}
                tabIndex={-1}
                className={`language-option${index === active ? " is-active" : ""}`}
                style={{ "--order": index } as React.CSSProperties}
                onPointerMove={() => setActive(index)}
                onFocus={() => setActive(index)}
                onClick={() => {
                  setLocale(code);
                  close();
                }}
              >
                <span className="language-mark" aria-hidden="true">
                  {item.mark}
                </span>
                <span className="language-name" aria-hidden="true">
                  <strong>{item.label}</strong>
                  <small>{item.greeting}</small>
                </span>
                <Check
                  className="language-check"
                  size={17}
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

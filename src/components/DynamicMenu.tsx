import { useEffect, useRef, useState } from "react";
import { createMotion, clamp } from "../motion/spring";
import { useReducedMotion } from "../motion/useReducedMotion";
import RollLink from "./RollLink";
import { site } from "../data/site";

type Item = { id: string; label: string };
export default function DynamicMenu({ items }: { items: Item[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null),
    panel = useRef<HTMLDivElement>(null),
    toggle = useRef<HTMLButtonElement>(null),
    nav = useRef<HTMLElement>(null);
  const controller = useRef<((open: boolean) => void) | null>(null);
  const reduced = useReducedMotion();
  const openRef = useRef(open);
  openRef.current = open;
  useEffect(() => {
    const el = panel.current!,
      button = toggle.current!,
      content = nav.current!;
    const rows = [
      ...content.querySelectorAll<HTMLElement>(".dynamic-menu-row"),
    ];
    // Dynamic Menu's original width, height, toggle and link springs.
    const motion = createMotion(() => {
      el.style.width = `${W.x}px`;
      el.style.height = `${H.x}px`;
      el.style.borderRadius = `${10 + 6 * clamp(X.x)}px`;
      const x = clamp(X.x, -0.1, 1.1),
        bars = [...button.querySelectorAll<HTMLElement>(".menu-bars i")];
      bars[0].style.transform = `translateY(${-5 * (1 - x)}px) rotate(${45 * x}deg)`;
      bars[1].style.opacity = String(1 - clamp(x));
      bars[1].style.transform = `scaleX(${1 - clamp(x)})`;
      bars[2].style.transform = `translateY(${5 * (1 - x)}px) rotate(${-45 * x}deg)`;
      rows.forEach((row, i) => {
        row.style.opacity = String(clamp(links[i].x));
        row.style.transform = `translateY(${(1 - links[i].x) * 18}px)`;
      });
    });
    const CLOSED_WIDTH = 102,
      CLOSED_HEIGHT = 44;
    const W = motion.spring(CLOSED_WIDTH, 320, 26),
      H = motion.spring(CLOSED_HEIGHT, 240, 22),
      X = motion.spring(0, 380, 24);
    const links = rows.map(() => motion.spring(0, 260, 22));
    const resize = () => {
      const right = root.current!.getBoundingClientRect().right;
      const width = Math.min(
        320,
        right - 16,
        document.documentElement.clientWidth - 32,
      );
      const height = Math.min(
        CLOSED_HEIGHT + content.scrollHeight,
        innerHeight - root.current!.getBoundingClientRect().top - 16,
      );
      motion.set(W, openRef.current ? width : CLOSED_WIDTH);
      motion.set(H, openRef.current ? height : CLOSED_HEIGHT);
      content.style.maxHeight = `${Math.max(0, innerHeight - root.current!.getBoundingClientRect().top - CLOSED_HEIGHT - 20)}px`;
    };
    controller.current = (isOpen) => {
      motion.clearTimers();
      resize();
      motion.set(X, isOpen ? 1 : 0);
      links.forEach((s, i) => {
        if (reduced) {
          motion.set(s, isOpen ? 1 : 0);
          return;
        }
        motion.after(
          isOpen ? 0.08 + i * 0.05 : (links.length - 1 - i) * 0.03,
          () => motion.set(s, openRef.current ? 1 : 0),
        );
      });
    };
    controller.current(openRef.current);
    const observer = new ResizeObserver(resize);
    observer.observe(content);
    window.addEventListener("resize", resize);
    return () => {
      controller.current = null;
      motion.dispose();
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [items.length, reduced]);
  useEffect(() => {
    controller.current?.(open);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  function select(id: string) {
    setOpen(false);
    const target =
      document.querySelector<HTMLElement>(`${id} h2`) ||
      document.querySelector<HTMLElement>(id);
    if (target) {
      target.tabIndex = -1;
      requestAnimationFrame(() => target.focus({ preventScroll: true }));
    }
  }
  return (
    <div
      className="dynamic-menu-shell"
      ref={root}
      onBlur={(e) => {
        if (
          e.relatedTarget &&
          !e.currentTarget.contains(e.relatedTarget as Node)
        )
          setOpen(false);
      }}
    >
      <div className={`dynamic-menu ${open ? "is-open" : ""}`} ref={panel}>
        <button
          ref={toggle}
          type="button"
          className="dynamic-menu-toggle"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? site.ui.closeMenu : site.ui.openMenu}
          onClick={() => setOpen((v) => !v)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              requestAnimationFrame(() =>
                nav.current?.querySelector<HTMLAnchorElement>("a")?.focus(),
              );
            }
          }}
        >
          <span>{site.ui.menu}</span>
          <span className="menu-bars" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </button>
        <nav
          ref={nav}
          id="site-menu"
          className="dynamic-menu-nav"
          aria-label="Основная навигация"
          aria-hidden={!open}
          inert={!open}
        >
          <ul>
            {items.map((item, i) => (
              <li key={item.id} className="dynamic-menu-row">
                <RollLink
                  label={item.label}
                  href={`#${item.id}`}
                  index={i}
                  open={open}
                  onSelect={() => select(`#${item.id}`)}
                />
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

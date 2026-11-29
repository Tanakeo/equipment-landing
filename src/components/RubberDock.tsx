import { useEffect, useRef, useState } from "react";
import { Home, Package, Route, Sprout, Star, MessageCircle, Menu, X } from "lucide-react";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useScrollSpy } from "../hooks/useScrollSpy";
import { useSite } from "../i18n";
import { createRubberDockMotion } from "./rubberDockMotion";

type Item = { id: string; label: string };
const icons = { top: Home, equipment: Package, process: Route, grants: Sprout, reviews: Star, contacts: MessageCircle };

export default function RubberDock({ items, blocked }: { items: Item[]; blocked: boolean }) {
  const site = useSite();
  const compact = useMediaQuery("(max-width: 900px), (max-height: 430px)");
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLDivElement>(null);
  const inverse = useRef<HTMLDivElement>(null);
  const focusFrame = useRef(0);
  const controller = useRef<ReturnType<typeof createRubberDockMotion> | null>(null);
  const { activeId, select } = useScrollSpy(items.map((item) => item.id));
  const currentIndex = Math.max(0, items.findIndex((item) => item.id === activeId));
  const indexRef = useRef(currentIndex);
  indexRef.current = currentIndex;
  const key = items.map((item) => item.id).join("|");
  const expanded = !compact || (open && !blocked);

  useEffect(() => {
    const animation = createRubberDockMotion(
      track.current!, indicator.current!, inverse.current!,
      [...track.current!.querySelectorAll<HTMLAnchorElement>("a")], indexRef.current,
    );
    controller.current = animation;
    return () => {
      cancelAnimationFrame(focusFrame.current);
      controller.current = null;
      animation.dispose();
    };
  }, [key]);
  useEffect(() => controller.current?.select(currentIndex), [currentIndex]);
  useEffect(() => {
    setOpen(false);
  }, [compact, blocked]);
  useEffect(() => {
    if (!compact || !open || blocked) return;
    // Reveal the focused link inside a short panel without scrolling the page.
    const openFocusFrame = requestAnimationFrame(() => {
      const panel = nav.current;
      const link = panel?.querySelector<HTMLAnchorElement>('[aria-current="location"]');
      if (!panel || !link || !track.current) return;
      const top = link.offsetTop + track.current.offsetTop;
      const bottom = top + link.offsetHeight;
      if (top < panel.scrollTop + 8) panel.scrollTop = top - 8;
      else if (bottom > panel.scrollTop + panel.clientHeight - 8) panel.scrollTop = bottom - panel.clientHeight + 8;
      link.focus({ preventScroll: true });
    });
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) {
        if (nav.current?.contains(document.activeElement)) toggle.current?.focus({ preventScroll: true });
        setOpen(false);
      }
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        toggle.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      cancelAnimationFrame(openFocusFrame);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [compact, open, blocked]);

  return (
    <div ref={root} className={`rubber-dock-shell${expanded ? " is-open" : ""}`} inert={blocked}
      onBlur={(event) => {
        if (compact && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false);
      }}>
      <button ref={toggle} type="button" className="rubber-dock-toggle"
        aria-label={expanded ? site.ui.closeNavigation : site.ui.openNavigation}
        aria-expanded={compact && expanded} aria-controls="rubber-dock-nav"
        onClick={() => {
          cancelAnimationFrame(focusFrame.current);
          setOpen((value) => !value);
        }}>
        {open ? <X size={22} strokeWidth={1.7} aria-hidden="true" /> : <Menu size={22} strokeWidth={1.7} aria-hidden="true" />}
        <span>{site.ui.sectionsButton}</span>
      </button>
      <nav ref={nav} id="rubber-dock-nav" className="rubber-dock" aria-label={site.ui.mainNavigation}
        aria-hidden={!expanded || blocked} inert={!expanded || blocked}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          const links = [...event.currentTarget.querySelectorAll<HTMLAnchorElement>("a")];
          const index = links.indexOf(document.activeElement as HTMLAnchorElement);
          let next = index;
          if (event.key === "ArrowDown") next = (index + 1) % links.length;
          else if (event.key === "ArrowUp") next = (index - 1 + links.length) % links.length;
          else if (event.key === "Home") next = 0;
          else if (event.key === "End") next = links.length - 1;
          else return;
          event.preventDefault();
          links[next]?.focus();
        }}>
        <div ref={track} className="rubber-dock-track">
          <div ref={indicator} className="rubber-dock-indicator" aria-hidden="true" />
          <ul className="rubber-dock-links">
            {items.map((item) => {
              const Icon = icons[item.id as keyof typeof icons] ?? Package;
              return (
                <li key={item.id}>
                  <a href={`#${item.id}`} aria-label={item.label}
                    aria-current={activeId === item.id ? "location" : undefined}
                    onClick={(event) => {
                      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      select(item.id);
                      if (item.id === "top") {
                        event.preventDefault();
                        if (location.hash !== "#top") window.history.pushState(null, "", "#top");
                        window.scrollTo({
                          top: 0,
                          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
                        });
                      }
                      const section = document.getElementById(item.id);
                      const target = section?.querySelector<HTMLElement>("h1, h2") ?? section;
                      if (target) {
                        target.tabIndex = -1;
                        cancelAnimationFrame(focusFrame.current);
                        // Native hash navigation runs after click and can replace
                        // focus. Restore it on the destination after that action.
                        focusFrame.current = requestAnimationFrame(() => {
                          if (!document.querySelector("dialog[open]")) target.focus({ preventScroll: true });
                        });
                      }
                      setOpen(false);
                    }}>
                    <span className="rubber-dock-icon"><Icon size={23} strokeWidth={1.7} aria-hidden="true" /></span>
                    <span className="rubber-dock-label" aria-hidden="true">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
          <div ref={inverse} className="rubber-dock-inverse" aria-hidden="true">
            {items.map((item) => {
              const Icon = icons[item.id as keyof typeof icons] ?? Package;
              return <div key={item.id}><Icon size={23} strokeWidth={1.7} /></div>;
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}

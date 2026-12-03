import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSite } from "../i18n";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useReducedMotion } from "../motion/useReducedMotion";
import { scrollToY } from "../motion/scrollMotion";

// On large screens the block sticks while scrolling and the stages change
// with the scroll position. Tabs stay clickable: a click scrolls to the
// stage. Small screens and reduced motion keep plain tabs.
export default function ProcessTabs() {
  const site = useSite();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const section = useRef<HTMLElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const items = site.process.items;
  const roomy = useMediaQuery("(min-width: 901px) and (min-height: 760px)");
  const reduced = useReducedMotion();
  const pinned = roomy && !reduced;

  useEffect(() => {
    if (!pinned) return;
    const instance = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => setActive(Math.min(items.length - 1, Math.floor(self.progress * items.length))),
    });
    trigger.current = instance;
    return () => {
      instance.kill();
      trigger.current = null;
    };
  }, [pinned, items.length]);

  const choose = (index: number) => {
    setActive(index);
    const instance = trigger.current;
    if (instance) scrollToY(instance.start + ((index + 0.5) / items.length) * (instance.end - instance.start));
  };

  return (
    <section
      ref={section}
      id="process"
      className={`process-tabs-section${pinned ? " is-pinned" : " section container"}`}
      style={pinned ? { height: `calc(100vh + ${items.length * 30}vh)` } : undefined}
      aria-labelledby="process-title"
    >
      <div className={pinned ? "process-sticky container" : undefined}>
        <header className="process-tabs-heading">
          <div>
            <p className="eyebrow">{site.process.eyebrow}</p>
            <h2 id="process-title">{site.process.title}</h2>
          </div>
          <p className="process-tabs-note">{site.ui.processNote}</p>
        </header>

        {pinned && (
          <div className="process-progress" aria-hidden="true">
            <span style={{ transform: `scaleX(${(active + 1) / items.length})` }} />
          </div>
        )}

        <div className="process-tabs-list" role="tablist" aria-label={site.process.eyebrow}>
          {items.map((item, index) => (
            <button
              ref={(element) => {
                tabs.current[index] = element;
              }}
              key={item.label}
              className="process-tab"
              id={`process-tab-${index}`}
              type="button"
              role="tab"
              aria-label={`${String(index + 1).padStart(2, "0")} ${item.label}`}
              aria-selected={active === index}
              aria-controls={`process-panel-${index}`}
              tabIndex={active === index ? 0 : -1}
              onClick={() => choose(index)}
              onKeyDown={(event) => {
                let next: number;
                if (event.key === "ArrowRight") next = (index + 1) % items.length;
                else if (event.key === "ArrowLeft") next = (index + items.length - 1) % items.length;
                else if (event.key === "Home") next = 0;
                else if (event.key === "End") next = items.length - 1;
                else return;
                event.preventDefault();
                choose(next);
                tabs.current[next]?.focus({ preventScroll: true });
              }}
            >
              <span className="process-tab-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="process-tab-label" aria-hidden="true">
                {item.label}
              </span>
            </button>
          ))}
        </div>

        <div className="process-panels">
          {items.map((item, index) => (
            <div
              key={item.label}
              className={`process-panel${active === index ? " is-active" : ""}`}
              id={`process-panel-${index}`}
              role="tabpanel"
              aria-labelledby={`process-tab-${index}`}
              aria-hidden={active !== index}
              inert={active !== index}
              tabIndex={active === index ? 0 : -1}
            >
              <div className="process-panel-heading">
                <p className="process-panel-eyebrow">
                  {site.process.stageLabel} {String(index + 1).padStart(2, "0")}
                </p>
                <h3>{item.title}</h3>
              </div>
              <div className="process-panel-copy">
                <p>{item.text}</p>
                <p>{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

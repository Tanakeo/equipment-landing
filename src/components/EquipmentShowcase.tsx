import { useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useSite } from "../i18n";
import { useMediaQuery } from "../hooks/useMediaQuery";

function Preview({ index, contactHref }: { index: number; contactHref: string }) {
  const site = useSite();
  const items = site.equipment.items;
  const item = items[index];
  return (
    <div className="equipment-preview">
      <figure>
        <div className="equipment-preview-image">
          {items.map((entry, position) => (
            <img
              key={entry.image}
              src={entry.image}
              alt={position === index ? entry.imageAlt : ""}
              aria-hidden={position !== index}
              className={position === index ? "is-current" : ""}
              width={1586}
              height={992}
              decoding="async"
            />
          ))}
        </div>
        <figcaption>{item.tag}</figcaption>
      </figure>
      <a
        className="button primary equipment-preview-cta"
        href={contactHref}
        aria-label={site.ui.selectionAria(item.title)}
      >
        {site.ui.discussSelection}
        <ArrowUpRight size={18} aria-hidden="true" />
      </a>
    </div>
  );
}

export default function EquipmentShowcase({ contactHref }: { contactHref: string }) {
  const site = useSite();
  const items = site.equipment.items;
  const [active, setActive] = useState(0);
  const compact = useMediaQuery("(max-width: 900px)");
  const uid = useId();
  const controls = useRef<(HTMLButtonElement | null)[]>([]);
  const revealSelection = useRef(false);
  const desktopPanelId = `${uid}-preview`;

  const select = (index: number) => {
    revealSelection.current = compact && active !== index;
    setActive(index);
  };
  useLayoutEffect(() => {
    if (!compact || !revealSelection.current) return;
    revealSelection.current = false;
    const button = controls.current[active];
    if (!button) return;
    const headerHeight = document.querySelector(".header")?.getBoundingClientRect().height ?? 64;
    const top = button.getBoundingClientRect().top;
    // Collapsing the previously selected row can place the new heading behind
    // the fixed header. Reveal it without starting a second smooth scroll.
    if (top < headerHeight + 16) {
      window.scrollBy({ top: top - headerHeight - 16, behavior: "instant" });
    }
  }, [active, compact]);

  return (
    <section id="equipment" className="section equipment-section equipment-showcase">
      <div className="container">
        <div className="section-heading equipment-heading">
          <div>
            <p className="eyebrow">{site.equipment.eyebrow}</p>
            <h2>
              {site.equipment.title.split("\n").map((line) => (
                <span className="heading-line" key={line}>{line}</span>
              ))}
            </h2>
          </div>
          <p>{site.equipment.description}</p>
        </div>

        <div className="equipment-explorer">
          <ul className="equipment-directions" aria-label={site.ui.directions}>
            {items.map((item, index) => {
              const selected = active === index;
              const buttonId = `${uid}-direction-${index}`;
              const panelId = `${uid}-panel-${index}`;
              return (
                <li key={item.image} className={selected ? "is-selected" : ""}>
                  <button
                    ref={(element) => { controls.current[index] = element; }}
                    id={buttonId}
                    type="button"
                    className="equipment-direction"
                    aria-label={item.title}
                    aria-describedby={selected ? `${uid}-description-${index}` : undefined}
                    aria-pressed={compact ? undefined : selected}
                    aria-expanded={compact ? selected : undefined}
                    aria-controls={compact ? panelId : desktopPanelId}
                    onPointerMove={(event) => {
                      // Moving rows can produce pointerenter without any mouse
                      // movement. Only real movement should select a new row.
                      if (!compact && event.pointerType === "mouse" && active !== index) select(index);
                    }}
                    onFocus={() => { if (!compact) select(index); }}
                    onClick={() => select(index)}
                    onKeyDown={(event) => {
                      if (event.altKey || event.ctrlKey || event.metaKey) return;
                      let next = index;
                      if (event.key === "ArrowDown") next = (index + 1) % items.length;
                      else if (event.key === "ArrowUp") next = (index - 1 + items.length) % items.length;
                      else if (event.key === "Home") next = 0;
                      else if (event.key === "End") next = items.length - 1;
                      else return;
                      event.preventDefault();
                      select(next);
                      controls.current[next]?.focus();
                    }}
                  >
                    <span className="equipment-direction-number" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="equipment-direction-copy">
                      <span className="equipment-direction-title">{item.title}</span>
                      <span id={`${uid}-description-${index}`} className="equipment-direction-description" aria-hidden={!selected}>
                        {item.text}
                      </span>
                    </span>
                    <ArrowUpRight className="equipment-direction-arrow" size={22} strokeWidth={1.7} aria-hidden="true" />
                  </button>
                  {compact && (
                    <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!selected}>
                      {selected && <Preview index={index} contactHref={contactHref} />}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          {!compact && (
            <div id={desktopPanelId} role="region" aria-labelledby={`${uid}-direction-${active}`}>
              <Preview index={active} contactHref={contactHref} />
            </div>
          )}
        </div>

      </div>
    </section>
  );
}

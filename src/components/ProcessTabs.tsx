import { useRef, useState } from "react";
import { useSite } from "../i18n";

export default function ProcessTabs() {
  const site = useSite();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const items = site.process.items;

  return (
    <section
      id="process"
      className="section container process-tabs-section"
      aria-labelledby="process-title"
    >
      <header className="process-tabs-heading">
        <div>
          <p className="eyebrow">{site.process.eyebrow}</p>
          <h2 id="process-title">{site.process.title}</h2>
        </div>
        <p className="process-tabs-note">{site.ui.processNote}</p>
      </header>

      <div
        className="process-tabs-list"
        role="tablist"
        aria-label={site.process.eyebrow}
      >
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
            onClick={() => setActive(index)}
            onKeyDown={(event) => {
              let next: number;
              if (event.key === "ArrowRight") next = (index + 1) % items.length;
              else if (event.key === "ArrowLeft")
                next = (index + items.length - 1) % items.length;
              else if (event.key === "Home") next = 0;
              else if (event.key === "End") next = items.length - 1;
              else return;
              event.preventDefault();
              setActive(next);
              tabs.current[next]?.focus();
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
    </section>
  );
}

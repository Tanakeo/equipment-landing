import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLocale, useSite } from "../i18n";

export default function FaqCarousel() {
  const site = useSite();
  const { locale } = useLocale();
  const [active, setActive] = useState(0);
  const [announced, setAnnounced] = useState(false);
  const items = site.faq.items;
  const count = items.length;
  if (!count) return null;

  function select(index: number) {
    const next = (index + count) % count;
    if (next === active) return;
    setActive(next);
    setAnnounced(true);
  }

  return (
    <div
      className="faq-carousel"
      role="region"
      aria-roledescription={site.faq.carousel}
      aria-labelledby="faq-title"
      onKeyDown={(event) => {
        const targets: Record<string, number> = {
          ArrowLeft: active - 1,
          ArrowRight: active + 1,
          Home: 0,
          End: count - 1,
        };
        if (!(event.key in targets)) return;
        event.preventDefault();
        select(targets[event.key]);
      }}
    >
      <header className="faq-carousel-heading">
        <p className="eyebrow">{site.faq.eyebrow}</p>
        <h2 id="faq-title">{site.faq.title}</h2>
      </header>

      <div className="faq-carousel-stage">
        {items.map((item, index) => (
          <article
            className={`faq-carousel-slide${index === active ? " is-active" : ""}`}
            key={index}
            role="group"
            aria-roledescription={site.faq.slide}
            aria-label={site.faq.slideAria(index + 1, count)}
            aria-hidden={index !== active}
            inert={index !== active}
          >
            <div className="faq-carousel-meta">
              <p>{item.topic}</p>
              <span aria-hidden="true">
                {String(index + 1).padStart(2, "0")} /{" "}
                {String(count).padStart(2, "0")}
              </span>
            </div>
            <h3 className="faq-carousel-question">
              {item.questionLines.map((line, lineIndex) => (
                <span key={lineIndex}>
                  {lineIndex > 0 && (
                    <>
                      <br className="faq-question-break" />
                      {locale !== "zh" && " "}
                    </>
                  )}
                  {line}
                </span>
              ))}
            </h3>
            <div className="faq-carousel-answer">
              {item.answer.split("\n\n").map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="faq-carousel-navigation">
        <div className="faq-carousel-arrows">
          <button
            className="faq-carousel-previous"
            type="button"
            aria-label={site.faq.previous}
            onClick={() => select(active - 1)}
          >
            <ArrowLeft size={20} strokeWidth={1.7} aria-hidden="true" />
          </button>
          <button
            className="faq-carousel-next"
            type="button"
            aria-label={site.faq.next}
            onClick={() => select(active + 1)}
          >
            <span className="faq-carousel-arrow-circle">
              <ArrowRight size={20} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span>{site.faq.next}</span>
          </button>
        </div>

        <div
          className="faq-carousel-progress"
          role="group"
          aria-label={site.faq.chooseQuestion}
        >
          {items.map((item, index) => (
            <button
              key={index}
              type="button"
              aria-label={site.faq.questionAria(index + 1, item.question)}
              aria-current={index === active ? "step" : undefined}
              onClick={() => select(index)}
            >
              <span />
            </button>
          ))}
        </div>
      </div>

      <span
        className="faq-carousel-announcement"
        role="status"
        aria-atomic="true"
      >
        {announced &&
          site.faq.announcement(
            active + 1,
            count,
            `${items[active].question} ${items[active].answer}`,
          )}
      </span>
    </div>
  );
}

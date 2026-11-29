import { useEffect, useRef, useState } from "react";
import { createMotion, clamp } from "../motion/spring";
import { useReducedMotion } from "../motion/useReducedMotion";
import { useSite } from "../i18n";

export default function StarRating({
  value,
  onChange,
  invalid,
}: {
  value: number;
  onChange: (rating: number) => void;
  invalid: boolean;
}) {
  const site = useSite();
  const ref = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const controller = useRef<((n: number) => void) | null>(null);
  const shown = preview ?? value;
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const reduced = useReducedMotion();
  useEffect(() => {
    const root = ref.current!,
      buttons = [
        ...root.querySelectorAll<HTMLButtonElement>(".star-rating-button"),
      ];
    const col = root.querySelector<HTMLElement>(".star-rating-label-column")!;
    const motion = createMotion(() => {
      stars.forEach((s) => {
        s.path.style.fill = `color-mix(in srgb, var(--accent) ${clamp(s.fill.x) * 100}%, var(--rating-empty))`;
        s.svg.style.transform = `scale(${s.pop.x})`;
      });
      col.style.transform = `translateY(${-24 * word.x}px)`;
    });
    // Original Star Rating: fill 300/24, pop 520/13, label 260/22.
    const stars = buttons.map((el) => ({
      path: el.querySelector("path")!,
      svg: el.querySelector("svg")!,
      fill: motion.spring(0, 300, 24),
      pop: motion.spring(1, 520, 13),
      lit: false,
    }));
    const word = motion.spring(0, 260, 22);
    controller.current = (n) => {
      motion.clearTimers();
      motion.set(word, n);
      stars.forEach((s, i) => {
        const on = i < n;
        const changed = on !== s.lit;
        s.lit = on;
        const apply = () => {
          motion.set(s.fill, s.lit ? 1 : 0);
          if (s.lit && changed) motion.kick(s.pop, 0.7, 7);
        };
        if (reduced) apply();
        else motion.after(on ? i * 0.05 : 0, apply);
      });
    };
    controller.current(shownRef.current);
    return () => {
      controller.current = null;
      motion.dispose();
    };
  }, [reduced]);
  useEffect(() => {
    controller.current?.(shown);
  }, [shown]);
  function select(n: number) {
    setPreview(null);
    onChange(n);
  }
  return (
    <div
      ref={ref}
      className="star-rating"
      role="radiogroup"
      aria-label={site.ui.ratingLabel}
      aria-required="true"
      aria-invalid={invalid}
      aria-describedby={invalid ? "rating-error" : undefined}
      tabIndex={-1}
      onPointerLeave={() => setPreview(null)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node))
          setPreview(null);
      }}
      onKeyDown={(e) => {
        let next: number | undefined;
        if (e.key === "ArrowRight" || e.key === "ArrowDown")
          next = value === 5 ? 1 : value + 1;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp")
          next = value <= 1 ? 5 : value - 1;
        if (e.key === "Home") next = 1;
        if (e.key === "End") next = 5;
        if (next !== undefined) {
          e.preventDefault();
          select(next);
          ref.current
            ?.querySelectorAll<HTMLButtonElement>("button")
            [next - 1]?.focus();
        }
      }}
    >
      <input type="hidden" name="rating" value={value || ""} />
      <div className="star-rating-stars">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            className="star-rating-button"
            key={n}
            type="button"
            role="radio"
            aria-label={site.ui.starAria(n, site.ui.ratingLabels[n])}
            aria-checked={value === n}
            tabIndex={value === n || (!value && n === 1) ? 0 : -1}
            onPointerEnter={(e) => {
              if (e.pointerType !== "touch") setPreview(n);
            }}
            onClick={() => select(n)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.6l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z" />
            </svg>
          </button>
        ))}
      </div>
      <div className="star-rating-label" aria-hidden="true">
        <span className="star-rating-label-column">
          {site.ui.ratingLabels.map((label, index) => (
            <span key={index}>{label}</span>
          ))}
        </span>
      </div>
    </div>
  );
}

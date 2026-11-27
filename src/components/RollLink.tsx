import { useEffect, useRef } from "react";
import { createMotion } from "../motion/spring";
import { useReducedMotion } from "../motion/useReducedMotion";

// Roll Links: original 380/24 springs, .03 s letter stagger.
export default function RollLink({
  label,
  href,
  index,
  open,
  onSelect,
}: {
  label: string;
  href: string;
  index: number;
  open: boolean;
  onSelect: () => void;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const link = ref.current!;
    const letters = [...link.querySelectorAll<HTMLElement>(".roll-link-drum")];
    const motion = createMotion(() =>
      letters.forEach((el, i) => {
        el.style.transform = `translateY(${-springs[i].x * 50}%)`;
      }),
    );
    const springs = letters.map(() => motion.spring(0, 380, 24));
    const update = () => {
      motion.clearTimers();
      const active = link.matches(":hover, :focus-visible");
      if (reduced) return;
      springs.forEach((s, i) =>
        motion.after(i * 0.03, () => motion.set(s, active ? 1 : 0)),
      );
    };
    const abort = new AbortController();
    for (const event of ["pointerenter", "pointerleave", "focus", "blur"])
      link.addEventListener(event, update, { signal: abort.signal });
    return () => {
      abort.abort();
      motion.dispose();
    };
  }, [label, reduced]);
  return (
    <a
      ref={ref}
      className="roll-link"
      href={href}
      aria-label={label}
      onClick={onSelect}
      tabIndex={open ? 0 : -1}
    >
      <span className="roll-link-word" aria-hidden="true">
        {[...label].map((ch, i) => (
          <span className="roll-link-letter" key={i}>
            <span className="roll-link-drum">
              <i>{ch}</i>
              <i>{ch}</i>
            </span>
          </span>
        ))}
      </span>
      <span className="roll-link-number" aria-hidden="true">
        0{index + 1}
      </span>
    </a>
  );
}

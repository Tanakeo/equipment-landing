import { useEffect, useRef } from "react";
import { createMotion, clamp } from "../motion/spring";
import { useReducedMotion } from "../motion/useReducedMotion";

export default function WeightWave({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();
  const cjk = /[\u3400-\u9fff]/.test(text);
  const words = text.split(cjk ? "" : " ");
  useEffect(() => {
    if (reduced || !matchMedia("(pointer: fine)").matches) return;
    const heading = ref.current!,
      glyphs = [...heading.querySelectorAll<HTMLElement>(".weight-wave-glyph")];
    const LIGHT = 400,
      BOLD = 820,
      SPREAD = 0.13;
    let hover = false,
      disposed = false;
    let rect = heading.getBoundingClientRect();
    let centres: { x: number; y: number }[] = [];
    const motion = createMotion(
      () => {
        letters.forEach((s, i) => {
          glyphs[i].style.fontWeight = String(clamp(s.x, 100, 900));
        });
      },
      () => {
        letters.forEach((s, i) => {
          const centre = centres[i];
          if (!hover || !centre) {
            s.t = LIGHT;
            return;
          }
          const dx = (centre.x - focus.x) / SPREAD,
            dy = (centre.y - focusY.x) / SPREAD;
          s.t = LIGHT + (BOLD - LIGHT) * Math.exp(-dx * dx - dy * dy);
        });
      },
    );
    const letters = glyphs.map(() => motion.spring(LIGHT, 260, 22));
    const focus = motion.spring(-0.2, 150, 22),
      focusY = motion.spring(0, 150, 22);
    const measure = () => {
      if (disposed) return;
      rect = heading.getBoundingClientRect();
      centres = glyphs.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          x: (r.x + r.width / 2 - rect.x) / rect.width,
          y: (r.y + r.height / 2 - rect.y) / rect.width,
        };
      });
    };
    const abort = new AbortController();
    heading.addEventListener(
      "pointerenter",
      (e) => {
        if (e.pointerType === "touch") return;
        measure();
        hover = true;
      },
      { signal: abort.signal },
    );
    heading.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        hover = true;
        motion.set(focus, (e.clientX - rect.x) / rect.width);
        motion.set(focusY, (e.clientY - rect.y) / rect.width);
      },
      { signal: abort.signal },
    );
    heading.addEventListener(
      "pointerleave",
      () => {
        hover = false;
        motion.wake();
      },
      { signal: abort.signal },
    );
    const observer = new ResizeObserver(measure);
    observer.observe(heading);
    document.fonts.ready.then(measure);
    measure();
    return () => {
      disposed = true;
      observer.disconnect();
      abort.abort();
      motion.dispose();
      glyphs.forEach((el) => {
        el.style.fontWeight = "400";
      });
    };
  }, [text, reduced]);
  return (
    <h2 ref={ref} className="weight-wave" aria-label={text}>
      {words.map((word, i) => (
        <span className="weight-wave-word" aria-hidden="true" key={i}>
          {[...word].map((ch, k) => (
            <span className="weight-wave-letter" key={k}>
              <span className="weight-wave-measure">{ch}</span>
              <span className="weight-wave-measure weight-wave-light">
                {ch}
              </span>
              <span className="weight-wave-glyph">{ch}</span>
            </span>
          ))}
          {!cjk && i < words.length - 1 && (
            <span className="weight-wave-space"> </span>
          )}
        </span>
      ))}
    </h2>
  );
}

import { useEffect, useRef } from "react";
import { useSite } from "../i18n";
import { createMotion, clamp } from "../motion/spring";
import { useReducedMotion } from "../motion/useReducedMotion";

export default function WordRoll() {
  const site = useSite();
  const ref = useRef<HTMLParagraphElement>(null),
    host = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const words = site.hero.rollPhrases;
  useEffect(() => {
    const root = ref.current!,
      slot = host.current!;
    const motion = createMotion(() => {
      slot.style.width = `${width.x}px`;
      for (const word of live)
        for (const letter of word.letters) {
          letter.el.style.transform = `translateY(${letter.s.x * 105}%)`;
          letter.el.style.opacity = String(
            clamp(1 - Math.abs(letter.s.x) * 0.9),
          );
        }
    });
    const width = motion.spring(0, 320, 30);
    type Word = {
      el: HTMLSpanElement;
      out: boolean;
      letters: { el: HTMLSpanElement; s: ReturnType<typeof motion.spring> }[];
    };
    let live: Word[] = [],
      started = false;
    const show = (text: string, first = false) => {
      for (const word of live) {
        if (word.out) continue;
        word.out = true;
        word.letters.forEach((l, k) =>
          motion.after(k * 0.022, () => motion.set(l.s, -1)),
        );
        motion.after(1, () => {
          word.el.remove();
          live = live.filter((w) => w !== word);
        });
      }
      const el = document.createElement("span");
      el.className = "word-roll-word";
      const letters = [...text].map((ch) => {
        const letter = document.createElement("span");
        letter.className = "word-roll-char";
        letter.textContent = ch;
        el.append(letter);
        return { el: letter, s: motion.spring(first ? 0 : 1, 420, 26) };
      });
      slot.append(el);
      live.push({ el, letters, out: false });
      letters.forEach((l, k) => {
        if (!first) motion.after(0.06 + k * 0.028, () => motion.set(l.s, 0));
      });
      width.t = el.offsetWidth;
      if (first) width.x = width.t;
      motion.wake();
    };
    if (reduced) show(site.hero.rollFinal, true);
    else show(words[0], true);
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || started || reduced)
          return;
        started = true;
        observer.disconnect();
        words
          .slice(1)
          .concat(site.hero.rollFinal)
          .forEach((word, i) => motion.after((i + 1) * 2.4, () => show(word)));
      },
      { threshold: 0.5 },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      motion.dispose();
      slot.replaceChildren();
    };
  }, [reduced, words, site.hero.rollFinal]);
  return (
    <p
      ref={ref}
      className="word-roll"
      aria-label={`${site.hero.rollLead} ${site.hero.rollFinal}`}
    >
      <span className="word-roll-lead" aria-hidden="true">
        {site.hero.rollLead}
      </span>
      <span className="word-roll-slot" aria-hidden="true">
        <span className="word-roll-sizer">
          {[...words, site.hero.rollFinal].map((word, index) => (
            <span key={index}>{word}</span>
          ))}
        </span>
        <span ref={host} className="word-roll-live" />
      </span>
    </p>
  );
}

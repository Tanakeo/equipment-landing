import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { clamp, createMotion } from "../motion/spring";
import type { SubmissionPhase } from "../hooks/useSubmissionFeedback";

// Loading Success by DesignBookmark, adapted from the supplied standalone HTML.
// https://designbookmark.com/motion#db-loading-success
export default function LoadingSuccessButton({
  phase,
  label,
  loadingLabel,
  successLabel,
}: {
  phase: SubmissionPhase;
  label: string;
  loadingLabel: string;
  successLabel: string;
}) {
  const slotRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const controller = useRef<((phase: SubmissionPhase) => void) | null>(null);

  useEffect(() => {
    const slot = slotRef.current!;
    const button = buttonRef.current!;
    const text = button.querySelector<HTMLElement>(".loading-success-label")!;
    const spinner = button.querySelector<HTMLElement>(
      ".loading-success-spinner",
    )!;
    const done = button.querySelector<HTMLElement>(".loading-success-done")!;
    const content = button.querySelector<HTMLElement>(
      ".loading-success-content",
    )!;
    const tick = button.querySelector<SVGPathElement>(".loading-success-tick")!;
    let current: SubmissionPhase = "idle";
    let tickTimer = 0;
    let labelTimer = 0;
    const motion = createMotion(() => {
      button.style.width = `${Math.max(0, W.x)}px`;
      button.style.setProperty("--submit-success-mix", `${clamp(G.x) * 100}%`);
      text.style.opacity = String(clamp(T.x));
      text.style.transform = `translateY(${(1 - T.x) * 14}px)`;
      spinner.style.opacity = String(clamp(P.x));
      spinner.style.transform = `scale(${0.6 + 0.4 * clamp(P.x, 0, 1.2)})`;
      done.style.opacity = String(clamp(D.x));
      done.style.transform = `translateY(${(1 - D.x) * 12}px)`;
      tick.style.strokeDashoffset = String(22 * (1 - clamp(K.x)));
    });
    // Same width, label, spinner, done, green and check springs as the reference.
    const W = motion.spring(slot.clientWidth, 300, 22);
    const T = motion.spring(1, 400, 30);
    const P = motion.spring(0, 300, 28);
    const D = motion.spring(0, 220, 20);
    const G = motion.spring(0, 200, 30);
    const K = motion.spring(0, 120, 20);

    function resize() {
      const width = slot.clientWidth;
      const target =
        current === "idle"
          ? width
          : current === "loading"
            ? 56
            : Math.max(140, content.getBoundingClientRect().width + 44);
      motion.set(W, Math.min(width, target));
    }
    function update(next: SubmissionPhase) {
      current = next;
      motion.cancel(tickTimer);
      motion.cancel(labelTimer);
      if (next === "idle" && !motion.reduced) {
        labelTimer = motion.after(0.12, () => motion.set(T, 1));
      } else {
        motion.set(T, next === "idle" ? 1 : 0);
      }
      motion.set(P, next === "loading" ? 1 : 0);
      motion.set(D, next === "success" ? 1 : 0);
      motion.set(G, next === "success" ? 1 : 0);
      motion.set(K, 0);
      if (next === "success") {
        if (motion.reduced) motion.set(K, 1);
        else tickTimer = motion.after(0.15, () => motion.set(K, 1));
      }
      resize();
    }
    controller.current = update;
    const observer = new ResizeObserver(resize);
    observer.observe(slot);
    observer.observe(content);
    motion.wake();
    return () => {
      controller.current = null;
      observer.disconnect();
      motion.dispose();
    };
  }, []);

  useEffect(() => controller.current?.(phase), [phase]);
  const accessibleLabel =
    phase === "loading"
      ? loadingLabel
      : phase === "success"
        ? successLabel
        : label;

  return (
    <div className="loading-success-slot" ref={slotRef}>
      <button
        ref={buttonRef}
        className="button primary loading-success-button"
        type="submit"
        data-phase={phase}
        aria-label={accessibleLabel}
        aria-busy={phase === "loading"}
        aria-disabled={phase !== "idle"}
        onClick={(event) => {
          if (phase !== "idle") event.preventDefault();
        }}
      >
        <span className="loading-success-label" aria-hidden="true">
          {label}
          <ArrowUpRight size={18} />
        </span>
        <span className="loading-success-spinner" aria-hidden="true">
          <i />
        </span>
        <span className="loading-success-done" aria-hidden="true">
          <span className="loading-success-content">
            <svg viewBox="0 0 24 24">
              <path
                className="loading-success-tick"
                d="M5 12.5l4.5 4.5L19 7.5"
              />
            </svg>
            <span>{successLabel}</span>
          </span>
        </span>
      </button>
      <span className="loading-success-status" role="status">
        {phase === "idle" ? "" : accessibleLabel}
      </span>
    </div>
  );
}

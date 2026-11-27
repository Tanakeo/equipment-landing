// Local, demand-driven adaptation of DesignBookmark's shared spring engine.
// No global Motion object, theme ownership, autoplay or gallery messages.
export type Spring = { x: number; v: number; t: number; k: number; c: number };
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export function createMotion(render: () => void, update?: () => void) {
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = media.matches,
    disposed = false,
    raf = 0,
    last = 0,
    insideFrame = false;
  const springs: Spring[] = [];
  const timers = new Map<number, { time: number; fn: () => void }>();
  let timerId = 0;
  function wake() {
    if (!disposed && !raf && !insideFrame) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  function frame(now: number) {
    raf = 0;
    if (disposed) return;
    insideFrame = true;
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    for (const [id, timer] of timers) {
      timer.time -= dt;
      if (timer.time <= 0) {
        timers.delete(id);
        timer.fn();
      }
    }
    for (let n = 0; n < 4; n++) {
      update?.();
      for (const s of springs) {
        if (reduced) {
          s.x = s.t;
          s.v = 0;
          continue;
        }
        s.v += ((-s.k * (s.x - s.t) - s.c * s.v) * dt) / 4;
        s.x += (s.v * dt) / 4;
      }
    }
    const moving = springs.some(
      (s) => Math.abs(s.x - s.t) > 0.001 || Math.abs(s.v) > 0.001,
    );
    if (!moving)
      for (const s of springs) {
        s.x = s.t;
        s.v = 0;
      }
    render();
    insideFrame = false;
    if (moving || timers.size) raf = requestAnimationFrame(frame);
  }
  const preference = () => {
    reduced = media.matches;
    wake();
  };
  media.addEventListener("change", preference);
  return {
    spring(x: number, k = 400, c = 30) {
      const s = { x, v: 0, t: x, k, c };
      springs.push(s);
      return s;
    },
    set(s: Spring, target: number) {
      s.t = target;
      wake();
    },
    kick(s: Spring, x: number, v = 0) {
      if (!reduced) {
        s.x = x;
        s.v = v;
      }
      wake();
    },
    after(seconds: number, fn: () => void) {
      const id = ++timerId;
      timers.set(id, { time: seconds, fn });
      wake();
      return id;
    },
    cancel(id: number) {
      timers.delete(id);
    },
    clearTimers() {
      timers.clear();
    },
    get reduced() {
      return reduced;
    },
    wake,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      timers.clear();
      media.removeEventListener("change", preference);
    },
  };
}

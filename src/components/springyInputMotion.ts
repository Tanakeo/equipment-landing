// Adapted from Springy Input by DesignBookmark:
// https://designbookmark.com/motion#db-springy-input
// Real native controls retain editing, selection, clipboard, autofill and IME.
import { createMotion } from "../motion/spring";

type Control = HTMLInputElement | HTMLTextAreaElement;
type Glyph = {
  text: string;
  start: number;
  end: number;
  el: HTMLSpanElement;
  x: number;
  y: number;
};

export function mountSpringyInput(field: HTMLDivElement, input: Control) {
  const viewport = field.querySelector<HTMLElement>(".springy-viewport")!;
  const measure = field.querySelector<HTMLElement>(".springy-measure")!;
  const layer = field.querySelector<HTMLElement>(".springy-letters")!;
  const caret = field.querySelector<HTMLElement>(".springy-caret")!;
  const label = field.querySelector<HTMLElement>(".springy-label")!;
  const multiline = input instanceof HTMLTextAreaElement;
  const abort = new AbortController();
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const frames = new Set<number>();
  const segmenter = new Intl.Segmenter("ru", { granularity: "grapheme" });
  let disposed = false,
    composing = false,
    focused = document.activeElement === input;
  let previous = "",
    glyphs: Glyph[] = [],
    blinkTimer: ReturnType<typeof setTimeout> | undefined;
  let nativeMode = false;
  const text = document.createTextNode("\u200b");
  measure.replaceChildren(text);

  const token = (
    name: string,
    fallback: [number, number],
  ): [number, number] => {
    const values = getComputedStyle(field)
      .getPropertyValue(name)
      .trim()
      .split(/\s+/)
      .map(Number);
    return values.length === 2 && values.every(Number.isFinite)
      ? [values[0], values[1]]
      : fallback;
  };
  const motion = createMotion(() => {
    const scrollX = input.scrollLeft,
      scrollY = input.scrollTop;
    layer.style.transform = `translate(${-scrollX}px, ${-scrollY}px)`;
    const stretch = Math.min(Math.abs(C.v) / 80, 7);
    caret.style.width = `${2 + stretch}px`;
    caret.style.transform = `translate(${C.x - scrollX - (C.v > 0 ? stretch : 0)}px, ${Y.x - scrollY + 2}px)`;
    caret.style.opacity = focused && !nativeMode && !input.disabled ? "1" : "0";
    label.style.transform = `translateY(${-13 * LB.x}px) scale(${1 - 0.3 * LB.x})`;
    field.style.transform = `translateX(${shake.x}px)`;
    field.style.setProperty("--springy-focus", String(chrome.x));
  });
  // Tokens and JS-local values are kept from the reference.
  const C = motion.spring(0, ...token("--input-caret", [700, 32]));
  const Y = motion.spring(0, ...token("--input-caret", [700, 32]));
  const LB = motion.spring(0, 420, 26);
  const chrome = motion.spring(0, ...token("--input-morph", [300, 20]));
  const shake = motion.spring(0, 700, 10);

  function later(fn: () => void, ms: number) {
    const timer = setTimeout(() => {
      timers.delete(timer);
      if (!disposed) fn();
    }, ms);
    timers.add(timer);
    return timer;
  }
  function nextFrame(fn: () => void) {
    const frame = requestAnimationFrame(() => {
      frames.delete(frame);
      if (!disposed) fn();
    });
    frames.add(frame);
  }
  function resetBlink() {
    caret.classList.remove("is-blinking");
    if (blinkTimer !== undefined) {
      clearTimeout(blinkTimer);
      timers.delete(blinkTimer);
    }
    if (focused && !nativeMode)
      blinkTimer = later(() => caret.classList.add("is-blinking"), 550);
  }
  function updateMode() {
    nativeMode =
      composing || (focused && input.selectionStart !== input.selectionEnd);
    field.classList.toggle("springy-native-mode", nativeMode);
  }
  function rangeRect(start: number, end = start) {
    const range = document.createRange();
    range.setStart(text, Math.min(start, text.length));
    range.setEnd(text, Math.min(end, text.length));
    return range.getClientRects()[0] || range.getBoundingClientRect();
  }
  function positionGlyphs() {
    const origin = measure.getBoundingClientRect();
    // Read native text layout first, then write, to avoid a layout per glyph.
    const positions = glyphs.map((glyph) => {
      const rect = rangeRect(glyph.start, glyph.end);
      const before = rangeRect(glyph.start);
      return {
        x: (rect.width ? rect.left : before.left) - origin.left,
        y: (rect.height ? rect.top : before.top) - origin.top,
        height: rect.height || before.height || 24,
      };
    });
    glyphs.forEach((glyph, i) => {
      glyph.x = positions[i].x;
      glyph.y = positions[i].y;
      glyph.el.style.left = `${glyph.x}px`;
      glyph.el.style.top = `${glyph.y}px`;
      glyph.el.style.lineHeight = `${positions[i].height}px`;
    });
  }
  function targetCaret(snap = false) {
    updateMode();
    const origin = measure.getBoundingClientRect();
    const rect = rangeRect(input.selectionEnd ?? input.value.length);
    const lineHeight = parseFloat(getComputedStyle(input).lineHeight) || 24;
    const x = rect.left - origin.left,
      y = Math.round((rect.top - origin.top) / lineHeight) * lineHeight;
    C.t = Number.isFinite(x) ? x : 0;
    Y.t = Number.isFinite(y) ? y : 0;
    if (snap) {
      C.x = C.t;
      C.v = 0;
      Y.x = Y.t;
      Y.v = 0;
    }
    LB.t = focused || !!input.value ? 1 : 0;
    chrome.t = focused ? 1 : 0;
    motion.wake();
    resetBlink();
  }
  function sync(animate = true) {
    if (disposed || composing) return;
    const value = input.value;
    const parts = [...segmenter.segment(value)];
    if (value !== previous || glyphs.length !== parts.length) {
      let a = 0,
        b = 0;
      while (
        a < glyphs.length &&
        a < parts.length &&
        glyphs[a].text === parts[a].segment
      )
        a++;
      while (
        b < glyphs.length - a &&
        b < parts.length - a &&
        glyphs[glyphs.length - 1 - b].text ===
          parts[parts.length - 1 - b].segment
      )
        b++;
      const removed = glyphs.splice(a, glyphs.length - a - b);
      removed.forEach((glyph) => {
        glyph.el.className = "springy-glyph springy-glyph--out";
        if (animate) later(() => glyph.el.remove(), 360);
        else glyph.el.remove();
      });
      const fresh = parts.slice(a, parts.length - b).map((part, i) => {
        const el = document.createElement("span");
        el.className = `springy-glyph${animate ? " springy-glyph--in" : ""}`;
        el.textContent = part.segment;
        el.style.setProperty("--springy-delay", `${Math.min(i, 30) * 18}ms`);
        layer.append(el);
        return {
          text: part.segment,
          start: part.index,
          end: part.index + part.segment.length,
          el,
          x: 0,
          y: 0,
        };
      });
      glyphs.splice(a, 0, ...fresh);
      glyphs.forEach((glyph, i) => {
        glyph.start = parts[i].index;
        glyph.end = glyph.start + parts[i].segment.length;
      });
      text.data = value + "\u200b";
      previous = value;
      positionGlyphs();
    }
    field.classList.toggle("has-value", !!value);
    targetCaret(!animate);
  }
  function measureLayout() {
    if (disposed) return;
    const style = getComputedStyle(input);
    for (const property of [
      "font-family",
      "font-size",
      "font-weight",
      "font-style",
      "line-height",
      "letter-spacing",
      "word-spacing",
      "text-align",
      "text-indent",
      "direction",
      "tab-size",
    ]) {
      viewport.style.setProperty(property, style.getPropertyValue(property));
    }
    const width =
      input.clientWidth -
      parseFloat(style.paddingLeft) -
      parseFloat(style.paddingRight);
    const height =
      input.clientHeight -
      parseFloat(style.paddingTop) -
      parseFloat(style.paddingBottom);
    viewport.style.left = style.paddingLeft;
    viewport.style.top = style.paddingTop;
    viewport.style.width = `${Math.max(0, width)}px`;
    viewport.style.height = `${Math.max(0, height)}px`;
    measure.style.whiteSpace = multiline ? "pre-wrap" : "pre";
    measure.style.overflowWrap = multiline ? "break-word" : "normal";
    positionGlyphs();
    targetCaret(true);
  }
  function errorFeedback() {
    if (input.getAttribute("aria-invalid") !== "true") return;
    glyphs.forEach((glyph, i) => {
      glyph.el.classList.remove("springy-glyph--in", "springy-glyph--nope");
      glyph.el.style.setProperty(
        "--springy-delay",
        `${Math.min(i, 30) * 14}ms`,
      );
    });
    void layer.offsetWidth;
    glyphs.forEach((glyph) => glyph.el.classList.add("springy-glyph--nope"));
    motion.kick(shake, shake.x, shake.v + 420);
  }
  const options = { signal: abort.signal };
  input.addEventListener("input", () => sync(), options);
  input.addEventListener("change", () => sync(), options);
  input.addEventListener(
    "focus",
    () => {
      focused = true;
      field.classList.add("is-focused");
      sync(false);
    },
    options,
  );
  input.addEventListener(
    "blur",
    () => {
      focused = false;
      field.classList.remove("is-focused");
      sync(false);
    },
    options,
  );
  for (const event of ["keydown", "keyup", "click", "select"])
    input.addEventListener(event, () => targetCaret(), options);
  input.addEventListener("scroll", () => targetCaret(), options);
  input.addEventListener(
    "compositionstart",
    () => {
      composing = true;
      updateMode();
      motion.wake();
    },
    options,
  );
  input.addEventListener(
    "compositionend",
    () => {
      composing = false;
      sync();
    },
    options,
  );
  input.addEventListener(
    "animationstart",
    (event) => {
      if (
        event instanceof AnimationEvent &&
        event.animationName === "springy-autofill"
      )
        nextFrame(() => sync(false));
    },
    options,
  );
  document.addEventListener(
    "selectionchange",
    () => {
      if (document.activeElement === input) targetCaret();
    },
    options,
  );
  input.form?.addEventListener(
    "reset",
    () => nextFrame(() => sync(false)),
    options,
  );
  input.form?.addEventListener(
    "submit",
    () => nextFrame(errorFeedback),
    options,
  );
  const resize = new ResizeObserver(measureLayout);
  resize.observe(input);
  field.classList.add("springy-enhanced");
  field.classList.toggle("is-focused", focused);
  sync(false);
  measureLayout();
  document.fonts.ready.then(measureLayout);
  return {
    sync,
    dispose() {
      disposed = true;
      abort.abort();
      resize.disconnect();
      motion.dispose();
      timers.forEach(clearTimeout);
      frames.forEach(cancelAnimationFrame);
      layer.replaceChildren();
      measure.replaceChildren();
      field.classList.remove(
        "springy-enhanced",
        "springy-native-mode",
        "is-focused",
      );
      field.style.removeProperty("transform");
      field.style.removeProperty("--springy-focus");
      label.style.removeProperty("transform");
      caret.classList.remove("is-blinking");
    },
  };
}

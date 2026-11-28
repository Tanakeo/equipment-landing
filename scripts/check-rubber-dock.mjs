import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

// Exercise the actual spring implementation at a deterministic 60 Hz, including
// mid-flight reversals, reduced motion, resize, and unmount cleanup. No browser
// or extra test dependencies are needed for these physics/lifecycle checks.
const moduleUrl = (source) => `data:text/javascript;base64,${Buffer.from(ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText).toString("base64")}`;
const springUrl = moduleUrl(await readFile(new URL("../src/motion/spring.ts", import.meta.url), "utf8"));
const dockSource = (await readFile(new URL("../src/components/rubberDockMotion.ts", import.meta.url), "utf8"))
  .replace('"../motion/spring"', JSON.stringify(springUrl));
const { createRubberDockMotion } = await import(moduleUrl(dockSource));

let time = 0;
let frameId = 0;
const frames = new Map();
const mediaListeners = new Set();
const observers = new Set();
const media = {
  matches: false,
  addEventListener: (_, callback) => mediaListeners.add(callback),
  removeEventListener: (_, callback) => mediaListeners.delete(callback),
};
globalThis.matchMedia = () => media;
globalThis.performance = { now: () => time };
globalThis.requestAnimationFrame = (callback) => { frames.set(++frameId, callback); return frameId; };
globalThis.cancelAnimationFrame = (id) => frames.delete(id);
globalThis.ResizeObserver = class {
  constructor(callback) { this.callback = callback; observers.add(this); }
  observe() {}
  disconnect() { observers.delete(this); }
};
const advance = (count) => {
  for (let index = 0; index < count; index++) {
    time += 1000 / 60;
    const callbacks = [...frames.values()];
    frames.clear();
    callbacks.forEach((callback) => callback(time));
  }
};
const links = Array.from({ length: 6 }, (_, index) => ({
  offsetTop: index * 60, offsetHeight: 56,
  querySelector: () => ({ style: {} }),
}));
const indicator = { style: {} };
const inverse = { style: {}, children: links.map(() => ({ firstElementChild: { style: {} } })) };
const track = { offsetHeight: 356 };
const dock = createRubberDockMotion(track, indicator, inverse, links, 0);
advance(1);
assert.equal(indicator.style.height, "56px");

dock.select(5);
advance(7);
assert.ok(parseFloat(indicator.style.height) > 56, "The two edges must stretch independently");
assert.ok(parseFloat(indicator.style.width) < 56, "Vertical stretch must narrow the pill");
assert.ok(inverse.style.clipPath.startsWith("inset("), "Inverse icons follow the pill mask");
const previousTransform = indicator.style.transform;
dock.select(0);
assert.equal(indicator.style.transform, previousTransform, "Retargeting must not reset presentation values");
advance(240);
assert.equal(indicator.style.transform, "translate3d(0px, 0px, 0)");
assert.equal(frames.size, 0, "The animation loop must sleep after settling");

dock.select(5);
advance(240);
assert.equal(indicator.style.transform, "translate3d(0px, 300px, 0)");
assert.equal(indicator.style.height, "56px");
assert.equal(inverse.style.clipPath, "inset(300px 0px 0px 0px round 28px)");

media.matches = true;
mediaListeners.forEach((callback) => callback());
dock.select(1);
advance(1);
assert.equal(indicator.style.transform, "translate3d(0px, 60px, 0)", "Reduced motion must switch in one frame");
assert.equal(indicator.style.height, "56px");
links.forEach((link, index) => { link.offsetTop = index * 52; link.offsetHeight = 48; });
track.offsetHeight = 308;
observers.forEach((observer) => observer.callback());
advance(1);
assert.equal(indicator.style.transform, "translate3d(0px, 52px, 0)");
assert.equal(indicator.style.height, "48px");

media.matches = false;
mediaListeners.forEach((callback) => callback());
dock.select(5);
assert.ok(frames.size > 0);
dock.dispose();
assert.equal(frames.size, 0);
assert.equal(mediaListeners.size, 0);
assert.equal(observers.size, 0);

// Run the real scrollspy effect against section geometry and browser events.
// This checks the interaction between native anchor scrolling and observation,
// including short sections and reopening the compact panel while scrolling.
const hookHarness = { effects: [], active: "" };
globalThis.__dockScrollSpyHarness = hookHarness;
const reactUrl = moduleUrl(`
  const harness = globalThis.__dockScrollSpyHarness;
  export const useState = value => { harness.active = value; return [value, next => { harness.active = next; }]; };
  export const useEffect = effect => { harness.effects.push(effect); };
  export const useRef = value => ({ current: value });
  export const useCallback = callback => callback;
`);
const hookSource = (await readFile(new URL("../src/hooks/useScrollSpy.ts", import.meta.url), "utf8"))
  .replace('"react"', JSON.stringify(reactUrl));
const { useScrollSpy } = await import(moduleUrl(hookSource));
const listeners = new Map();
const timers = new Map();
let timerId = 0;
let pageScroll = 0;
const sectionTops = { top: 0, equipment: 1000, process: 2000, grants: 2600, reviews: 3700, contacts: 5000 };
const sectionElements = Object.fromEntries(Object.entries(sectionTops).map(([id, top]) => [id, {
  getBoundingClientRect: () => ({ top: top - pageScroll }),
}]));
globalThis.document = {
  documentElement: { clientHeight: 900, scrollHeight: 6200 },
  getElementById: id => sectionElements[id],
  querySelector: () => ({ getBoundingClientRect: () => ({ height: 68 }) }),
};
globalThis.innerHeight = 900;
Object.defineProperty(globalThis, "scrollY", { get: () => pageScroll });
globalThis.location = { hash: "" };
globalThis.getComputedStyle = () => ({ scrollPaddingTop: "100px" });
globalThis.clearTimeout = id => timers.delete(id);
globalThis.window = {
  setTimeout(callback, delay) { timers.set(++timerId, { callback, delay }); return timerId; },
  addEventListener(name, callback) {
    if (!listeners.has(name)) listeners.set(name, new Set());
    listeners.get(name).add(callback);
  },
  removeEventListener(name, callback) { listeners.get(name)?.delete(callback); },
};
globalThis.IntersectionObserver = globalThis.ResizeObserver;
const dispatch = (name, event = {}) => listeners.get(name)?.forEach(callback => callback({ type: name, ...event }));
const scrollTo = value => { pageScroll = value; dispatch("scroll"); advance(1); };
const spy = useScrollSpy(Object.keys(sectionTops));
const disposeSpy = hookHarness.effects[0]();
advance(1);
assert.equal(hookHarness.active, "top");
scrollTo(1040);
assert.equal(hookHarness.active, "equipment");
scrollTo(2420);
assert.equal(hookHarness.active, "grants", "A short section must become active at the reading line");
scrollTo(5300);
assert.equal(hookHarness.active, "contacts", "The bottom of the page must activate the final section");
spy.select("contacts");
scrollTo(1200);
assert.equal(hookHarness.active, "contacts", "Intermediate sections must not override an anchor target");
dispatch("pointerdown", { target: { closest: () => ({}) } });
advance(1);
assert.equal(hookHarness.active, "contacts", "Opening the dock must not release the anchor guard");
dispatch("scrollend", { target: {} });
advance(1);
assert.equal(hookHarness.active, "contacts", "A nested panel scroll must not release the anchor guard");
dispatch("scrollend", { target: document });
[...timers.values()].find(timer => timer.delay === 160).callback();
advance(1);
assert.equal(hookHarness.active, "contacts", "A cancelled scroll or a slow frame must not finish before reaching the target");
dispatch("keydown", { defaultPrevented: true, key: "ArrowUp" });
advance(1);
assert.equal(hookHarness.active, "contacts", "Moving keyboard focus must not change the active section");
dispatch("wheel", { target: { closest: () => null } });
advance(1);
assert.equal(hookHarness.active, "equipment", "Manual scrolling must immediately regain control");
location.hash = "#grants";
dispatch("hashchange");
scrollTo(2500);
dispatch("scrollend", { target: document });
advance(1);
assert.equal(hookHarness.active, "grants");
scrollTo(0);
assert.equal(hookHarness.active, "top", "Scrolling back up must update the active section");
scrollTo(1040);
spy.select("equipment");
scrollTo(0);
assert.equal(hookHarness.active, "top", "Reaching the page start must release a stale anchor target");
spy.select("contacts");
scrollTo(0);
assert.equal(hookHarness.active, "contacts", "Starting an outbound anchor transition at the top must retain its target");
scrollTo(600);
scrollTo(0);
assert.equal(hookHarness.active, "top", "Returning to the top after moving must cancel the unfinished transition");
location.hash = "#equipment";
dispatch("hashchange");
advance(1);
assert.equal(hookHarness.active, "top", "A restored URL fragment must not override the actual page-start position");
scrollTo(1200);
spy.select("contacts");
dispatch("wheel", { target: { closest: () => ({ scrollHeight: 372, clientHeight: 372 }) } });
advance(1);
assert.equal(hookHarness.active, "equipment", "Wheel input over a non-scrollable desktop dock must release the anchor guard");
spy.select("contacts");
dispatch("wheel", { target: { closest: () => ({ scrollHeight: 372, clientHeight: 212 }) } });
advance(1);
assert.equal(hookHarness.active, "contacts", "Wheel input in a scrollable compact panel must retain the page anchor guard");
spy.select("contacts");
disposeSpy();
assert.equal(frames.size, 0);
assert.equal(timers.size, 0);
assert.equal(observers.size, 0);
assert.ok([...listeners.values()].every(callbacks => callbacks.size === 0));
console.log("Rubber Dock: physics, mask, reduced motion, resize, scrollspy, anchor guard, keyboard separation, and cleanup passed.");

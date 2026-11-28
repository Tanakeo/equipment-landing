import { clamp, createMotion } from "../motion/spring";

export function createRubberDockMotion(
  track: HTMLElement,
  indicator: HTMLElement,
  inverse: HTMLElement,
  links: HTMLAnchorElement[],
  initialIndex: number,
) {
  let active = initialIndex;
  const slots = () => links.map((link) => ({ top: link.offsetTop, size: link.offsetHeight }));
  let geometry = slots();
  const first = geometry[active];
  const motion = createMotion(() => {
    let top = upper.x;
    let bottom = lower.x;
    if (bottom < top) [top, bottom] = [bottom, top];
    const size = geometry[active].size;
    const height = Math.max(bottom - top, 24);
    // Rotate the geometry, not the component: vertical stretch narrows the pill.
    const width = size * clamp(1 / Math.sqrt(height / size), 0.66, 1.1);
    const left = (size - width) / 2;
    indicator.style.width = `${width}px`;
    indicator.style.height = `${height}px`;
    indicator.style.borderRadius = `${width / 2}px`;
    indicator.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    inverse.style.clipPath = `inset(${top}px ${size - left - width}px ${track.offsetHeight - top - height}px ${left}px round ${width / 2}px)`;
    pops.forEach((spring, index) => {
      const transform = `scale(${spring.x})`;
      const baseIcon = links[index].querySelector<SVGElement>("svg");
      const topIcon = inverse.children[index]?.firstElementChild as SVGElement | null;
      if (baseIcon) baseIcon.style.transform = transform;
      if (topIcon) topIcon.style.transform = transform;
    });
  });
  // Original Rubber Dock stiffness/damping, including the JS-only neutral tune.
  const upper = motion.spring(first.top, 600, 44);
  const lower = motion.spring(first.top + first.size, 600, 44);
  const pops = links.map(() => motion.spring(1, 520, 16));

  function select(index: number) {
    if (!geometry[index]) return;
    const { top, size } = geometry[index];
    const direction = Math.sign(top + size / 2 - (upper.x + lower.x) / 2);
    const lead = [640, 38];
    const trail = [150, 16];
    const [a, b] = direction > 0 ? [trail, lead] : direction < 0 ? [lead, trail] : [[600, 44], [600, 44]];
    [upper.k, upper.c] = a;
    [lower.k, lower.c] = b;
    motion.set(upper, top);
    motion.set(lower, top + size);
    if (active !== index) motion.kick(pops[index], pops[index].x, pops[index].v - 3.2);
    active = index;
  }
  const observer = new ResizeObserver(() => {
    geometry = slots();
    select(active);
  });
  observer.observe(track);
  links.forEach((link) => observer.observe(link));
  motion.wake();
  return {
    select,
    dispose() {
      observer.disconnect();
      motion.dispose();
    },
  };
}

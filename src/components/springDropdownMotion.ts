// Spring Dropdown by DesignBookmark:
// https://designbookmark.com/motion#db-spring-dropdown
// Пружины, задержки и формулы перенесены из dropdown.js без изменений.
// Не перенесены подъём всего блока (в шапке кнопка ушла бы за экран)
// и самостоятельная демонстрация в простое.
import { clamp, createMotion } from "../motion/spring";

export const ROW = 44;
const PAD = 6;

export function mountSpringDropdown(root: HTMLElement, selected: number) {
  const find = <T extends Element>(selector: string) =>
    root.querySelector<T>(selector)!;
  const trigger = find<HTMLElement>(".dropdown-trigger");
  const chevron = find<SVGElement>(".dropdown-chevron");
  const menu = find<HTMLElement>(".dropdown-menu");
  const highlight = find<HTMLElement>(".dropdown-highlight");
  const slots = [...root.querySelectorAll<HTMLElement>(".dropdown-slot")];
  const elements = [...root.querySelectorAll<HTMLElement>(".dropdown-option")];
  const count = elements.length;
  const menuHeight = PAD * 2 + ROW * count;
  let open = false,
    hovered = -1,
    front = 0;

  const motion = createMotion(() => {
    trigger.style.transform = `scale(${press.x.toFixed(4)})`;
    chevron.style.transform = `rotate(${(180 * turn.x).toFixed(2)}deg)`;
    const height = Math.max(0, drop.x),
      opacity = clamp(fade.x);
    menu.style.height = `${height.toFixed(2)}px`;
    menu.style.opacity = opacity.toFixed(3);
    menu.style.visibility = height < 1 ? "hidden" : "visible";
    menu.style.pointerEvents = open ? "auto" : "none";
    menu.style.transform = `scaleX(${(0.9 + 0.1 * clamp(drop.x / menuHeight, 0, 1.06)).toFixed(4)})`;
    options.forEach((option) => {
      option.element.style.opacity = clamp(option.enter.x).toFixed(3);
      option.element.style.transform = `translateY(${((option.enter.x - 1) * 14).toFixed(2)}px)`;
      option.tick.style.strokeDashoffset = (
        22 *
        (1 - clamp(option.check.x))
      ).toFixed(2);
    });
    highlight.style.opacity = (clamp(glow.x) * opacity).toFixed(3);
    const top = clamp(
      Math.min(head.x, tail.x - 16),
      PAD,
      menuHeight - PAD - 16,
    );
    const bottom = clamp(tail.x, top + 16, menuHeight - PAD);
    highlight.style.height = `${(bottom - top).toFixed(2)}px`;
    highlight.style.transform = `translateY(${top.toFixed(2)}px)`;
    const value = roll.x,
      incoming = slots[front],
      outgoing = slots[front ^ 1];
    incoming.style.opacity = clamp(value).toFixed(3);
    incoming.style.transform = `translateY(${((1 - value) * 20).toFixed(2)}px)`;
    outgoing.style.opacity = clamp(1 - value).toFixed(3);
    outgoing.style.transform = `translateY(${(-value * 20).toFixed(2)}px)`;
  });

  const drop = motion.spring(0, 300, 23);
  const turn = motion.spring(0, 300, 18);
  const fade = motion.spring(0, 400, 34);
  const press = motion.spring(1, 500, 18);
  const roll = motion.spring(1, 340, 26);
  // Верхний и нижний края подсветки.
  const head = motion.spring(PAD, 620, 36);
  const tail = motion.spring(PAD + ROW, 620, 36);
  const glow = motion.spring(0, 400, 32);
  const options = elements.map((element, index) => ({
    element,
    tick: element.querySelector<SVGPathElement>(".dropdown-tick path")!,
    enter: motion.spring(0, 300, 24),
    check: motion.spring(index === selected ? 1 : 0, 260, 26),
  }));
  motion.wake();

  return {
    hover(index: number, snap = false) {
      if (index === hovered || index < 0 || index >= count) return;
      const top = PAD + index * ROW;
      if (snap || hovered < 0) {
        head.x = head.t = top;
        tail.x = tail.t = top + ROW;
        head.v = tail.v = 0;
      } else {
        // Передний край жёсткий, задний мягкий: подсветка растягивается.
        const down = index > hovered;
        const lead = down ? tail : head,
          trail = down ? head : tail;
        lead.k = 620;
        lead.c = 36;
        trail.k = 200;
        trail.c = 20;
        head.t = top;
        tail.t = top + ROW;
      }
      hovered = index;
      motion.set(glow, 1);
    },
    setOpen(next: boolean) {
      if (open === next) return;
      open = next;
      motion.set(drop, next ? menuHeight : 0);
      motion.set(turn, next ? 1 : 0);
      motion.set(fade, next ? 1 : 0);
      motion.clearTimers();
      options.forEach((option, index) => {
        const delay = next ? 0.05 + index * 0.045 : (count - 1 - index) * 0.02;
        const apply = () => motion.set(option.enter, next ? 1 : 0);
        if (motion.reduced) apply();
        else motion.after(delay, apply);
      });
      if (!next) {
        hovered = -1;
        motion.set(glow, 0);
      }
    },
    check(index: number) {
      options.forEach((option, i) =>
        motion.set(option.check, i === index ? 1 : 0),
      );
    },
    press(from: number) {
      motion.kick(press, from);
    },
    // Новое значение выкатывается в кнопку из указанного слота.
    roll(slot: number) {
      if (slot === front) return;
      front = slot;
      motion.kick(roll, 0);
    },
    dispose() {
      motion.dispose();
    },
  };
}

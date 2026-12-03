// Smooth scrolling (Lenis) synced with GSAP ScrollTrigger, plus the page-wide
// reveal and parallax animations. Everything is skipped with reduced motion:
// the page then keeps native scrolling and static content.
import Lenis from "lenis";
import Snap from "lenis/snap";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

export const getLenis = () => lenis;
export const prefersReducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

// Scroll to a page offset, smoothly when Lenis is running.
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.1 });
  else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "instant" : "smooth" });
}

const REVEAL = [
  ".biz-heading",
  ".process-tabs-heading",
  ".equipment-heading",
  ".expertise-grid > li",
  ".funding-grid > li",
  ".funding-footer",
  ".project-card",
  ".trust-numbers > li",
  ".trust-blocks > li",
  ".leads-grid > li",
  ".about-photo",
  ".about-copy",
  ".review-card",
  ".contacts-copy",
  ".inquiry-form",
].join(",");

export function startScrollMotion() {
  if (prefersReducedMotion()) return () => {};

  lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, anchors: { offset: -88 } });
  lenis.on("scroll", ScrollTrigger.update);
  // Development builds expose the instance for automated checks.
  if (import.meta.env.DEV) (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  // When scrolling stops close to the seam between two sections, glide so the
  // seam leaves the screen: either the next section starts at the top or the
  // current one ends at the bottom. Further inside a long section (pinned hero
  // or stages) scrolling stays free.
  // Gentle: waits until scrolling has fully stopped, reacts only when a seam
  // is right at the screen edge, and glides there with a soft ease-out.
  const snap = new Snap(lenis, {
    type: "proximity",
    distanceThreshold: "12%",
    debounce: 450,
    duration: 1.1,
    easing: (t) => 1 - Math.pow(1 - t, 4),
  });
  const sections = [...document.querySelectorAll<HTMLElement>("main > section")];
  const removeSnaps = sections.map((section) => snap.addElement(section, { align: ["start", "end"] }));
  // Phones and tablets keep free scrolling: sections there are not one screen
  // tall and a snap would fight touch momentum.
  const snapMedia = matchMedia("(min-width: 901px) and (min-height: 700px)");
  const syncSnap = () => (snapMedia.matches ? snap.start() : snap.stop());
  syncSnap();
  snapMedia.addEventListener("change", syncSnap);

  const context = gsap.context(() => {
    // Content rises into place once, in small staggered groups.
    gsap.set(REVEAL, { autoAlpha: 0, y: 44 });
    ScrollTrigger.batch(REVEAL, {
      start: "top 88%",
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.08,
          overwrite: true,
        }),
    });

    // Photos drift slower than the page, which gives them depth.
    gsap.utils.toArray<HTMLElement>(".about-photo img, .equipment-preview-image img").forEach((img) => {
      gsap.fromTo(
        img,
        { yPercent: -6, scale: 1.12 },
        {
          yPercent: 6,
          scale: 1.12,
          ease: "none",
          scrollTrigger: { trigger: img.parentElement!, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    });
  });

  const removeEffects = startEffects();

  // Fonts and lazy images change the layout after the first measurement.
  const refresh = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refresh);
  window.addEventListener("load", refresh);

  return () => {
    window.removeEventListener("load", refresh);
    context.revert();
    removeEffects();
    snapMedia.removeEventListener("change", syncSnap);
    removeSnaps.forEach((remove) => remove());
    snap.destroy();
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

// Decorative motion layered on top of the reveals. Nothing here changes the
// React-owned DOM structure: only transforms, clip-paths and one extra bar.
function startEffects() {
  const cleanups: (() => void)[] = [];
  const context = gsap.context(() => {
    // 1. Section headings rise out of a mask.
    gsap.utils.toArray<HTMLElement>("main > section:not(.hero) h2").forEach((heading) => {
      gsap.fromTo(
        heading,
        { clipPath: "inset(0 0 100% 0)", yPercent: 40 },
        {
          clipPath: "inset(0 0 -20% 0)",
          yPercent: 0,
          duration: 1.1,
          ease: "power4.out",
          scrollTrigger: { trigger: heading, start: "top 90%", once: true },
        },
      );
    });

    // 2. Photos open like a curtain while the camera pulls back.
    gsap.utils.toArray<HTMLElement>(".project-photo, .equipment-preview-image").forEach((frame) => {
      gsap.fromTo(
        frame,
        { clipPath: "inset(18% 12% 18% 12% round 24px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          duration: 1.3,
          ease: "expo.out",
          scrollTrigger: { trigger: frame, start: "top 88%", once: true },
          onComplete: () => gsap.set(frame, { clearProps: "clipPath" }),
        },
      );
    });

    // 3. Card icons pop in with a small spring.
    gsap.utils.toArray<HTMLElement>(".funding-grid svg, .expertise-grid svg").forEach((icon) => {
      gsap.fromTo(
        icon,
        { scale: 0.3, rotate: -25, autoAlpha: 0 },
        {
          scale: 1,
          rotate: 0,
          autoAlpha: 1,
          duration: 0.9,
          delay: 0.25,
          ease: "back.out(2.4)",
          scrollTrigger: { trigger: icon, start: "top 90%", once: true },
        },
      );
    });
  });
  cleanups.push(() => context.revert());

  // 4. Thin progress bar along the top edge.
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);
  const progress = ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => bar.style.setProperty("--progress", String(self.progress)),
  });
  cleanups.push(() => {
    progress.kill();
    bar.remove();
  });

  // Pointer effects only for a mouse.
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    // 5. Primary buttons lean towards the cursor.
    const magnetic = (event: PointerEvent) => {
      const button = (event.target as Element).closest<HTMLElement>(".button.primary");
      if (!button) return;
      const box = button.getBoundingClientRect();
      gsap.to(button, {
        x: (event.clientX - box.left - box.width / 2) * 0.18,
        y: (event.clientY - box.top - box.height / 2) * 0.3,
        duration: 0.4,
        ease: "power3.out",
      });
    };
    const release = (event: PointerEvent) => {
      const button = (event.target as Element).closest<HTMLElement>(".button.primary");
      if (button && !button.contains(event.relatedTarget as Node))
        gsap.to(button, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" });
    };

    // 6. Cards tilt in 3D under the cursor.
    const CARDS = ".funding-grid > li, .expertise-grid > li, .project-card";
    const tilt = (event: PointerEvent) => {
      const card = (event.target as Element).closest<HTMLElement>(CARDS);
      if (!card) return;
      const box = card.getBoundingClientRect();
      const px = (event.clientX - box.left) / box.width - 0.5;
      const py = (event.clientY - box.top) / box.height - 0.5;
      gsap.to(card, {
        rotateY: px * 7,
        rotateX: -py * 7,
        transformPerspective: 900,
        duration: 0.5,
        ease: "power2.out",
      });
      card.style.setProperty("--glare-x", `${(px + 0.5) * 100}%`);
      card.style.setProperty("--glare-y", `${(py + 0.5) * 100}%`);
    };
    const untilt = (event: PointerEvent) => {
      const card = (event.target as Element).closest<HTMLElement>(CARDS);
      if (card && !card.contains(event.relatedTarget as Node))
        gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.7, ease: "power3.out" });
    };

    document.addEventListener("pointermove", magnetic);
    document.addEventListener("pointerout", release);
    document.addEventListener("pointermove", tilt);
    document.addEventListener("pointerout", untilt);
    cleanups.push(() => {
      document.removeEventListener("pointermove", magnetic);
      document.removeEventListener("pointerout", release);
      document.removeEventListener("pointermove", tilt);
      document.removeEventListener("pointerout", untilt);
    });
  }

  return () => cleanups.forEach((cleanup) => cleanup());
}

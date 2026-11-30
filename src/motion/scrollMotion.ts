// Smooth scrolling (Lenis) synced with GSAP ScrollTrigger, plus the page-wide
// reveal and parallax animations. Everything is skipped with reduced motion:
// the page then keeps native scrolling and static content.
import Lenis from "lenis";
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

  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, anchors: { offset: -88 } });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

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

  // Fonts and lazy images change the layout after the first measurement.
  const refresh = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refresh);
  window.addEventListener("load", refresh);

  return () => {
    window.removeEventListener("load", refresh);
    context.revert();
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

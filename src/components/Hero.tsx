import { useEffect, useRef } from "react";
import { ArrowUpRight, Globe2, Landmark, Rocket, Handshake } from "lucide-react";
import { gsap } from "gsap";
import { useSite } from "../i18n";
import { heroFrames } from "../i18n/shared";
import { useReducedMotion } from "../motion/useReducedMotion";
import { useMediaQuery } from "../hooks/useMediaQuery";
import type { Topic } from "../services/inquiries";

const benefitIcons = [Rocket, Globe2, Landmark, Handshake];
const framePath = (dir: string, index: number) => `${dir}${String(index).padStart(3, "0")}.webp`;

// Draws the video frame that matches the scroll position. Frames load in
// passes (every 8th, then every 4th...) so scrubbing works before all arrive.
function useFrameScrub(
  section: React.RefObject<HTMLElement | null>,
  canvas: React.RefObject<HTMLCanvasElement | null>,
  dir: string | null,
) {
  useEffect(() => {
    if (!dir || !heroFrames) return;
    const count = heroFrames.count;
    const el = canvas.current!;
    const context = el.getContext("2d")!;
    const frames: (HTMLImageElement | null)[] = Array(count).fill(null);
    // `position` eases toward `target` (both in frames, fractional), and the
    // two neighbouring frames are cross-faded: motion stays smooth between
    // frames and after a fast flick of the wheel.
    let target = 0;
    let position = 0;
    let shown = "";
    let raf = 0;

    const nearest = (index: number) => {
      for (let step = 0; step < count; step++) {
        if (frames[index - step]) return index - step;
        if (frames[index + step]) return index + step;
      }
      return -1;
    };
    const paint = (image: HTMLImageElement, alpha: number) => {
      // object-fit: cover onto the canvas.
      const scale = Math.max(el.width / image.naturalWidth, el.height / image.naturalHeight);
      const w = image.naturalWidth * scale;
      const h = image.naturalHeight * scale;
      context.globalAlpha = alpha;
      context.drawImage(image, (el.width - w) * 0.62, (el.height - h) / 2, w, h);
    };
    const draw = () => {
      raf = 0;
      position += (target - position) * 0.18;
      if (Math.abs(target - position) < 0.01) position = target;
      const base = Math.floor(position);
      const mix = position - base;
      const a = frames[base] ? base : nearest(base);
      const b = mix > 0.02 && frames[base + 1] && a === base ? base + 1 : -1;
      const key = `${a}|${b}|${b < 0 ? 0 : mix.toFixed(2)}`;
      if (a >= 0 && key !== shown) {
        shown = key;
        paint(frames[a]!, 1);
        if (b >= 0) paint(frames[b]!, mix);
        context.globalAlpha = 1;
      }
      if (position !== target) schedule();
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const resize = () => {
      // The frames are 1280 wide; a denser canvas only enlarges blur.
      const ratio = Math.min(devicePixelRatio, 1.5);
      el.width = Math.round(el.clientWidth * ratio);
      el.height = Math.round(el.clientHeight * ratio);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      shown = "";
      schedule();
    };

    let cancelled = false;
    const order: number[] = [];
    for (const stride of [16, 8, 4, 2, 1])
      for (let i = 0; i < count; i += stride) if (!order.includes(i)) order.push(i);
    if (!order.includes(count - 1)) order.splice(1, 0, count - 1);
    (async () => {
      for (let start = 0; start < order.length && !cancelled; start += 6) {
        await Promise.all(
          order.slice(start, start + 6).map(
            (index) =>
              new Promise<void>((resolve) => {
                const image = new Image();
                image.decoding = "async";
                image.onload = () => {
                  frames[index] = image;
                  if (Math.abs(index - target) <= 2 || !shown) {
                    shown = "";
                    schedule();
                  }
                  resolve();
                };
                image.onerror = () => resolve();
                image.src = framePath(dir, index);
              }),
          ),
        );
      }
    })();

    const onScroll = () => {
      const box = section.current!.getBoundingClientRect();
      const range = box.height - innerHeight;
      const progress = Math.min(1, Math.max(0, -box.top / range));
      target = progress * (count - 1);
      schedule();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      removeEventListener("scroll", onScroll);
    };
  }, [dir, section, canvas]);
}

export default function Hero({
  contactHref,
  onPick,
}: {
  contactHref: string;
  onPick: (topic: Topic) => void;
}) {
  const site = useSite();
  const reduced = useReducedMotion();
  // Phones and tablets get a short static hero: scrubbing a long section
  // with a finger only delays the content.
  const compact = useMediaQuery("(max-width: 900px)");
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scrub = !!heroFrames && !reduced && !compact;
  const dir = scrub ? heroFrames!.desktop : null;
  useFrameScrub(section, canvas, dir);

  // Copy hands over to the second message while the camera moves in.
  useEffect(() => {
    if (!scrub) return;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: section.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      timeline
        .to(".hero-copy", { autoAlpha: 0, y: -70, duration: 0.3 }, 0.14)
        .to(".hero-scrim", { opacity: 0.35, duration: 0.3 }, 0.14)
        .fromTo(".hero-outro", { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 0.5)
        .to(".hero-shade", { opacity: 1, duration: 0.3 }, 0.46)
        .to({}, { duration: 0.2 });
    }, section);
    return () => context.revert();
  }, [scrub]);

  const { title, accent } = site.hero;
  const lead = title.slice(0, title.length - accent.length);
  const benefits = (
    <ul className="hero-benefits">
      {site.hero.benefits.map((benefit, index) => {
        const Icon = benefitIcons[index];
        return (
          <li key={benefit.title}>
            <Icon size={22} strokeWidth={1.6} aria-hidden="true" />
            <div>
              <strong>{benefit.title}</strong>
              <span>{benefit.text}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );

  return (
    <section ref={section} id="top" className={`hero${scrub ? " is-scrub" : ""}`}>
      <div className="hero-sticky">
        <div className="hero-media">
          <img
            src={dir ? framePath(dir, 0) : site.hero.image}
            alt={site.hero.imageAlt}
            fetchPriority="high"
          />
          {scrub && <canvas ref={canvas} aria-hidden="true" />}
          <div className="hero-scrim" aria-hidden="true" />
          {scrub && <div className="hero-shade" aria-hidden="true" />}
        </div>
        <div className="hero-inner container">
          <div className="hero-copy">
            <p className="eyebrow">{site.hero.eyebrow}</p>
            <h1>
              {lead}
              <em>{accent}</em>
            </h1>
            <p className="hero-subtitle">{site.hero.subtitle}</p>
            <div className="hero-actions">
              <a className="button primary" href={contactHref} onClick={() => onPick("consultation")}>
                {site.ui.getConsultation}
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <a className="button ghost" href={contactHref} onClick={() => onPick("equipment")}>
                {site.ui.chooseEquipment}
              </a>
            </div>
          </div>
          {scrub ? (
            <div className="hero-outro">
              <p className="hero-outro-title">{site.tagline}</p>
              {benefits}
            </div>
          ) : (
            benefits
          )}
        </div>
        <p className="hero-credit">{site.hero.stageLabel}</p>
      </div>
    </section>
  );
}

"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useMotion } from "@/lib/motion";

const all = (q: string) => gsap.utils.toArray<HTMLElement>(q);

/** Every scroll movement on the page, in one place. It works at any window size, and nothing runs on its own clock: stop scrolling and it all stands still. */
export function SmoothScroll() {
  const motion = useMotion();
  useEffect(() => {
    if (!motion) return;
    const root = document.documentElement;
    gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
    root.classList.add("motion");
    const lenis = new Lenis({ lerp: 0.1, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    const wide = window.matchMedia("(min-width: 768px)").matches, k = wide ? 1 : 0.35;

    const ctx = gsap.context(() => {
      const through = (el: Element) => ({ trigger: el, start: "top bottom", end: "bottom top", scrub: true });
      // Hero: the frame opens to the whole screen, the house comes towards you, the word rises out of the sky behind it
      const hero = document.querySelector("[data-hero]");
      if (hero) gsap.timeline({ defaults: { ease: "none", duration: 10 }, scrollTrigger: { trigger: hero, start: "top top", end: "bottom bottom", scrub: true } })
        .to("[data-hero-frame]", { "--x": "0px", "--top": "0px", "--bot": "0px", "--r": "0px", duration: 4.5, ease: "power1.inOut" }, 0)
        .fromTo("[data-hero-house]", { scale: 1, transformOrigin: wide ? "46% 46%" : "50% 38%" }, { scale: wide ? 2.1 : 1.9 }, 0)
        .fromTo("[data-hero-sky]", { scale: 1.02 }, { scale: 1.25 }, 0)
        .fromTo("[data-hero-word]", { yPercent: 0, scale: 1 }, { yPercent: wide ? -26 : -40, scale: 1.18, duration: 6 }, 0)
        .to("[data-hero-text]", { y: wide ? -340 : -260, duration: 6, ease: "power1.in" }, 0).to("[data-hero-text]", { opacity: 0, duration: 2 }, 3).to("[data-hero-shade]", { opacity: 0, duration: 5 }, 1.5).to("[data-hero-card]", { y: -120, duration: 5, ease: "power1.in" }, 0);
      // Photographs travel inside their frames
      all("[data-par]").forEach((el) => { const n = Number(el.dataset.par); gsap.fromTo(el, { yPercent: -n, scale: 1.12 }, { yPercent: n, scale: 1, ease: "none", scrollTrigger: through(el.parentElement!) }); });
      // Blocks travel at their own speed
      all("[data-speed]").forEach((el) => { const n = Number(el.dataset.speed) * k; gsap.fromTo(el, { y: n }, { y: -n * 0.55, ease: "none", scrollTrigger: { ...through(el.parentElement!) } }); });
      all("[data-rise]").forEach((el) => gsap.fromTo(el, { clipPath: "inset(16% 9% 0% round 40px)" }, { clipPath: `inset(0% 0% 0% round ${wide ? 32 : 24}px)`, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 42%", scrub: true } }));
      all("[data-fill]").forEach((el) => gsap.fromTo(el, { "--t": 0 }, { "--t": 1, ease: "none", scrollTrigger: { trigger: el, start: "top 88%", end: "bottom 46%", scrub: true } }));
      all("[data-panel]").forEach((el) => gsap.fromTo(el, { scale: 0.78, y: 120 }, { scale: 1, y: 0, ease: "none", scrollTrigger: { trigger: el.closest("section")!, start: "top bottom", end: "top top", scrub: true } }));
      // Numbers count as they arrive
      all("[data-count]").forEach((el) => { const to = Number(el.dataset.count), v = { n: 0 }; gsap.to(v, { n: to, ease: "power1.out", onUpdate: () => { el.textContent = String(Math.round(v.n)); }, scrollTrigger: { trigger: el, start: "top 100%", end: "top 82%", scrub: true } }); });
      // Closing picture: a small window opens to the whole screen
      const open = document.querySelector("[data-open]");
      if (open) {
        gsap.fromTo("[data-open-frame]", { clipPath: `inset(${wide ? "14% 24% 14%" : "12% 12% 12%"} round 36px)` }, { clipPath: "inset(0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: open, start: "top 70%", end: "35% top", scrub: true } });
        gsap.fromTo("[data-open-photo]", { scale: 1.55 }, { scale: 1.02, ease: "none", scrollTrigger: { trigger: open, start: "top bottom", end: "bottom bottom", scrub: true } });
        gsap.fromTo("[data-open-card]", { y: 260, opacity: 0 }, { y: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: open, start: "8% top", end: "42% top", scrub: true } });
      }
      gsap.fromTo("[data-foot]", { yPercent: 70 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: "footer", start: "top bottom", end: "bottom bottom", scrub: true } });
    });
    // The page changes length when an answer opens
    let wait = 0, tall = document.body.offsetHeight; const watch = new ResizeObserver(() => { const h = document.body.offsetHeight; if (Math.abs(h - tall) < 2) return; tall = h; clearTimeout(wait); wait = window.setTimeout(() => ScrollTrigger.refresh(), 180); }); watch.observe(document.body);
    ScrollTrigger.refresh();
    if (location.hash.length > 1) lenis.scrollTo(location.hash, { immediate: true });
    return () => { clearTimeout(wait); watch.disconnect(); ctx.revert(); gsap.ticker.remove(tick); lenis.destroy(); root.classList.remove("motion"); };
  }, [motion]);
  return null;
}

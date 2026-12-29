import { useCallback, useEffect, useState, type RefObject } from "react";
import { detectTier, type Tier } from "./device";
/** When to load a 3D scene, when to draw it, and what to do if the device cannot */
export function useScene(root: RefObject<HTMLElement | null>) {
  const [tier, setTier] = useState<Tier | null>(null), [active, setActive] = useState(false), [ready, setReady] = useState(false), [lost, setLost] = useState(false);
  useEffect(() => {
    const el = root.current; if (!el) return;
    const seen = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    const ahead = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setTier(detectTier()); ahead.disconnect(); } }, { rootMargin: "150% 0px" });
    seen.observe(el);
    // Opening the page stays light: the 3D is only fetched once the visitor starts to move
    const signs = ["scroll", "pointerdown", "touchstart", "keydown", "wheel"] as const;
    const stop = () => signs.forEach((n) => window.removeEventListener(n, begin)), begin = () => { stop(); ahead.observe(el); };
    if (scrollY > 0) begin(); else signs.forEach((n) => window.addEventListener(n, begin, { passive: true }));
    return () => { stop(); seen.disconnect(); ahead.disconnect(); };
  }, [root]);
  const onReady = useCallback(() => setReady(true), []), onFail = useCallback(() => { setReady(false); setLost(true); }, []);
  const still = lost || tier === "still";
  return { tier, active, ready, live: !!tier && !still, still, onReady, onFail };
}

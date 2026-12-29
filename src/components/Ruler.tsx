"use client";
import { useEffect, useRef, useState } from "react";
import { setMotion, useMotion } from "@/lib/motion";
import { Quote } from "./Quote";
const N = 26;
/** A row of ticks at the foot of the screen that fills as you travel down the page. At the end it becomes the quote button.
 *  If the device asks for less movement, the same place offers to turn the animations on. */
export function Ruler() {
  const bar = useRef<HTMLDivElement>(null), motion = useMotion(), [end, setEnd] = useState(false), [asked, setAsked] = useState(false);
  useEffect(() => {
    let last = -1; const ticks = bar.current?.children;
    const on = () => { const max = document.documentElement.scrollHeight - innerHeight, k = Math.round((scrollY / Math.max(1, max)) * N); if (k === last) return; last = k; if (ticks) for (let i = 0; i < ticks.length; i++) (ticks[i] as HTMLElement).style.opacity = i <= k ? "1" : "0.28"; const q = document.getElementById("quote")?.getBoundingClientRect().top ?? 1e9, f = document.getElementById("faq")?.getBoundingClientRect().top ?? 1e9; setEnd(f < innerHeight * 0.6 && q > innerHeight * 0.7); };
    on(); window.addEventListener("scroll", on, { passive: true }); return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <>
      <div aria-hidden={!end} className="pointer-events-none fixed inset-x-0 bottom-4 z-20 hidden justify-center md:flex [@media(max-height:620px)]:!hidden">
        <div ref={bar} className={`ruler transition-[opacity,transform] duration-500 ${end ? "scale-90 opacity-0" : ""}`}>{Array.from({ length: N }, (_, i) => <span key={i} />)}</div>
        <div inert={!end} className={`pointer-events-auto absolute bottom-0 transition-[opacity,transform] duration-500 ${end ? "" : "pointer-events-none translate-y-6 opacity-0"}`}><Quote tone="ink" /></div>
      </div>
      {motion === false && !asked ? <div role="region" aria-label="Scroll animations" className="card fixed inset-x-3 bottom-3 z-30 mx-auto flex w-fit items-center gap-2 rounded-[20px] p-2 pl-4 text-[15px] leading-snug"><p>Your device has animations turned off.</p><button type="button" onClick={() => { setMotion(true); setAsked(true); }} className="min-h-11 shrink-0 rounded-full bg-ink px-4 font-semibold text-white">Turn them on here</button><button type="button" aria-label="Close" onClick={() => setAsked(true)} className="grid size-11 shrink-0 place-items-center"><svg viewBox="0 0 20 20" aria-hidden className="size-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 4l12 12M16 4 4 16" /></svg></button></div> : null}
    </>
  );
}

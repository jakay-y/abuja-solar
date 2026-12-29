"use client";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { quoteLink, site } from "@/lib/site";
import { NAV } from "./Footer";
/** A small white bar. It steps aside while you scroll down and returns the moment you scroll up */
export function Header() {
  const [open, setOpen] = useState(false), [away, setAway] = useState(false), menu = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let last = scrollY;
    const on = () => { const y = scrollY; if (Math.abs(y - last) < 6) return; setAway(y > last && y > innerHeight * 0.4); if (y > last) setOpen(false); last = y; };
    window.addEventListener("scroll", on, { passive: true }); return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header onFocus={() => setAway(false)} onBlur={(e) => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }} onKeyDown={(e) => { if (e.key === "Escape" && open) { setOpen(false); menu.current?.focus(); } }} className={`fixed inset-x-3 top-3 z-30 mx-auto max-w-[1500px] rounded-[18px] bg-white p-1.5 pl-4 text-ink shadow-[0_6px_24px_-12px_rgb(13_18_32/0.35)] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] md:inset-x-[clamp(20px,2.6vw,48px)] md:pl-6 ${away && !open ? "-translate-y-[calc(100%+24px)]" : ""}`}>
      <div className="flex items-center justify-between gap-2 md:gap-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <a href="#top" className="grid min-h-11 place-items-center rounded"><img src={asset("/logo.webp")} alt={`${site.name}, back to top`} width={175} height={40} className="h-8 w-auto md:h-9" /></a>
        <nav aria-label="Main" className="ml-auto hidden md:block"><ul className="flex">{NAV.map(([n, h]) => <li key={h}><a href={h} className="grid min-h-11 place-items-center rounded-full px-4 text-[15px] font-medium transition-colors hover:bg-panel">{n}</a></li>)}</ul></nav>
        <a href={quoteLink} className="btn ml-auto min-h-11 bg-sun !px-4 text-ink md:ml-0 md:!px-5">Get a quote</a>
        <button ref={menu} type="button" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-[12px] bg-panel md:hidden"><svg viewBox="0 0 20 20" aria-hidden className={`size-5 transition-transform duration-300 ${open ? "rotate-45" : ""}`} stroke="currentColor" strokeWidth="1.600" strokeLinecap="round"><path d="M10 3v14M3 10h14" /></svg></button>
      </div>
      <nav id="menu" aria-label="Menu" hidden={!open} data-lenis-prevent className="max-h-[calc(100svh-90px)] overflow-y-auto pb-2 pr-2 pt-4 md:hidden"><ul>{[...NAV, ["Plan my system", "#plan"]].map(([n, h]) => <li key={h}><a href={h} onClick={() => setOpen(false)} className="flex min-h-13 items-center text-[30px] font-medium tracking-[-0.03em]">{n}</a></li>)}</ul><a href={quoteLink} className="btn mt-4 bg-sun text-ink">Get a free quote</a></nav>
    </header>
  );
}

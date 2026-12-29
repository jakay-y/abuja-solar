"use client";
import { useState } from "react";
import { SERVICES, waLink } from "@/lib/site";
import { Fill } from "./Fill";
import { Photo } from "./Photo";
type S = (typeof SERVICES)[number];
const SIZE: Record<string, [number, number]> = { home: [1280, 1113], backup: [825, 1086], rooftop: [810, 900], commercial: [1000, 1250], ev: [768, 960], care: [1200, 960] };
const by = (id: string) => SERVICES.find((s) => s.id === id)!;

function Card({ s, wide = false, tall = "" }: { s: S; wide?: boolean; tall?: string }) {
  const [open, setOpen] = useState(false), [w, h] = SIZE[s.id];
  return (
    <article data-rise className={`relative flex flex-col justify-end overflow-clip rounded-[24px] bg-panel md:rounded-[32px] ${wide ? "min-h-[max(78svh,480px)] max-md:min-h-[520px] md:items-end" : `min-h-[480px] ${tall}`}`}>
      <div data-par="11" className="absolute inset-x-0 -inset-y-[15%]"><Photo name={s.id} w={w} h={h} alt={s.alt} sizes={wide ? "(max-width: 767px) 130vw, 95vw" : "(max-width: 767px) 110vw, 50vw"} className={`size-full object-cover ${s.id === "home" ? "object-[50%_30%]" : ""}`} /></div>
      <div className={`glass relative m-2.5 rounded-[18px] p-5 text-white md:m-5 md:rounded-[22px] md:p-6 ${wide ? "md:w-[min(46%,480px)]" : ""}`}>
        <h3 className="text-[26px] font-medium leading-[1.1] tracking-[-0.035em] md:text-[34px]">{s.title}</h3><p className="mt-2 text-[16px] leading-snug md:text-[17.5px]">{s.line}</p>
        <div id={`more-${s.id}`} inert={!open} className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"}`}><div className="overflow-hidden"><p className="pt-4 text-[16px] leading-snug">{s.more}</p>{s.offers.length > 1 ? <ul className="mt-3 text-[15.5px] font-medium">{s.offers.map((o) => <li key={o} className="border-t border-white/25 py-2.5">{o}</li>)}</ul> : null}
          <a href={waLink(`Hello Abuja Solar, I would like a free quote. I am interested in: ${s.title}.`)} className="mt-1 inline-flex min-h-11 items-center text-[16px] font-semibold underline decoration-sun decoration-2 underline-offset-5">Ask about this on WhatsApp</a></div></div>
        <button type="button" aria-expanded={open} aria-controls={`more-${s.id}`} onClick={() => setOpen(!open)} className="-mb-2 mt-3 flex min-h-11 items-center gap-2 text-[16px] font-medium md:mt-6">{open ? "Show less" : "Read more"}<span className="sr-only"> about {s.title}</span><svg viewBox="0 0 20 20" aria-hidden className={`size-4 transition-transform duration-300 ${open ? "rotate-45" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M10 4v12M4 10h12" /></svg></button>
      </div>
    </article>
  );
}
export function Services() {
  return (
    <section id="services" className="wrap overflow-x-clip py-28 md:py-44">
      <h2 className="max-w-[15ch] text-[clamp(40px,6vw,100px)] font-medium leading-[1.02] tracking-[-0.05em]"><Fill text="Everything your power needs, from one team in Abuja." /></h2>
      <div className="mt-12 grid gap-3 md:mt-20 md:gap-5">
        <Card s={by("home")} wide />
        <div className="grid items-start gap-3 md:grid-cols-2 md:gap-5">
          <div data-speed="30" className="grid gap-3 md:gap-5"><Card s={by("backup")} tall="md:min-h-[640px]" /><Card s={by("ev")} tall="md:min-h-[760px]" /></div>
          <div data-speed="150" className="grid gap-3 md:gap-5 md:pt-32"><Card s={by("commercial")} tall="md:min-h-[760px]" /><Card s={by("rooftop")} tall="md:min-h-[640px]" /></div>
        </div>
        <Card s={by("care")} wide />
      </div>
      <p className="mt-5 text-[14.5px] text-mute">Photos show the kind of work we do. They are not presented as specific customer projects.</p>
    </section>
  );
}

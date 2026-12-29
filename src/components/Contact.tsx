"use client";
import { useRef, useState } from "react";
import { chosen, planText, usePlan } from "@/lib/plan";
import { AREAS, SERVICES, site, waLink } from "@/lib/site";
import { Photo } from "./Photo";
import { Quote } from "./Quote";

export function Contact() {
  const plan = usePlan(), send = useRef<HTMLDivElement>(null);
  const [name, setName] = useState(""), [area, setArea] = useState(""), [need, setNeed] = useState("Home solar"), [note, setNote] = useState("");
  const list = chosen(plan).length > 0;
  const text = [`Hello Abuja Solar${name.trim() ? `, my name is ${name.trim()}` : ""}. I would like a free quote for: ${need}.`, area ? `Area: ${area}.` : "", list ? planText(plan) : "", note.trim()].filter(Boolean).join("\n\n");
  const field = "mt-1 block min-h-12 w-full rounded-none border-0 border-b border-ink/55 bg-transparent py-2 text-[17px] font-medium";
  return (
    <section id="quote" className="relative grid gap-3 px-3 md:grid-cols-2 md:gap-5 md:px-[clamp(20px,2.6vw,48px)]">
      <div className="rounded-[24px] bg-panel px-4 pb-10 pt-12 md:rounded-[32px] md:px-[clamp(24px,3.4vw,60px)] md:pb-16 md:pt-16">
        <h2 id="quote-title" className="text-[clamp(44px,6vw,104px)] font-medium leading-[0.98] tracking-[-0.055em]">Get your free quote</h2>
        <form onSubmit={(e) => { e.preventDefault(); send.current?.querySelector("a")?.click(); }} className="mt-10 grid gap-7 md:mt-14" aria-labelledby="quote-title">
          <fieldset><legend className="text-[15px] font-semibold">Where is the house?</legend><p className="mt-2 text-[15.5px] text-ink/80">These are the areas we serve.</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">{AREAS.map((a) => <li key={a}><button type="button" aria-pressed={area === a} onClick={() => setArea(area === a ? "" : a)} className={`min-h-11 rounded-full border px-3.5 text-[15px] font-semibold transition-colors duration-200 ${area === a ? "border-ink bg-ink text-white" : "border-ink/30 hover:border-ink"}`}>{a}</button></li>)}</ul></fieldset>
          <div className="grid gap-7 lg:grid-cols-2"><label className="text-[14px] font-semibold">Your name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} className={field} /></label>
            <label className="text-[14px] font-semibold">What you need<select value={need} onChange={(e) => setNeed(e.target.value)} className={field}>{SERVICES.map((s) => <option key={s.id}>{s.title}</option>)}<option>Not sure yet</option></select></label></div>
          <label className="text-[14px] font-semibold">Anything else (optional)<textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={600} className={field} /></label>
          <button type="submit" className="sr-only" tabIndex={-1} aria-hidden>Send</button>
        </form>
        <p className="text-[15px] font-semibold mt-10">Your message</p>
        <p className="mt-3 w-fit max-w-full whitespace-pre-wrap rounded-[16px] rounded-br-[4px] bg-white p-4.5 text-[16px] leading-normal wrap-anywhere">{text}</p>
        <div ref={send} className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3"><Quote href={waLink(text)} tone="ink">Open in WhatsApp</Quote><a href={site.tel} className="inline-flex min-h-11 items-center text-[16px] font-semibold underline underline-offset-5">Call {site.phone}</a></div>
        <p className="mt-4 max-w-[48ch] text-[15px] leading-snug text-ink/80">Nothing is sent until you press send in WhatsApp. {list ? "Your appliance list is included." : <>You can also add an appliance list from <a href="#plan" className="underline underline-offset-4">Plan my system</a>.</>}</p>
      </div>
      <div className="relative h-[70svh] overflow-clip rounded-[24px] bg-panel md:sticky md:top-3 md:h-[calc(100svh-24px)] md:rounded-[32px]"><div data-par="11" className="absolute inset-x-0 -inset-y-[15%]"><Photo name="family" w={1500} h={1875} alt="Parents and three children laughing together on a sofa at home" sizes="(max-width: 767px) 130vw, 60vw" className="size-full object-cover object-[50%_70%]" /></div></div>
    </section>
  );
}

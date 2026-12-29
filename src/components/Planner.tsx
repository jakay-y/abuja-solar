"use client";
import { APPLIANCES, change, chosen, clear, load, planText, usePlan, watts } from "@/lib/plan";
import { waLink } from "@/lib/site";
import { Icon } from "./Icons";
import { Quote } from "./Quote";

export function Planner() {
  const plan = usePlan(), list = chosen(plan), total = load(plan);
  return (
    <section id="plan" className="scene relative py-24 md:py-40">
      <div className="wrap">
        <h2 className="text-[clamp(40px,6vw,100px)] font-medium leading-[1.02] tracking-[-0.05em]">Plan my system</h2>
        <p className="mt-4 max-w-[46ch] text-[17px] leading-snug text-mute md:mt-5 md:px-0 md:text-[19px]">Tap what you want to keep on when the grid goes off. Tap again to add another.</p>
        <div className="mt-8 grid gap-4 md:mt-12 lg:grid-cols-[1fr_380px] lg:gap-5">
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-3">
            {APPLIANCES.map((a) => { const n = plan[a.id] ?? 0; return (
              <li key={a.id} className={`relative rounded-[18px] transition-colors duration-200 md:rounded-[22px] ${n ? "bg-sun" : "bg-white hover:bg-white/60"}`}>
                <button type="button" onClick={() => change(a.id, 1)} className="flex min-h-[148px] w-full flex-col items-start justify-between rounded-[inherit] p-4 text-left md:min-h-[190px] md:p-5">
                  <Icon name={a.id} className="size-8 md:size-9" /><span><span className="sr-only">Add </span><span className="block text-[15.5px] font-semibold leading-tight md:text-[17px]">{a.name}</span><span className={`mt-1 block text-[14px] tabular-nums ${n ? "text-ink/80" : "text-mute"}`}>about {watts(a.w)} W</span><span className="sr-only">, {n} added</span></span>
                </button>
                {n ? <div className="pointer-events-none absolute right-2.5 top-2.5 flex items-center gap-1"><button type="button" onClick={(e) => { if (n === 1) (e.currentTarget.closest("li")?.firstElementChild as HTMLElement | null)?.focus(); change(a.id, -1); }} aria-label={`Remove one ${a.name}`} className="pointer-events-auto grid size-11 place-items-center rounded-full bg-ink/10"><svg viewBox="0 0 20 20" aria-hidden className="size-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 10h12" /></svg></button><span aria-hidden className="grid h-11 min-w-9 place-items-center text-[21px] font-semibold tabular-nums">{n}</span></div> : null}
              </li>); })}
          </ul>
          <div className="sticky bottom-3 z-10 h-fit rounded-[24px] bg-night md:rounded-[32px] p-4 text-white shadow-[0_16px_40px_-12px_rgb(20_22_26/0.5)] md:p-7 lg:bottom-auto lg:top-24">
            <div className="flex items-end justify-between gap-4 lg:block">
              <div><p className="text-[14px] text-white/75 md:text-[16px]">Rough running load</p>
                <p role="status" className="text-[34px] font-medium leading-none tracking-[-0.045em] tabular-nums md:mt-2 md:text-[68px]"><span className="sr-only">Running load </span>{watts(total)} <span className="text-[0.5em] tracking-normal">watts</span></p></div>
              {list.length ? <Quote href={waLink(`Hello Abuja Solar, I would like a free quote. ${planText(plan)}`)} className="shrink-0 lg:hidden">Send list</Quote> : null}
            </div>
            <div aria-hidden className="mt-4 flex h-2 gap-0.5 overflow-hidden rounded-full bg-white/14 lg:mt-6 lg:h-3">{list.map((a, i) => <span key={a.id} className="bg-sun transition-[flex-grow] duration-300" style={{ flexGrow: a.total, flexBasis: 0, opacity: 1 - (i % 3) * 0.24 }} />)}</div>
            <div className="hidden lg:block">
              {list.length ? <><ul className="mt-5 max-h-[34svh] overflow-y-auto text-[15.5px]" data-lenis-prevent tabIndex={list.length > 6 ? 0 : undefined} aria-label="Your list">{list.map((a) => <li key={a.id} className="flex justify-between gap-4 border-t border-white/14 py-2.5"><span>{a.label}</span><span className="tabular-nums text-white/75">{watts(a.total)} W</span></li>)}</ul>
                <Quote href={waLink(`Hello Abuja Solar, I would like a free quote. ${planText(plan)}`)} className="mt-5">Send list on WhatsApp</Quote>
                <button type="button" onClick={() => { document.querySelector<HTMLElement>("#plan li button")?.focus({ preventScroll: true }); clear(); }} className="mt-1 min-h-11 w-full text-[15px] font-medium text-white/80 underline underline-offset-4">Clear list</button></>
                : <p className="mt-5 text-[16px] leading-snug text-white/75">Your list is empty. Start with the lights and a fan.</p>}
            </div>
          </div>
        </div>
        <p className="mt-6 max-w-[80ch] text-[14.5px] leading-snug text-mute md:px-0">This is a rough guide, not a system design. It uses typical figures for each appliance with everything on at once, and yours may differ. Fridges, pumps and air conditioners also pull more for a moment when they start. We work out the right size with you before anything is installed.</p>
      </div>
    </section>
  );
}

"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { asset } from "@/lib/asset";
import { useMotion } from "@/lib/motion";
import { useScene } from "@/lib/scene";
import { rig, STEP_AT, stepAt, toStep } from "@/three/rig";
import { Guard } from "./Guard";
import { Icon } from "./Icons";

const GearScene = dynamic(() => import("./GearScene"), { ssr: false });
const STEPS = [
  { title: "Panels catch the sun.", text: "Glass on top, solar cells beneath, a strong frame around them. Daylight on your roof becomes electricity, right where you use it." },
  { title: "The inverter turns it into power for your home.", text: "It decides where the power goes: to your rooms first, then to the battery." },
  { title: "Spare energy charges the lithium battery.", text: "What you do not use by day is kept in your house. The modules fill one after another, ready for later." },
  { title: "The battery carries you through the night and outages.", text: "When the sun is down or the grid fails, the power flows the other way: from the battery, through the inverter, to your lights." },
];
const RD = ["left-[34px] top-0 -translate-y-1/2 max-md:left-0 max-md:top-[34px] max-md:-translate-x-1/2 max-md:translate-y-0", "left-0 top-0 h-px w-[34px] max-md:h-[34px] max-md:w-px"], PU = ["right-[34px] top-0 -translate-y-1/2 max-md:bottom-[34px] max-md:left-0 max-md:right-auto max-md:top-auto max-md:-translate-x-1/4 max-md:translate-y-0", "right-0 top-0 h-px w-[34px] max-md:bottom-0 max-md:right-auto max-md:top-auto max-md:h-[34px] max-md:w-px"], U = ["bottom-[30px] left-0 -translate-x-1/2 max-md:-translate-x-[78%]", "bottom-0 left-0 h-[30px] w-px"];
const TAGS = [{ id: "panel", icon: "panels", name: "Solar panel", at: PU }, { id: "inverter", icon: "inverter", name: "Hybrid inverter", at: U }, { id: "battery", icon: "battery", name: "Lithium battery", at: RD }, { id: "home", icon: "home", name: "Your home", at: U }];

export function Steps() {
  const root = useRef<HTMLElement>(null), spots = useRef<Record<string, HTMLElement | null>>({}), st = useRef<ScrollTrigger | null>(null), word = useRef<HTMLParagraphElement>(null);
  const motion = useMotion(), scene = useScene(root), [step, setStep] = useState(0);
  useEffect(() => {
    if (motion === null) return;
    if (!motion) { rig.gear = STEP_AT[0]; return; }
    gsap.registerPlugin(ScrollTrigger);
    const on = (p: number) => { rig.gear = p; setStep(stepAt(p)); if (word.current) word.current.style.transform = `translate3d(${(12 - p * 62).toFixed(2)}%,0,0)`; };
    const t = ScrollTrigger.create({ trigger: root.current, start: "top top", end: "bottom bottom", onUpdate: ({ progress }) => on(progress) }); st.current = t; on(t.progress);
    return () => { t.kill(); st.current = null; };
  }, [motion]);
  // With motion the page scrolls to the step. Without it, the equipment changes in place
  const go = (i: number) => { const t = st.current; if (t) return window.scrollTo({ top: t.start + (t.end - t.start) * STEP_AT[i], behavior: "smooth" }); setStep(i); toStep(i); };
  const night = step === 3;
  return (
    <section ref={root} id="steps" data-dark={night ? "" : undefined} aria-labelledby="steps-title" className="scene relative overflow-x-clip mo:h-[600svh]">
      <div className="relative flex h-svh min-h-[460px] flex-col overflow-clip mo:sticky mo:top-0 mo:min-h-0 md:block">
        <p ref={word} aria-hidden className="gear-word">Sun to socket</p>
        <h2 id="steps-title" className="relative z-3 px-4 pt-[82px] text-[clamp(29px,8.4vw,38px)] font-medium leading-none tracking-[-0.045em] md:absolute md:left-[clamp(20px,5vw,88px)] md:top-[clamp(88px,13svh,132px)] md:w-[27vw] md:p-0 md:text-[clamp(30px,min(3.5vw,7.4svh),60px)] [@media(max-height:700px)]:md:sr-only">Four steps from sun to socket</h2>
        <div className="gear-view relative -mt-14 min-h-0 flex-1 md:mt-0 md:absolute md:inset-y-0 md:left-[34%] md:right-0">
          {/* Still pictures stand in while the 3D loads, and stay on devices that cannot run it */}
          {scene.ready ? null : STEPS.map((s, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={s.title} src={asset(`/stills/gear-${i + 1}.webp`)} alt="" width={1000} height={820} loading="lazy" className={`absolute inset-0 m-auto max-h-full w-full object-contain transition-[opacity,transform] duration-700 ${i === step ? "" : "scale-90 opacity-0"}`} />))}
          {scene.live ? <div className={`absolute inset-0 transition-opacity duration-700 ${scene.ready ? "" : "opacity-0"}`}><Guard onFail={scene.onFail}><GearScene tier={scene.tier!} active={scene.active || !scene.ready} spots={spots} onReady={scene.onReady} onFail={scene.onFail} /></Guard></div> : null}
          {TAGS.map((t) => (
            <div key={t.id} aria-hidden ref={(el) => { spots.current[t.id] = el; }} className="spot"><span className="absolute -left-[5px] -top-[5px] size-2.5 rounded-full bg-flow" /><span className={`absolute bg-flow ${t.at[1]}`} /><span className={`card absolute flex w-max items-center gap-2 rounded-full px-3 py-2 text-[12.5px] font-semibold md:text-[14px] ${t.at[0]}`}><Icon name={t.icon} className="size-4 md:size-5" />{t.name}</span></div>))}
        </div>
        <div className="relative z-3 px-3 pb-4 md:absolute md:bottom-[clamp(20px,11svh,104px)] md:left-[clamp(20px,5vw,88px)] md:w-[clamp(290px,27vw,430px)] md:p-0">
          <div className="mb-2 grid grid-cols-4 gap-2 md:hidden">{STEPS.map((s, i) => <button key={s.title} type="button" aria-label={`0${i + 1} ${s.title}`} aria-current={i === step ? "step" : undefined} onClick={() => go(i)} className={`min-h-11 rounded-[12px] text-[14px] font-semibold tabular-nums transition-colors duration-300 ${i === step ? "bg-sun text-ink" : "tab"}`}>0{i + 1}</button>)}</div>
          <ol className="grid gap-2">{STEPS.map((s, i) => { const on = i === step; return (
            <li key={s.title} className={`step-card rounded-[18px] md:rounded-[20px] ${on ? "" : "max-md:hidden"}`}>
              <h3><button type="button" aria-expanded={on} aria-controls={`step-${i}`} onClick={() => go(i)} className="flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left text-[18px] font-medium leading-tight tracking-[-0.02em] md:px-5 md:py-[clamp(8px,1.6svh,16px)] md:text-[clamp(15.5px,1.3vw,20px)]"><span className="tabular-nums">0{i + 1}</span><span className="flex-1">{s.title}</span>
                <svg viewBox="0 0 20 20" aria-hidden className={`hidden size-6 shrink-0 md:block`} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><circle cx="10" cy="10" r="8.800" /><path d="M6.300 10h7.400" /><path d="M10 6.300v7.400" className={`origin-center transition-transform duration-300 ${on ? "scale-y-0" : ""}`} /></svg></button></h3>
              <div id={`step-${i}`} inert={!on} className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"}`}><p className="overflow-hidden px-4 text-[15.5px] leading-snug text-mute md:px-5 md:text-[16.5px]"><span className="block pb-4 md:pb-5">{s.text}</span></p></div>
            </li>); })}</ol>
        </div>
      </div>
    </section>
  );
}

"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { asset } from "@/lib/asset";
import { useMotion } from "@/lib/motion";
import { useScene } from "@/lib/scene";
import { ARRIVE, OUTAGE, rig, smooth } from "@/three/rig";
import { Guard } from "./Guard";
import { Icon } from "./Icons";

const HouseScene = dynamic(() => import("./HouseScene"), { ssr: false });
type Grid = "on" | "off";
type Id = keyof typeof ARRIVE;
const UP = ["bottom-[var(--s)] left-0 -translate-x-1/2", "left-0 bottom-0 h-[var(--s)] w-px"], LEFT = ["right-[var(--s)] top-0 -translate-y-1/2", "right-0 top-0 w-[var(--s)] h-px"], ROOF = ["right-[var(--s)] top-0 -translate-y-1/2 max-md:right-auto max-md:left-0 max-md:top-auto max-md:bottom-[var(--s)] max-md:-translate-x-1/2 max-md:translate-y-0", "right-0 top-0 w-[var(--s)] h-px max-md:right-auto max-md:top-auto max-md:bottom-0 max-md:h-[var(--s)] max-md:w-px"], RIGHT = ["left-[var(--s)] top-0 -translate-y-1/2 max-md:left-0 max-md:top-[var(--s)] max-md:translate-y-0 max-md:-translate-x-1/4", "left-0 top-0 w-[var(--s)] h-px max-md:w-px max-md:h-[var(--s)]"], DOWN = ["top-[var(--s)] left-0 -translate-x-1/2", "left-0 top-0 h-[var(--s)] w-px"];
const SPOTS: { id: Id; name: string; on: string; off: string; at: string[] }[] = [
  { id: "panels", name: "Solar panels", on: "Sunlight on the roof becomes electricity, right where you use it.", off: "The panels rest at night and start again at sunrise.", at: ROOF },
  { id: "inverter", name: "Hybrid inverter", on: "Turns solar power into power your home can use, and decides where it goes.", off: "Notices the grid is gone and runs the house from the battery instead.", at: LEFT },
  { id: "battery", name: "Lithium battery", on: "Fills up with the solar energy you are not using.", off: "Gives back what it stored in the day, and carries the house through the night.", at: RIGHT },
  { id: "home", name: "Your home", on: "Lights, fans, fridge and sockets run from the sun first.", off: "The lights stay on and the fan keeps turning.", at: DOWN },
  { id: "grid", name: "Grid", on: "Still connected, there to help when you need more.", off: "No supply. The street is dark, and this house is not.", at: [`${UP[0]} max-md:-translate-x-[80%]`, UP[1]] },
];
const STATUS = { on: "Grid on. The sun powers the house and charges the battery.", off: "Grid off. The street is dark. The battery powers this house." };
const BENEFITS = ["The sun runs your house first", "Spare energy is kept for the night", "The battery takes over when the grid fails", "The generator stays silent"];
const LIGHT_UP = [0.3, 0.42, 0.7, 0.8];
/** Without motion the house is shown open, with every label in place */
const REST = 0.66;

export function Journey() {
  const root = useRef<HTMLElement>(null), spots = useRef<Record<string, HTMLElement | null>>({}), list = useRef<HTMLUListElement>(null), pics = useRef<HTMLDivElement>(null), inside = useRef<HTMLDivElement>(null), touched = useRef(false);
  const motion = useMotion(), scene = useScene(root);
  const [grid, setGrid] = useState<Grid>("on"), [said, setSaid] = useState(""), [open, setOpen] = useState<Id | null>(null);
  const flip = useCallback((g: Grid) => { rig.grid = g === "on" ? 1 : 0; setGrid(g); }, []);

  useEffect(() => {
    if (motion === null) return;
    const paint = (p: number) => {
      rig.progress = p;
      list.current?.querySelectorAll("li").forEach((li, i) => li.style.setProperty("--t", motion ? smooth(LIGHT_UP[i] - 0.03, LIGHT_UP[i] + 0.05, p).toFixed(3) : "1"));
      if (inside.current) inside.current.style.opacity = smooth(0.1, 0.27, p).toFixed(3);
      if (pics.current) pics.current.style.transform = `scale(${(1.3 - 0.3 * p).toFixed(3)})`;
    };
    if (!motion) return paint(REST);
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({ trigger: root.current, start: "top top", end: "bottom bottom", onUpdate: ({ progress: p }) => {
      paint(p);
      // Scrolling tells the story; once the visitor uses the switch, their choice wins until they leave this part
      if (p < 0.6 || p > 0.99) touched.current = false;
      if (!touched.current) flip(p > OUTAGE ? "off" : "on");
    } });
    paint(st.progress); return () => st.kill();
  }, [motion, flip]);

  const choose = (g: Grid) => { touched.current = true; flip(g); setSaid(STATUS[g]); };
  return (
    <section ref={root} id="how-it-works" data-dark={grid === "off" ? "" : undefined} aria-labelledby="how" className="scene relative mo:h-[520svh]">
      <div className="flex min-h-svh flex-col gap-3 px-3 pb-3 pt-[80px] mo:sticky mo:top-0 mo:h-svh mo:min-h-0 md:grid md:grid-cols-[minmax(250px,29%)_1fr] md:gap-8 md:px-[clamp(20px,2.6vw,48px)] md:pb-[clamp(20px,9svh,84px)] md:pt-[96px]">
        <div className="max-md:contents md:flex md:flex-col md:justify-between md:gap-4 md:py-4">
          <div className="px-1"><h2 id="how" className="text-[clamp(30px,8.8vw,40px)] font-medium leading-[1.02] tracking-[-0.045em] md:text-[clamp(32px,min(4.2vw,9svh),72px)]">How your house gets light</h2><p role="status" className="sr-only">{said}</p>
            <p className="mt-2 text-[15.5px] leading-snug md:mt-4 md:max-w-[32ch] md:text-[17.5px]">{STATUS[grid]}</p></div>
          <ul ref={list} className="order-3 grid grid-cols-2 gap-x-4 px-1 text-[13.5px] leading-snug md:order-none md:grid-cols-1 md:text-[clamp(15px,1.25vw,19px)] [@media(max-height:560px)]:hidden">{BENEFITS.map((b) => <li key={b} className="benefit py-2.5 md:py-[clamp(8px,1.7svh,17px)]">{b}</li>)}</ul>
        </div>
        <div data-panel className="house-panel relative order-2 min-h-[320px] flex-1 overflow-clip rounded-[24px] mo:min-h-0 md:order-none md:rounded-[32px]">
          <div ref={pics} className={`absolute inset-0 transition-opacity duration-700 ${scene.ready ? "opacity-0" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/stills/step-open.webp")} alt="Computer model of a modern Abuja house with solar panels on the roof, a car under the carport and a grid pole beside it" width={1440} height={900} loading="lazy" className="absolute inset-0 size-full object-cover" />
            <div ref={inside} className="absolute inset-0 opacity-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/stills/step-day.webp")} alt="" width={1440} height={900} loading="lazy" className="absolute inset-0 size-full object-cover" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/stills/step-night.webp")} alt="" width={1440} height={900} loading="lazy" className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ${grid === "off" ? "" : "opacity-0"}`} />
            </div>
          </div>
          {scene.live ? <div className={`absolute inset-0 transition-opacity duration-700 ${scene.ready ? "" : "opacity-0"}`}><Guard onFail={scene.onFail}><HouseScene tier={scene.tier!} active={scene.active || !scene.ready} spots={spots} stage={root} onReady={scene.onReady} onFail={scene.onFail} /></Guard></div> : null}
          {scene.live ? SPOTS.map((l) => (
            <div key={l.id} ref={(el) => { spots.current[l.id] = el; }} className={`spot ${open === l.id ? "!z-5" : ""}`}>
              <span aria-hidden className="absolute -left-[5px] -top-[5px] size-2.5 rounded-full bg-flow" /><span aria-hidden className={`absolute bg-flow ${l.at[1]}`} />
              <button type="button" aria-expanded={open === l.id} onClick={() => setOpen(open === l.id ? null : l.id)} className={`card absolute rounded-[14px] text-left ${l.at[0]} ${open === l.id ? "w-[210px] p-3 md:w-[262px] md:p-4" : "w-max p-2 md:p-2.5"}`}>
                <span className="flex items-center gap-1.5 text-[11.5px] font-semibold md:gap-2.5 md:text-[14px]"><Icon name={l.id} className="size-4 shrink-0 md:size-5" />{l.name}<svg viewBox="0 0 20 20" aria-hidden className={`ml-auto hidden size-5 shrink-0 transition-transform duration-300 md:block ${open === l.id ? "rotate-45" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.3"><circle cx="10" cy="10" r="8.6" opacity=".35" /><path d="M10 6.500v7M6.500 10h7" strokeLinecap="round" /></svg></span>
                {open === l.id ? <span className="mt-1.5 block text-[13px] leading-snug md:text-[14.5px]">{l[grid]}</span> : null}
              </button>
            </div>)) : null}
          <fieldset className="card absolute left-1/2 top-3 z-4 flex -translate-x-1/2 rounded-full p-1 md:top-5"><legend className="sr-only">Grid supply</legend>
            {(["on", "off"] as Grid[]).map((g) => <label key={g} className={`relative grid min-h-11 cursor-pointer place-items-center whitespace-nowrap rounded-full px-5 text-[15px] font-semibold transition-[background-color,color] duration-300 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sun ${grid === g ? "bg-sun text-ink" : ""}`}><input type="radio" name="grid" value={g} checked={grid === g} onChange={() => choose(g)} className="absolute inset-0 cursor-pointer opacity-0" />Grid {g}</label>)}</fieldset>
        </div>
      </div>
    </section>
  );
}

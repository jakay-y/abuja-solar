"use client";
import { useEffect, useState } from "react";
import { asset } from "@/lib/asset";
import { prefersReduced } from "@/lib/device";

const SHORTEST = 2100, LONGEST = 4200;

/** Opening screen: the logo fills with light while the first photograph arrives, then the screen lifts away */
export function Opening() {
  const [state, setState] = useState<"up" | "out" | "gone">("up");
  useEffect(() => {
    const timers: number[] = []; let live = true;
    const lit = () => { document.documentElement.dataset.lit = ""; };
    const wait = (ms: number) => new Promise<void>((r) => { timers.push(window.setTimeout(r, ms)); });
    const photo = document.querySelector<HTMLImageElement>("#top img");
    const skip = prefersReduced() || scrollY > 40;
    const touch = new Promise<void>((r) => { for (const e of ["keydown", "pointerdown", "wheel"]) window.addEventListener(e, () => r(), { once: true, passive: true }); });
    Promise.race([touch, Promise.all([photo?.decode().catch(() => {}), wait(skip ? 0 : Math.max(0, SHORTEST - performance.now()))]), wait(skip ? 0 : LONGEST)]).then(() => {
      if (!live) return; lit(); if (skip) return setState("gone");
      setState("out"); timers.push(window.setTimeout(() => setState("gone"), 1000));
    });
    return () => { live = false; timers.forEach(clearTimeout); };
  }, []);
  if (state === "gone") return null;
  const logo = "h-11 w-auto brightness-0 invert md:h-14";
  return (
    <div aria-hidden className={`opening ${state === "out" ? "opening-out" : ""}`}>
      <span className="relative block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/logo.webp")} alt="" width={175} height={40} className={`${logo} opacity-20`} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/logo.webp")} alt="" width={175} height={40} className={`${logo} opening-fill absolute inset-0`} />
      </span>
    </div>
  );
}

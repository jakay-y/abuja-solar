"use client";
import { setMotion, useMotion } from "@/lib/motion";
/** Movement can always be turned off, or on */
export function MotionSwitch() {
  const on = useMotion(); if (on === null) return null;
  return <button type="button" aria-pressed={on} onClick={() => setMotion(!on)} className="mt-1 flex min-h-10 items-center gap-2.5 text-[15px] text-mute"><span aria-hidden className={`flex h-5 w-9 rounded-full p-0.5 transition-colors ${on ? "bg-ink" : "bg-ink/40"}`}><span className={`size-4 rounded-full bg-white transition-transform ${on ? "translate-x-4" : ""}`} /></span>Scroll animations</button>;
}

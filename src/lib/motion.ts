import { useSyncExternalStore } from "react";
import { prefersReduced } from "./device";
/** Movement is on for everyone, except people whose device asks for less. They get a still page and a button to turn it on. */
let chosen: boolean | null = null;
const heard = new Set<() => void>();
const listen = (f: () => void) => { heard.add(f); const m = window.matchMedia("(prefers-reduced-motion: reduce)"); m.addEventListener("change", f); return () => { heard.delete(f); m.removeEventListener("change", f); }; };
/** null until the browser has answered */
export const useMotion = () => useSyncExternalStore<boolean | null>(listen, () => chosen ?? !prefersReduced(), () => null);
export const setMotion = (on: boolean) => { chosen = on; heard.forEach((f) => f()); };

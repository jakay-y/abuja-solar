import { useSyncExternalStore } from "react";

/** Typical running watts for one of each. A rough guide, not a measurement. */
export const APPLIANCES = [
  { id: "light", name: "LED light", many: "LED lights", w: 10 },
  { id: "fan", name: "Ceiling fan", many: "Ceiling fans", w: 70 },
  { id: "tv", name: "TV and decoder", many: "TVs and decoders", w: 120 },
  { id: "wifi", name: "Wi-Fi router", many: "Wi-Fi routers", w: 12 },
  { id: "laptop", name: "Laptop", many: "Laptops", w: 60 },
  { id: "fridge", name: "Fridge", many: "Fridges", w: 150 },
  { id: "freezer", name: "Deep freezer", many: "Deep freezers", w: 200 },
  { id: "ac", name: "Air conditioner, 1 hp", many: "Air conditioners, 1 hp", w: 900 },
  { id: "pump", name: "Water pump, 1 hp", many: "Water pumps, 1 hp", w: 750 },
  { id: "washer", name: "Washing machine", many: "Washing machines", w: 500 },
  { id: "microwave", name: "Microwave", many: "Microwaves", w: 1200 },
  { id: "iron", name: "Pressing iron", many: "Pressing irons", w: 1100 },
] as const;
export type Plan = Readonly<Record<string, number>>;

const EMPTY: Plan = {};
let plan: Plan = EMPTY;
const heard = new Set<() => void>();
const listen = (f: () => void) => { heard.add(f); return () => { heard.delete(f); }; };
/** The planner writes this list and the quote form reads it */
export const usePlan = () => useSyncExternalStore(listen, () => plan, () => EMPTY);
export function change(id: string, by: number) { plan = { ...plan, [id]: Math.min(99, Math.max(0, (plan[id] ?? 0) + by)) }; heard.forEach((f) => f()); }
export function clear() { plan = EMPTY; heard.forEach((f) => f()); }

export const chosen = (p: Plan) => APPLIANCES.filter((a) => p[a.id] > 0).map((a) => ({ ...a, n: p[a.id], total: a.w * p[a.id], label: `${p[a.id]} ${p[a.id] === 1 ? a.name : a.many}` }));
export const load = (p: Plan) => chosen(p).reduce((t, a) => t + a.total, 0);
export const watts = (n: number) => n.toLocaleString("en-NG");
export const planText = (p: Plan) => `I want to keep these running:\n${chosen(p).map((a) => `- ${a.label}`).join("\n")}\nRough running load: about ${watts(load(p))} W.`;

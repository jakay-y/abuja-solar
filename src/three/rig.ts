/** Mutable scene state shared between the page and the render loops, so scrolling never re-renders React. */
export const rig = {
  /** Scroll progress through the house, 0..1 */
  progress: 0,
  /** Target grid state: 1 = grid on, 0 = grid off */
  grid: 1,
  /** Scroll progress through the four steps, 0..1 */
  gear: 0,
};
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (a: number, b: number, v: number) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** The grid switches off here unless the visitor has used the switch */
export const OUTAGE = 0.68;
/** Where each label of the house arrives on the scroll */
export const ARRIVE = { panels: 0.28, inverter: 0.36, battery: 0.43, home: 0.5, grid: 0.57 } as const;
/** The scroll position in the middle of each of the four steps */
export const STEP_AT = [0.17, 0.42, 0.67, 0.93];
export const stepAt = (p: number) => (p < 0.29 ? 0 : p < 0.54 ? 1 : p < 0.79 ? 2 : 3);
export const toStep = (i: number) => { rig.gear = STEP_AT[i]; };

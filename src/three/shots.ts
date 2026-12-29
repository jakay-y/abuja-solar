const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Camera stops. off = how far the subject sits from the middle of the frame, as a share of the frame. */
export type Shot = { at: number; pos: [number, number, number]; look: [number, number, number]; fov: number; off: [number, number] };
export const WIDE: Shot[] = [
  { at: 0, pos: [16, 3.4, 60], look: [1.4, 4.1, 0], fov: 19.5, off: [0, 0.15] },
  { at: 0.06, pos: [16, 3.7, 57], look: [1.6, 4.1, 0], fov: 19.5, off: [0, 0.14] },
  { at: 0.19, pos: [15.5, 12.4, 14], look: [4.2, 7.2, 0.6], fov: 29, off: [0.24, -0.02] },
  { at: 0.26, pos: [14.2, 12, 13.4], look: [4.3, 7.1, 0.7], fov: 29, off: [0.23, -0.02] },
  { at: 0.34, pos: [8.4, 5, 13], look: [6, 3.6, 0.8], fov: 30, off: [0.14, 0] },
  { at: 0.42, pos: [6.75, 2.1, 4.1], look: [6.1, 1.9, 0.6], fov: 34, off: [0.2, 0] },
  { at: 0.48, pos: [6.6, 2.05, 3.9], look: [6.1, 1.9, 0.6], fov: 34, off: [0.2, 0] },
  { at: 0.6, pos: [6.9, 1.5, 4], look: [6.98, 1.2, 0.7], fov: 34, off: [0.23, 0] },
  { at: 0.68, pos: [6.8, 1.45, 3.9], look: [6.98, 1.2, 0.7], fov: 34, off: [0.23, 0] },
  { at: 0.84, pos: [9.4, 4.2, 37], look: [4.9, 4.2, 0], fov: 21, off: [0.17, 0.02] },
  { at: 1, pos: [8, 4, 35.5], look: [4.9, 4.2, 0], fov: 21, off: [0.17, 0.02] },
];
export const TALL: Shot[] = [
  { at: 0, pos: [17.6, 4, 66], look: [5.5, 4.1, 0], fov: 32, off: [0, 0.15] },
  { at: 0.06, pos: [17.6, 4, 63], look: [5.5, 4.1, 0], fov: 32, off: [0, 0.13] },
  { at: 0.19, pos: [11.5, 13.5, 17], look: [4.4, 7.4, 1], fov: 42, off: [0, -0.13] },
  { at: 0.26, pos: [10.5, 13, 16.5], look: [4.4, 7.3, 1], fov: 42, off: [0, -0.13] },
  { at: 0.34, pos: [8, 5, 14], look: [6, 3.4, 0.8], fov: 40, off: [0, -0.13] },
  { at: 0.42, pos: [6.6, 2.1, 4.5], look: [6.12, 1.85, 0.6], fov: 44, off: [0, -0.14] },
  { at: 0.48, pos: [6.5, 2.05, 4.3], look: [6.12, 1.85, 0.6], fov: 44, off: [0, -0.14] },
  { at: 0.6, pos: [6.75, 1.5, 4.6], look: [6.95, 1.15, 0.7], fov: 44, off: [0, -0.14] },
  { at: 0.68, pos: [6.65, 1.45, 4.5], look: [6.95, 1.15, 0.7], fov: 44, off: [0, -0.14] },
  { at: 0.84, pos: [7.6, 4.4, 38], look: [4.3, 4.3, 0], fov: 32, off: [0, -0.13] },
  { at: 1, pos: [6.4, 4.2, 36.5], look: [4.3, 4.3, 0], fov: 32, off: [0, -0.13] },
];
/** Smooth path through the stops: eased speed that never fully stops, so the scroll always moves something */
export function sample(list: Shot[], p: number, out: Shot) {
  let i = 0;
  while (i < list.length - 2 && p > list[i + 1].at) i++;
  const a = list[Math.max(0, i - 1)], b = list[i], c = list[i + 1], d = list[Math.min(list.length - 1, i + 2)];
  const h = c.at - b.at, t = Math.min(1, Math.max(0, (p - b.at) / h)), t2 = t * t, t3 = t2 * t;
  const slope = (x0: number, a0: number, x1: number, a1: number, x2: number, a2: number) => {
    const l = (x1 - x0) / Math.max(1e-6, a1 - a0), r = (x2 - x1) / Math.max(1e-6, a2 - a1);
    return a0 === a1 || a1 === a2 || l * r <= 0 ? 0 : (2 * l * r) / (l + r);
  };
  const f = (g: (s: Shot) => number) => {
    const m1 = slope(g(a), a.at, g(b), b.at, g(c), c.at), m2 = slope(g(b), b.at, g(c), c.at, g(d), d.at);
    return g(b) * (2 * t3 - 3 * t2 + 1) + m1 * h * (t3 - 2 * t2 + t) + g(c) * (3 * t2 - 2 * t3) + m2 * h * (t3 - t2);
  };
  for (const k of [0, 1, 2] as const) { out.pos[k] = f((s) => s.pos[k]); out.look[k] = f((s) => s.look[k]); }
  out.fov = lerp(b.fov, c.fov, t2 * (3 - 2 * t));
  out.off[0] = f((s) => s.off[0]); out.off[1] = f((s) => s.off[1]);
  return out;
}

import type { Shot } from "./shots";
/** The camera swings round from the road, comes down to eye level and moves in as the front of the house opens */
export const HOUSE_PATH: Shot[] = [
  { at: 0, pos: [40, 15, 40], look: [3.2, 3.2, 0], fov: 21, off: [0, 0] },
  { at: 0.26, pos: [15, 7.4, 43], look: [3.9, 3.7, 0], fov: 21, off: [0, 0] },
  { at: 0.62, pos: [5.5, 4.6, 43], look: [4.1, 3.9, 0], fov: 21, off: [0, 0] },
  { at: 1, pos: [-4, 3.6, 40], look: [4.2, 3.9, 0], fov: 21, off: [0, 0] },
];
/** Step by step round the equipment: panel, inverter, battery, then everything together */
export const GEAR_PATH: Shot[] = [
  { at: 0, pos: [-3.4, 2.6, 8.6], look: [0.1, 1.85, 0], fov: 32, off: [0, 0] },
  { at: 0.17, pos: [-2.1, 4.1, 5.6], look: [0.05, 2.75, 0.1], fov: 32, off: [0, 0] },
  { at: 0.42, pos: [0.2, 2.1, 4.5], look: [-0.62, 1.5, 0.2], fov: 32, off: [0, 0] },
  { at: 0.67, pos: [2.9, 1.9, 5], look: [0.92, 0.98, 0.15], fov: 32, off: [0, 0] },
  { at: 0.93, pos: [1.1, 2.1, 8.7], look: [0.3, 1.75, 0], fov: 32, off: [0, 0] },
  { at: 1, pos: [0.7, 2, 8.5], look: [0.3, 1.75, 0], fov: 32, off: [0, 0] },
];

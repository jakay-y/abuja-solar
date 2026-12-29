import type { RefObject } from "react";
import * as THREE from "three";
const v = new THREE.Vector3();
export type Spots = RefObject<Record<string, HTMLElement | null>>;
/** Hangs an HTML label on a point in the scene */
export function hang(el: HTMLElement | null | undefined, at: readonly [number, number, number] | THREE.Vector3, shown: number, cam: THREE.Camera, w: number, h: number) {
  if (!el) return;
  if (shown < 0.01) { if (el.style.visibility !== "hidden") { el.style.visibility = "hidden"; el.style.opacity = "0"; } return; }
  if (at instanceof THREE.Vector3) v.copy(at); else v.set(at[0], at[1], at[2]);
  v.project(cam); el.style.visibility = "visible"; el.style.opacity = shown.toFixed(3);
  el.style.transform = `translate3d(${((v.x * 0.5 + 0.5) * w).toFixed(1)}px,${((0.5 - v.y * 0.5) * h).toFixed(1)}px,0) scale(${(0.8 + 0.2 * shown).toFixed(3)})`;
}

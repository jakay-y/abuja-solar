"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { Tier } from "@/lib/device";
import { makeFlow, ROUTES } from "@/three/flow";
import { loadHouse, makeUniforms, type House } from "@/three/lit";
import { hang, type Spots } from "@/three/labels";
import { HOUSE_PATH } from "@/three/path";
import { ARRIVE, lerp, rig, smooth } from "@/three/rig";
import { sample, type Shot } from "@/three/shots";

/** Points on the house that a label hangs from */
export const ANCHORS = { panels: [1.2, 7.5, 1.9], inverter: [6.05, 2.4, 0.85], battery: [7.2, 1.2, 1], home: [1.5, 1.6, 0], grid: [13.62, 6.4, -1.2] } as const;
type Props = { tier: Tier; active: boolean; spots: Spots; stage: RefObject<HTMLElement | null>; onReady: () => void; onFail: () => void };

/** ?tier= pins the quality, for testing */
const SETTLED = () => new URLSearchParams(window.location.search).has("tier");
const DAY = new THREE.Color("#ecebe8"), NIGHT = new THREE.Color("#0d1220"), MOON = new THREE.Color(0.036, 0.05, 0.092), WHITE = new THREE.Color(1, 1, 1);

function World({ tier, spots, stage, onReady, onFail, dpr, setDpr }: Props & { dpr: number; setDpr: (d: number) => void }) {
  const { gl, scene, camera, size } = useThree();
  const u = useMemo(() => makeUniforms(), []);
  const nightU = useMemo(() => ({ value: 0 }), []);
  const flows = useMemo(() => ({
    sun: makeFlow(ROUTES.sun, 0.18, 0.7, u.uTime, nightU), store: makeFlow(ROUTES.store, 0.09, 0.7, u.uTime, nightU), home: makeFlow(ROUTES.home, 0.12, 0.7, u.uTime, nightU), bed: makeFlow(ROUTES.bed, 0.12, 0.7, u.uTime, nightU), grid: makeFlow(ROUTES.grid, 0.3, 0.7, u.uTime, nightU),
  }), [u, nightU]);
  const [house, setHouse] = useState<House | null>(null);
  const s = useRef({ p: rig.progress, night: 0, frames: 0, times: [] as number[], drawn: "", bg: new THREE.Color(), shot: { at: 0, pos: [0, 0, 0], look: [0, 0, 0], fov: 30, off: [0, 0] } as Shot, v: new THREE.Vector3(), css: "" });

  useEffect(() => {
    let gone = false, h: House | null = null;
    loadHouse(gl, tier, u).then(async (r) => { h = r; if (gone) return r.dispose(); await gl.compileAsync(r.root, camera, scene).catch(() => {}); if (!gone) setHouse(r); }, (e) => { console.error(e); if (!gone) onFail(); });
    return () => { gone = true; h?.dispose(); };
  }, [gl, tier, u, camera, scene, onFail]);
  useEffect(() => () => Object.values(flows).forEach((f) => f.dispose()), [flows]);

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), c = s.current, cam = camera as THREE.PerspectiveCamera;
    c.p += (rig.progress - c.p) * (1 - Math.exp(-dt * 9));
    if (Math.abs(rig.progress - c.p) < 2e-5) c.p = rig.progress;
    const p = c.p, wantNight = 1 - rig.grid;
    c.night += (wantNight - c.night) * (1 - Math.exp(-dt * 2.6)); if (Math.abs(wantNight - c.night) < 1e-3) c.night = wantNight; const n = c.night;
    u.uTime.value += dt; nightU.value = n;

    // Camera. Narrow frames step back so nothing is cropped
    const a = size.width / size.height, k = sample(HOUSE_PATH, p, c.shot), back = Math.max(1, (a < 1 ? 1.24 : 1.42) / a);
    cam.position.set(lerp(k.look[0], k.pos[0], back), lerp(k.look[1], k.pos[1], back), lerp(k.look[2], k.pos[2], back));
    const reach = cam.position.distanceTo(c.v.set(...k.look));
    cam.lookAt(k.look[0], k.look[1], k.look[2]); cam.fov = k.fov; cam.aspect = a; cam.near = Math.max(0.1, reach * 0.05); cam.far = reach + 140;
    cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = -k.off[0] * 2; cam.projectionMatrix.elements[9] = k.off[1] * 2; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
    // Light. Lamps come up as the front opens, and carry the house once the grid is off.
    const open = smooth(0.1, 0.27, p);
    u.uDay.value.lerpColors(WHITE, MOON, smooth(0, 0.85, n)); u.uLamp.value = lerp(0.1 + open * 0.3, 1.05, n);
    c.bg.lerpColors(DAY, NIGHT, smooth(0, 0.9, n)); u.uBg.value.copy(c.bg); scene.background = c.bg;
    const css = `#${c.bg.getHexString()}`; if (css !== c.css && stage.current) { c.css = css; stage.current.style.setProperty("--bg", css); }
    if (house) { const y = -7.4 * open; house.front.position.y = y; house.front.visible = open < 0.999; }

    // Electricity: each line draws itself as its label arrives
    const line = (at: number) => smooth(at, at + 0.09, p);
    flows.sun.set(line(0.29), (1 - n) * line(0.28), 1); flows.store.set(line(0.42), line(0.41), 1);
    flows.home.set(line(0.48), line(0.47), 1); flows.bed.set(line(0.5), line(0.49), 1); flows.grid.set(line(0.56), line(0.55), n > 0.5 ? 0 : 1);
    u.uPulse.value = 0.85 + 0.15 * Math.sin(u.uTime.value * 2.2); u.uLevel.value = lerp(0.3 + 0.8 * smooth(0.42, 0.62, p), 0.86, n);
    if (spots.current) for (const key in ANCHORS) { const id = key as keyof typeof ANCHORS; hang(spots.current[id], ANCHORS[id], house ? smooth(ARRIVE[id], ARRIVE[id] + 0.05, p) : 0, cam, size.width, size.height); }

    // Draw only when something changed: before the power starts to flow the house is a still picture, and costs nothing
    const key = `${p}|${n}|${size.width}|${size.height}|${gl.getPixelRatio()}|${p > 0.27 || c.frames >= 0 ? u.uTime.value : ""}|${!!house}`;
    if (key !== c.drawn) { c.drawn = key; gl.render(scene, cam); }

    // Resolution is settled once, while the photograph still covers the scene. After that it never changes, so the picture never jumps.
    if (!house || c.frames < 0) return;
    if (++c.frames < 6) return;
    if (SETTLED()) { c.frames = -1; return onReady(); }
    c.times.push(raw); if (c.times.length < 18) return;
    const ms = c.times.sort((x, y) => x - y)[9] * 1000, min = tier === "high" ? 1 : 0.8; c.times = [];
    if (ms > 36 && dpr > min) { c.frames = 0; return setDpr(Math.max(min, dpr * 0.72)); }
    c.frames = -1; if (ms > 60) onFail(); else onReady();
  }, 1);
  return <>{house ? <primitive object={house.root} /> : null}{Object.entries(flows).map(([k, f]) => <primitive key={k} object={f.mesh} />)}</>;
}

export default function HouseScene(props: Props) {
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, props.tier === "high" ? 2 : 1.6));
  return (
    <Canvas aria-hidden dpr={dpr} resize={{ scroll: false, offsetSize: true }} frameloop={props.active ? "always" : "never"} gl={{ antialias: true, powerPreference: "high-performance", stencil: false }} camera={{ fov: 21, position: [40, 15, 40] }}
      onCreated={({ gl }) => { gl.localClippingEnabled = true; gl.domElement.addEventListener("webglcontextlost", () => { if (gl.domElement.isConnected) props.onFail(); }, { once: true }); gl.toneMapping = THREE.NoToneMapping; }}>
      <World {...props} dpr={dpr} setDpr={setDpr} />
    </Canvas>
  );
}

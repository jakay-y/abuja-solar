"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Tier } from "@/lib/device";
import { makeFlow } from "@/three/flow";
import { makeGear, type Gear } from "@/three/gear";
import { hang, type Spots } from "@/three/labels";
import { studioEnv } from "@/three/lit";
import { GEAR_PATH } from "@/three/path";
import { lerp, rig, smooth } from "@/three/rig";
import { sample, type Shot } from "@/three/shots";

type P = [number, number, number];
const SUN: P[] = [[0.62, 2.66, -0.34], [0.62, 2.2, -0.34], [-0.5, 2.2, -0.12], [-0.5, 1.98, -0.05]], STORE: P[] = [[-0.12, 1.1, -0.04], [0.24, 1.1, -0.04], [0.24, 0.06, 0], [0.56, 0.06, 0]], HOME: P[] = [[-0.12, 1.3, -0.04], [0.36, 1.3, -0.3], [1.62, 1.3, -0.3], [2.02, 1.3, -0.02]];
/** Where the labels hang, and when each one shows */
const SPOT: { id: string; at: P; show: (p: number) => number }[] = [
  { id: "panel", at: [-0.62, 3.2, -0.2], show: (p) => smooth(0.02, 0.08, p) * (1 - smooth(0.26, 0.31, p)) + smooth(0.86, 0.91, p) }, { id: "inverter", at: [-0.13, 1.72, 0], show: (p) => smooth(0.31, 0.36, p) * (1 - smooth(0.52, 0.57, p)) },
  { id: "battery", at: [1.34, 0.5, 0.1], show: (p) => smooth(0.56, 0.61, p) * (1 - smooth(0.77, 0.82, p)) + smooth(0.86, 0.91, p) }, { id: "home", at: [2.02, 1.86, 0], show: (p) => smooth(0.87, 0.92, p) },
];
type Props = { tier: Tier; active: boolean; spots: Spots; onReady: () => void; onFail: () => void };

function World({ tier, spots, onReady }: Props) {
  const { gl, scene, camera, size } = useThree();
  const time = useMemo(() => ({ value: 0 }), []), nightU = useMemo(() => ({ value: 0 }), []);
  const flows = useMemo(() => [makeFlow(SUN, 0.1, 0.7, time, nightU), makeFlow(STORE, 0.1, 0.7, time, nightU), makeFlow(HOME, 0.12, 0.7, time, nightU)], [time, nightU]);
  const sun = useRef<THREE.DirectionalLight>(null), sky = useRef<THREE.HemisphereLight>(null), [gear, setGear] = useState<Gear | null>(null);
  const s = useRef({ p: rig.gear, n: 0, frames: 0, shot: { at: 0, pos: [0, 0, 0], look: [0, 0, 0], fov: 32, off: [0, 0] } as Shot });
  useEffect(() => { const env = studioEnv(gl), g = makeGear(tier === "high"); scene.environment = env; const id = requestAnimationFrame(() => setGear(g)); return () => { cancelAnimationFrame(id); scene.environment = null; g.dispose(); env.dispose(); }; }, [gl, tier, scene]);
  useEffect(() => () => flows.forEach((f) => f.dispose()), [flows]);

  useFrame((_, raw) => {
    if (!gear) return;
    const dt = Math.min(raw, 0.05), c = s.current, cam = camera as THREE.PerspectiveCamera; c.p += (rig.gear - c.p) * (1 - Math.exp(-dt * 9)); if (Math.abs(rig.gear - c.p) < 2e-5) c.p = rig.gear;
    const p = c.p; time.value += dt; const n = smooth(0.79, 0.87, p); nightU.value = n;
    const a = size.width / size.height, k = sample(GEAR_PATH, p, c.shot), back = Math.max(1, 1.12 / a);
    cam.position.set(lerp(k.look[0], k.pos[0], back), lerp(k.look[1], k.pos[1], back), lerp(k.look[2], k.pos[2], back)); cam.lookAt(k.look[0], k.look[1], k.look[2]); cam.fov = k.fov; cam.aspect = a; cam.near = 0.2; cam.far = 60; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    gear.set(p, n, time.value); if (sun.current) sun.current.intensity = lerp(2.5, 0.35, n); if (sky.current) sky.current.intensity = lerp(1.15, 0.3, n); scene.environmentIntensity = lerp(0.6, 0.22, n);
    flows[0].set(smooth(0.18, 0.4, p), smooth(0.17, 0.2, p) * (1 - n), 1); flows[1].set(smooth(0.5, 0.64, p), smooth(0.49, 0.52, p), 1); flows[2].set(smooth(0.8, 0.92, p), smooth(0.79, 0.82, p), 1);
    for (const l of SPOT) hang(spots.current?.[l.id], l.at, Math.min(1, l.show(p)), cam, size.width, size.height);
    gl.render(scene, cam); if (c.frames >= 0 && ++c.frames > 3) { c.frames = -1; onReady(); }
  }, 1);
  return <><hemisphereLight ref={sky} args={["#ffffff", "#8e8a84", 1.15]} /><directionalLight ref={sun} position={[-3.4, 6, 4.6]} castShadow={tier === "high"} shadow-mapSize={[2048, 2048]} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={4} shadow-camera-bottom={-2} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={5} />
    {gear ? <primitive object={gear.root} /> : null}{flows.map((f, i) => <primitive key={i} object={f.mesh} />)}</>;
}
export default function GearScene(props: Props) {
  return <Canvas aria-hidden shadows={props.tier === "high"} dpr={[1, props.tier === "high" ? 2 : 1.6]} resize={{ scroll: false, offsetSize: true }} frameloop={props.active ? "always" : "never"} gl={{ antialias: true, alpha: true, powerPreference: "high-performance", stencil: false }} camera={{ fov: 32, position: [-3.4, 2.6, 8.6] }}
    onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12; gl.domElement.addEventListener("webglcontextlost", () => { if (gl.domElement.isConnected) props.onFail(); }, { once: true }); }}><World {...props} /></Canvas>;
}

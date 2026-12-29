import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { lerp, smooth } from "./rig";

/** The equipment, modelled in code. Every part sits in its own group so the scroll can pull it apart and put it back. */
export type Gear = { root: THREE.Group; set: (p: number, night: number, t: number) => void; dispose: () => void };
type V3 = [number, number, number];

export function makeGear(rich: boolean): Gear {
  const trash: { dispose: () => void }[] = [], root = new THREE.Group();
  const mat = (o: THREE.MeshStandardMaterialParameters) => { const m = new THREE.MeshStandardMaterial(o); trash.push(m); return m; };
  const M = {
    white: mat({ color: "#e9eaea", roughness: 0.38 }), dark: mat({ color: "#24272b", roughness: 0.42, metalness: 0.25 }), black: mat({ color: "#121416", roughness: 0.3, metalness: 0.2 }), alu: mat({ color: "#c3c7ca", roughness: 0.28, metalness: 0.9 }), steel: mat({ color: "#8d9297", roughness: 0.4, metalness: 0.75 }),
    cell: mat({ color: "#0f1b33", roughness: 0.18, metalness: 0.55 }), back: mat({ color: "#f2f2ef", roughness: 0.7 }), board: mat({ color: "#1d5a3c", roughness: 0.55 }), copper: mat({ color: "#c98343", roughness: 0.32, metalness: 0.85 }), chip: mat({ color: "#17191c", roughness: 0.5 }), sleeve: mat({ color: "#33548f", roughness: 0.4 }), brass: mat({ color: "#d9b45a", roughness: 0.3, metalness: 0.8 }),
    glass: mat({ color: "#dfeaf2", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.26, depthWrite: false }),
    led: mat({ color: "#0d2a18", emissive: "#2fe07a", emissiveIntensity: 1 }), screen: mat({ color: "#0a1512", emissive: "#2fe07a", emissiveIntensity: 0.25, roughness: 0.2 }), shade: mat({ color: "#e6dcc9", emissive: "#ffb04d", emissiveIntensity: 0, roughness: 0.9, side: THREE.DoubleSide }), bulb: mat({ color: "#fff3da", emissive: "#ffc061", emissiveIntensity: 0.1 }),
  };
  const add = (g: THREE.Group, geo: THREE.BufferGeometry, m: THREE.Material, at: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) => { trash.push(geo); const o = new THREE.Mesh(geo, m); o.position.set(...at); o.rotation.set(...r); o.castShadow = m !== M.glass; o.receiveShadow = true; g.add(o); return o; };
  const box = (g: THREE.Group, m: THREE.Material, s: V3, at: V3 = [0, 0, 0], r = 0.012) => add(g, new RoundedBoxGeometry(...s, 3, Math.min(r, Math.min(...s) * 0.49)), m, at);
  const cyl = (g: THREE.Group, m: THREE.Material, r: number, h: number, at: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], r2 = r) => add(g, new THREE.CylinderGeometry(r2, r, h, 28), m, at, rot);
  const many = (g: THREE.Group, geo: THREE.BufferGeometry, m: THREE.Material, at: V3[], rot: V3 = [0, 0, 0]) => { trash.push(geo); const o = new THREE.InstancedMesh(geo, m, at.length), d = new THREE.Object3D(); at.forEach((p, i) => { d.position.set(...p); d.rotation.set(...rot); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }); o.castShadow = rich; o.receiveShadow = true; o.computeBoundingSphere(); trash.push(o); g.add(o); return o; };
  const sub = (g: THREE.Group, at: V3 = [0, 0, 0]) => { const s = new THREE.Group(); s.position.set(...at); g.add(s); return s; };

  // Solar panel: glass, cells, backing and frame, facing the sun
  const panel = sub(root, [0.05, 2.95, 0]); panel.rotation.set(-1.02, 0, 0);
  const W = 1.9, H = 1.16, glass = sub(panel), cells = sub(panel), backing = sub(panel), frame = sub(panel);
  box(glass, M.glass, [W - 0.05, H - 0.05, 0.012], [0, 0, 0.026], 0.004);
  const grid: V3[] = [], wires: V3[] = []; for (let x = 0; x < 10; x++) for (let y = 0; y < 6; y++) grid.push([(x - 4.5) * 0.181, (y - 2.5) * 0.181, 0.01]);
  many(cells, new RoundedBoxGeometry(0.172, 0.172, 0.008, 2, 0.003), M.cell, grid); for (let x = 0; x < 10; x++) for (const k of [-0.045, 0, 0.045]) wires.push([(x - 4.5) * 0.181 + k, 0, 0.0145]);
  many(cells, new THREE.BoxGeometry(0.0022, 1.08, 0.001), M.alu, wires);
  box(backing, M.back, [W - 0.05, H - 0.05, 0.008], [0, 0, -0.008], 0.003); box(backing, M.black, [0.16, 0.1, 0.03], [0, 0.34, -0.03]);
  for (const s of [-1, 1]) { box(frame, M.alu, [W, 0.028, 0.052], [0, s * (H / 2 - 0.014), 0], 0.004); box(frame, M.alu, [0.028, H, 0.052], [s * (W / 2 - 0.014), 0, 0], 0.004); }

  // Hybrid inverter: cover, circuit board and heat sink
  const inverter = sub(root, [-0.5, 1.5, 0]), sink = sub(inverter), board = sub(inverter), cover = sub(inverter);
  box(sink, M.dark, [0.74, 0.98, 0.05], [0, 0, -0.06], 0.03); many(sink, new THREE.BoxGeometry(0.007, 0.8, 0.075), M.steel, Array.from({ length: 19 }, (_, i): V3 => [-0.306 + i * 0.034, 0.03, -0.12]));
  box(board, M.board, [0.64, 0.84, 0.014], [0, 0.02, 0], 0.006); const caps: V3[] = [[-0.2, 0.3, 0.075], [-0.1, 0.3, 0.075], [0, 0.3, 0.075], [-0.2, 0.19, 0.075], [-0.1, 0.19, 0.075], [0, 0.19, 0.075]];
  many(board, new THREE.CylinderGeometry(0.04, 0.04, 0.13, 24), M.sleeve, caps, [Math.PI / 2, 0, 0]); many(board, new THREE.CylinderGeometry(0.034, 0.034, 0.004, 24), M.alu, caps.map(([x, y]): V3 => [x, y, 0.142]), [Math.PI / 2, 0, 0]);
  for (const [x, y] of [[0.19, 0.26], [0.19, 0.04]]) { add(board, new THREE.TorusGeometry(0.068, 0.03, 14, 36), M.copper, [x, y, 0.045]); add(board, new THREE.TorusGeometry(0.068, 0.034, 8, 36, 1.2), M.black, [x, y, 0.045]); }
  box(board, M.steel, [0.2, 0.17, 0.05], [-0.15, 0, 0.03]); many(board, new THREE.BoxGeometry(0.18, 0.006, 0.05), M.alu, Array.from({ length: 7 }, (_, i): V3 => [-0.15, -0.065 + i * 0.022, 0.07]));
  many(board, new RoundedBoxGeometry(0.075, 0.075, 0.018, 2, 0.004), M.chip, [[-0.21, -0.2, 0.016], [-0.1, -0.2, 0.016], [0.03, -0.17, 0.016], [0.2, -0.16, 0.016]]); many(board, new RoundedBoxGeometry(0.062, 0.05, 0.06, 2, 0.006), M.brass, Array.from({ length: 7 }, (_, i): V3 => [-0.24 + i * 0.08, -0.34, 0.035]));
  box(cover, M.white, [0.74, 0.98, 0.17], [0, 0, 0.1], 0.05); box(cover, M.dark, [0.52, 0.3, 0.012], [0, 0.22, 0.186], 0.006); box(cover, M.screen, [0.32, 0.16, 0.006], [-0.06, 0.23, 0.194], 0.003); for (let i = 0; i < 3; i++) cyl(cover, M.steel, 0.014, 0.01, [0.19, 0.285 - i * 0.055, 0.194], [Math.PI / 2, 0, 0]);
  box(cover, M.led, [0.24, 0.012, 0.006], [0, -0.06, 0.187], 0.003); many(cover, new THREE.BoxGeometry(0.46, 0.007, 0.006), M.dark, Array.from({ length: 9 }, (_, i): V3 => [0, -0.2 - i * 0.024, 0.186])); many(sink, new THREE.CylinderGeometry(0.02, 0.02, 0.07, 16), M.dark, [-0.2, -0.1, 0, 0.1, 0.2].map((x): V3 => [x, -0.52, -0.03]));

  // Lithium battery: a tower of four modules, each with cells behind its cover
  const battery = sub(root, [0.95, 0, 0]), X = 0.78, D = 0.4, mods: { g: THREE.Group; face: THREE.Group; led: THREE.MeshStandardMaterial }[] = [];
  box(battery, M.dark, [X + 0.02, 0.09, D + 0.02], [0, 0.045, 0], 0.02);
  for (let i = 0; i < 4; i++) {
    const g = sub(battery), face = sub(g), led = M.led.clone(); trash.push(led); box(g, M.dark, [X - 0.02, 0.27, 0.06], [0, 0.15, -0.16], 0.02); box(g, M.white, [X, 0.03, D], [0, 0.017, 0], 0.012);
    const row: V3[] = [], pins: V3[] = [], bars: V3[] = []; for (let k = 0; k < 8; k++) { row.push([-0.318 + k * 0.091, 0.135, 0]); pins.push([-0.318 + k * 0.091, 0.253, -0.05], [-0.318 + k * 0.091, 0.253, 0.09]); if (k < 7) bars.push([-0.272 + k * 0.091, 0.259, k % 2 ? 0.09 : -0.05]); }
    many(g, new RoundedBoxGeometry(0.08, 0.205, 0.27, 3, 0.008), M.sleeve, row); many(g, new THREE.CylinderGeometry(0.013, 0.013, 0.016, 14), M.alu, pins); many(g, new RoundedBoxGeometry(0.105, 0.006, 0.03, 2, 0.002), M.copper, bars);
    box(face, M.white, [X, 0.275, 0.05], [0, 0.165, D / 2 - 0.02], 0.022); for (const s of [-1, 1]) box(face, M.white, [0.018, 0.275, D - 0.03], [s * (X / 2 - 0.009), 0.165, -0.01], 0.008); box(face, led, [0.12, 0.012, 0.006], [-0.26, 0.2, D / 2 + 0.006], 0.003);
    mods.push({ g, face, led });
  }
  const cap = sub(battery); box(cap, M.dark, [X, 0.15, D], [0, 0.075, 0], 0.035); box(cap, M.screen, [0.26, 0.05, 0.006], [0, 0.08, D / 2 + 0.001], 0.003);

  // A lamp stands for the house
  const lamp = sub(root, [2.02, 0, 0]); cyl(lamp, M.dark, 0.19, 0.03, [0, 0.015, 0]); cyl(lamp, M.dark, 0.014, 1.6, [0, 0.81, 0]); add(lamp, new THREE.CylinderGeometry(0.17, 0.3, 0.3, 48, 1, true), M.shade, [0, 1.68, 0]); add(lamp, new THREE.SphereGeometry(0.085, 28, 20), M.bulb, [0, 1.6, 0]).castShadow = false;
  const glow = new THREE.PointLight("#ffb457", 0, 6, 1.6); glow.position.set(2.02, 1.5, 0.12); root.add(glow);

  // Soft shadow on the floor
  const floor = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uA: { value: 0.3 } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 u;uniform float uA;float b(vec2 c,vec2 s){vec2 d=abs(u*vec2(6.,3.)-c)/s;return exp(-dot(d,d));}void main(){float a=b(vec2(3.95,1.5),vec2(.62,.42))+.55*b(vec2(5.02,1.5),vec2(.3,.26))+.28*b(vec2(2.5,1.5),vec2(.75,.5));gl_FragColor=vec4(.05,.06,.08,min(a,1.)*uA);}" }); trash.push(floor);
  const fg = new THREE.PlaneGeometry(6, 3); trash.push(fg); const fm = new THREE.Mesh(fg, floor); fm.rotation.x = -Math.PI / 2; root.add(fm);

  return { root, dispose: () => trash.forEach((d) => d.dispose()), set: (p, night, t) => {
    // Each piece opens as its step arrives and closes again as the next one takes over
    const a = smooth(0.03, 0.15, p) * (1 - smooth(0.24, 0.34, p)), b = smooth(0.29, 0.4, p) * (1 - smooth(0.5, 0.6, p)), c = smooth(0.54, 0.65, p) * (1 - smooth(0.76, 0.87, p));
    glass.position.z = 0.52 * a; cells.position.z = 0.24 * a; backing.position.z = -0.26 * a; panel.rotation.z = lerp(-0.1, 0.06, p); panel.position.y = 2.95 + 0.12 * a;
    cover.position.set(-0.86 * b, -0.06 * b, 0.42 * b); cover.rotation.y = 0.42 * b; board.position.z = 0.02 + 0.4 * b; sink.position.z = -0.12 * b;
    mods.forEach(({ g, face, led }, i) => { g.position.y = 0.09 + i * (0.305 + 0.15 * c); const k = smooth(i * 0.12, i * 0.12 + 0.64, c); face.position.set(-0.5 * k, 0, 0.34 * k); const full = smooth(0.56 + i * 0.05, 0.6 + i * 0.05, p); led.emissiveIntensity = 0.12 + 1.5 * full * (night > 0.5 && i === 3 ? 0.5 + 0.5 * Math.sin(t * 2.4) : 1); });
    cap.position.y = 0.09 + 4 * (0.305 + 0.15 * c); M.bulb.emissiveIntensity = 0.1 + 2.6 * smooth(0.84, 0.92, p); M.shade.emissiveIntensity = 0.75 * smooth(0.84, 0.92, p); glow.intensity = 9 * smooth(0.84, 0.92, p); floor.uniforms.uA.value = lerp(0.34, 0.6, night);
    M.screen.emissiveIntensity = 0.13 + 0.4 * night;
  } };
}

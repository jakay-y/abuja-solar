import * as THREE from "three";
type P = [number, number, number];
/** Routes the electricity takes, in site metres */
export const ROUTES: Record<"sun" | "store" | "home" | "bed" | "grid", P[]> = {
  sun: [[0.5, 7.86, 1.4], [6.05, 7.86, 1.4], [6.05, 6.5, 0.8], [6.05, 2.56, 0.8]],
  store: [[6.38, 1.7, 0.735], [6.62, 1.7, 0.735], [6.62, 1.95, 0.735], [7.18, 1.95, 0.79], [7.18, 1.78, 0.81]],
  home: [[5.72, 1.16, 0.7], [5.72, 3.02, 0.7], [5.29, 3.02, 0.7], [4.55, 3.02, -0.7], [4.05, 3.02, -0.7], [4.05, 2.15, -0.7]],
  bed: [[5.72, 3.02, 0.7], [5.72, 3.36, 0.7], [3.73, 3.36, -1.2], [3.73, 4.08, -1.3]],
  grid: [[13.62, 5.6, -1.2], [13.62, 0.1, -1.2], [13.62, 0.1, 1.3], [8.3, 0.1, 1.3], [8.3, 0.82, 1.3], [5.95, 0.82, 0.76]],
};
const rounded = (pts: P[], r: number) => {
  const v = pts.map((p) => new THREE.Vector3(...p)), out = [v[0]];
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i - 1].clone().sub(v[i]), b = v[i + 1].clone().sub(v[i]), d = Math.min(r, a.length() / 2, b.length() / 2), s = v[i].clone().addScaledVector(a.normalize(), d), e = v[i].clone().addScaledVector(b.normalize(), d);
    for (let k = 0; k <= 6; k++) { const t = k / 6; out.push(s.clone().multiplyScalar((1 - t) ** 2).addScaledVector(v[i], 2 * t * (1 - t)).addScaledVector(e, t * t)); }
  }
  out.push(v[v.length - 1]); return out;
};
export type Flow = { mesh: THREE.Group; set: (draw: number, alpha: number, live: number) => void; dispose: () => void };
/** A thin line that keeps the same width on screen, draws itself on, and carries small moving pulses */
export function makeFlow(pts: P[], radius: number, speed: number, time: { value: number }, night: { value: number }): Flow {
  const c = rounded(pts, radius), n = c.length, SEG = 6, pos: number[] = [], nor: number[] = [], len: number[] = [], idx: number[] = []; let L = 0;
  const up = new THREE.Vector3(0, 1, 0), t = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    if (i) L += c[i].distanceTo(c[i - 1]);
    t.subVectors(c[Math.min(n - 1, i + 1)], c[Math.max(0, i - 1)]).normalize(); u.crossVectors(t, Math.abs(t.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : up).normalize(); w.crossVectors(t, u);
    for (let j = 0; j < SEG; j++) { const a = (j / SEG) * Math.PI * 2; pos.push(c[i].x, c[i].y, c[i].z); nor.push(...u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)).toArray()); len.push(L); if (i < n - 1) { const p = i * SEG + j, q = i * SEG + ((j + 1) % SEG); idx.push(p, q, p + SEG, q, q + SEG, p + SEG); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("len", new THREE.Float32BufferAttribute(len, 1)); g.setIndex(idx); g.computeBoundingSphere();
  const U = { uDraw: { value: 0 }, uAlpha: { value: 0 }, uLive: { value: 1 }, uTime: time, uNight: night, uLen: { value: L }, uSpeed: { value: speed } };
  const make = (depth: boolean) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: depth, side: THREE.DoubleSide, uniforms: { ...U, uX: { value: depth ? 1 : 0.5 } },
    vertexShader: `attribute float len;varying float vL;varying float vD;uniform float uTime,uSpeed,uLive;void main(){vL=len;vec4 m=modelViewMatrix*vec4(position,1.);float d=-m.z;vD=d;
      m.xyz+=normalMatrix*normal*d/projectionMatrix[1][1]*.0032;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying float vL;varying float vD;uniform float uDraw,uAlpha,uLive,uTime,uNight,uLen,uSpeed,uX;void main(){if(vL>uDraw*uLen)discard;
      float gap=clamp(vD*.075,.42,3.2);float k=fract(vL/gap-uTime*uSpeed);float pulse=smoothstep(.55,.97,k)*smoothstep(1.,.985,k);
      vec3 live=mix(vec3(.045,.50,.17),vec3(.16,.95,.42),uNight);vec3 hot=mix(vec3(.30,.95,.42),vec3(.85,1.,.85),uNight);vec3 dead=mix(vec3(.45),vec3(.20,.22,.27),uNight);
      if(uLive<.5&&fract(vL/gap*2.5)>.55)discard;
      gl_FragColor=vec4(mix(dead,mix(live,hot,pulse),uLive),uAlpha*uX);
      #include <colorspace_fragment>
      }` });
  const ms = [make(true), make(false)], mesh = new THREE.Group(); ms.forEach((m, i) => { const o = new THREE.Mesh(g, m); o.renderOrder = 5 + i; o.frustumCulled = false; mesh.add(o); });
  return { mesh, set: (d, a, l) => { U.uDraw.value = d; U.uAlpha.value = a; U.uLive.value = l; mesh.visible = a > 0.01 && d > 0; }, dispose: () => { g.dispose(); ms.forEach((m) => m.dispose()); } };
}

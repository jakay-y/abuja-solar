import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { asset } from "@/lib/asset";
import type { Tier } from "@/lib/device";

/**
 * The house is modelled and lit offline by a path tracer (see /studio). Every surface carries two baked
 * light maps, one for the daylight studio and one for its own lamps, so the browser only blends two
 * pictures of real light. That is what makes it look photographed and still run on a phone.
 */
type Look = { map?: string; bump?: string; rep?: number; col?: string; rough: number; metal?: number; env?: number; depth?: number };
const LOOKS: Record<string, Look> = {
  plaster: { map: "plaster", bump: "plaster_b", rough: 0.9, depth: 0.12 }, inner: { col: "#efe9df", rough: 0.92 },
  timber: { map: "timber", bump: "timber_b", rough: 0.55, depth: 0.7 }, oak: { map: "oak", rough: 0.5 }, floor: { map: "floor", rough: 0.4 },
  stone: { map: "stone", bump: "stone_b", rough: 0.88, depth: 1.5 }, concrete: { map: "concrete", bump: "concrete_b", rough: 0.82, depth: 0.4 }, paving: { map: "paving", bump: "paving_b", rough: 0.85, depth: 0.8 },
  roof: { col: "#2b2d30", rough: 0.42, metal: 0.4 }, black: { col: "#1c1d1f", rough: 0.42, metal: 0.2 }, alu: { col: "#b9bcbf", rough: 0.32, metal: 0.85 }, steel: { col: "#8c9196", rough: 0.45, metal: 0.6 },
  panel: { map: "panel", rough: 0.14, env: 1.1 }, white: { col: "#f1f1ee", rough: 0.33 }, casing: { col: "#e9eaea", rough: 0.36 }, graphite: { col: "#2d3034", rough: 0.4 }, porcelain: { col: "#d9d4c8", rough: 0.18 },
  fabric: { map: "fabric", rough: 0.95 }, linen: { col: "#e9e2d5", rough: 0.95 }, rug: { map: "rug", rough: 1 }, ochre: { col: "#b9782a", rough: 0.9 }, clay: { col: "#8f4f35", rough: 0.8 }, curtain: { col: "#d8cdbb", rough: 0.95 },
  genset: { col: "#596159", rough: 0.45, metal: 0.2 }, paint: { col: "#30383d", rough: 0.2, metal: 0.4, env: 1.3 }, carglass: { col: "#0b0e10", rough: 0.05, env: 1.2 }, rubber: { col: "#141516", rough: 0.85 }, tv: { col: "#0c0f12", rough: 0.12 }, soil: { col: "#3a2e24", rough: 1 },
};
export const makeUniforms = () => ({
  uDay: { value: new THREE.Color(1, 1, 1) }, uLamp: { value: 0 }, uTime: { value: 0 }, uLevel: { value: 0 }, uBg: { value: new THREE.Color("#ecebe8") }, uSun: { value: new THREE.Vector3(-0.46, 0.7, 0.54).normalize() }, uPulse: { value: 1 },
});
export type U = ReturnType<typeof makeUniforms>;

/** A softbox studio for reflections */
export function studioEnv(gl: THREE.WebGLRenderer) {
  const sc = new THREE.Scene(), g = new THREE.SphereGeometry(10, 32, 24);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 d;void main(){vec3 n=normalize(d);float s=smoothstep(-.15,.75,n.y);vec3 c=mix(vec3(.46,.44,.42),vec3(.86,.87,.9),s);
      float box=smoothstep(.10,.0,abs(n.y-.62)-.12)*smoothstep(.25,.0,abs(atan(n.x,n.z)+.7)-.35);float strip=smoothstep(.05,.0,abs(n.y-.35)-.05)*smoothstep(.2,.0,abs(atan(n.x,n.z)-1.2)-.5);
      gl_FragColor=vec4(c+box*3.+strip*1.4,1.);}` });
  sc.add(new THREE.Mesh(g, m));
  const p = new THREE.PMREMGenerator(gl), rt = p.fromScene(sc, 0.015); p.dispose(); g.dispose(); m.dispose();
  return rt.texture;
}

function lit(look: Look, day: THREE.Texture, night: THREE.Texture, max: [number, number], u: U, tex: (n: string, data?: boolean) => THREE.Texture, clip: THREE.Plane[] | null, bumps: boolean) {
  const m = new THREE.MeshStandardMaterial({ color: look.col ?? "#ffffff", map: look.map ? tex(look.map) : null, roughness: look.rough, metalness: look.metal ?? 0, lightMap: day, clippingPlanes: clip });
  if (bumps && look.bump) { m.bumpMap = tex(look.bump, true); m.bumpScale = (look.depth ?? 1) * 3; }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uNight: { value: night }, uMax: { value: new THREE.Vector2(...max) }, uEnv: { value: look.env ?? 1 }, uDay: u.uDay, uLamp: u.uLamp, uSun: u.uSun });
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uNight;uniform vec2 uMax;uniform vec3 uDay,uSun;uniform float uLamp,uEnv;")
      .replace("#include <lights_fragment_maps>", `
        vec3 dayL = texture2D(lightMap, vLightMapUv).rgb, lampL = texture2D(uNight, vLightMapUv).rgb;
        dayL *= dayL * uMax.x * uDay; lampL *= lampL * uMax.y * uLamp;
        #ifdef USE_BUMPMAP
          // The bake is too coarse for grain and mortar, so let the surface tilt shade it
          dayL *= clamp(1. + 1.1 * dot(normal - nonPerturbedNormal, normalize((viewMatrix * vec4(uSun, 0.)).xyz)), .35, 1.5);
        #endif
        vec3 got = dayL + lampL;
        irradiance += got * PI;
        #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
          radiance += getIBLRadiance(geometryViewDir, geometryNormal, material.roughness) * min(got * 1.05, vec3(1.15)) * uEnv;
        #endif`);
  };
  m.customProgramCacheKey = () => "lit" + (bumps && look.bump ? 1 : 0);
  return m;
}

const glass = (u: U, clip: THREE.Plane[] | null) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, clipping: !!clip, clippingPlanes: clip, uniforms: { uDay: u.uDay, uLamp: u.uLamp },
  vertexShader: `#include <common>\n#include <clipping_planes_pars_vertex>\nvarying vec3 vN,vP;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
    #include <clipping_planes_vertex>
    }`,
  fragmentShader: `#include <common>\n#include <clipping_planes_pars_fragment>\nvarying vec3 vN,vP;uniform vec3 uDay;uniform float uLamp;void main(){
    #include <clipping_planes_fragment>
    vec3 v=normalize(cameraPosition-vP),n=normalize(vN);if(dot(n,v)<0.)n=-n;float f=.13+.87*pow(1.-dot(n,v),5.);vec3 r=reflect(-v,n);
    float sky=smoothstep(-.1,.7,r.y+.10*sin(r.x*5.+vP.y*.25));vec3 c=mix(vec3(.5,.49,.47),vec3(.95,.97,1.),sky)*uDay;
    float a=f+.10;gl_FragColor=vec4(c*f/a,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,
});

const foliage = (u: U, sway: boolean, bark: boolean) => new THREE.ShaderMaterial({
  side: bark ? THREE.FrontSide : THREE.DoubleSide, uniforms: { uDay: u.uDay, uLamp: u.uLamp, uTime: u.uTime }, defines: sway && !bark ? { SWAY: 1 } : {},
  vertexShader: `attribute vec4 color;varying vec3 vC;varying float vY;uniform float uTime;void main(){vC=color.rgb*color.rgb;vec4 w=modelMatrix*vec4(position,1.);vY=w.y;
    #ifdef SWAY
      float k=smoothstep(1.5,9.,w.y);w.xyz+=vec3(sin(uTime*.9+w.x*.6+w.y*.5),sin(uTime*1.6+w.z*2.+w.x*3.)*.35,cos(uTime*.8+w.z*.7))*.045*k;
    #endif
    gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `varying vec3 vC;varying float vY;uniform vec3 uDay;uniform float uLamp;void main(){vec3 c=vC*${bark ? "1.1" : "vec3(1.3,1.22,1.25)"};gl_FragColor=vec4(c*uDay+vC*vec3(1.,.62,.3)*uLamp*.5*smoothstep(5.,0.,vY),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,
});

export type House = { root: THREE.Group; front: THREE.Group; env: THREE.Texture; dispose: () => void };

export async function loadHouse(gl: THREE.WebGLRenderer, tier: Tier, u: U): Promise<House> {
  const high = tier === "high", tag = high ? "" : "-s", trash: { dispose: () => void }[] = [];
  const imgs = new THREE.TextureLoader(), aniso = Math.min(high ? 8 : 4, gl.capabilities.getMaxAnisotropy());
  const cache = new Map<string, THREE.Texture>();
  const waits: Promise<unknown>[] = [];
  const load = (url: string, setup: (t: THREE.Texture) => void) => {
    const hit = cache.get(url); if (hit) return hit;
    let done!: () => void, fail!: (e: unknown) => void; waits.push(new Promise<void>((r, j) => { done = r; fail = j; }));
    const t = imgs.load(asset(url), () => done(), undefined, fail); t.flipY = false; t.anisotropy = aniso; setup(t); cache.set(url, t); trash.push(t); return t;
  };
  const tex = (n: string, data = false) => load(`/house/tex/${n}.webp`, (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; if (!data) t.colorSpace = THREE.SRGBColorSpace; });
  const light = (g: string, m: string) => load(`/house/${g}-${m}${tag}.webp`, (t) => { t.channel = 1; });
  const [gltf, max] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(asset("/house/house.glb")),
    fetch(asset("/house/light.json")).then((r) => r.json() as Promise<Record<string, number>>),
  ]);
  const root = new THREE.Group(), front = new THREE.Group(); root.add(front);
  const env = studioEnv(gl), clip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.004)];
  const meshes: THREE.Mesh[] = []; gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh); });
  for (const src of meshes) {
    const mat = (src.material as THREE.Material).name; let g: THREE.Object3D | null = src, name = "";
    while (g && !name) { const hit = /^(shell|frontglass|front|rooms|power|site|glass|glow|leaf)/.exec(g.name); if (hit && !(g.parent && /^(shell|frontglass|front|rooms|power|site|glass|glow|leaf)/.test(g.parent.name))) name = hit[1]; g = g.parent; }
    let m: THREE.Material;
    if (name === "glass" || name === "frontglass") m = glass(u, name === "frontglass" ? clip : null);
    else if (name === "glow") m = new THREE.ShaderMaterial({ uniforms: { uLamp: u.uLamp, uLevel: u.uLevel, uPulse: u.uPulse }, vertexShader: "varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
      fragmentShader: `varying vec3 vP;uniform float uLamp,uLevel,uPulse;void main(){${mat === "led" ? "float on=vP.x<6.6?uPulse:smoothstep(-.02,.05,uLevel-(vP.y-.45)/1.2);vec3 c=mix(vec3(.30,.32,.31),vec3(.12,1.,.42),on);" : "vec3 c=mix(vec3(.72,.7,.66),vec3(2.2,1.5,.85),clamp(uLamp,0.,1.));"}gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
    else if (name === "leaf") {
      m = foliage(u, high, mat === "bark");
    } else {
      if (!LOOKS[mat]) console.warn("no look for", name, mat);
      const d = light(name, "day"), n = light(name, "night");
      const s = lit(LOOKS[mat] ?? LOOKS.plaster, d, n, [max[`${name}-day`], max[`${name}-night`]], u, tex, name === "front" ? clip : null, high); s.envMap = env; if (mat === "panel") { s.polygonOffset = true; s.polygonOffsetFactor = -2; s.polygonOffsetUnits = -8; } if (mat === "curtain") s.side = THREE.DoubleSide; m = s;
    }
    const mesh = new THREE.Mesh(src.geometry, m); mesh.matrixAutoUpdate = false; mesh.matrix.copy(src.matrixWorld); (name.startsWith("front") ? front : root).add(mesh); trash.push(m, src.geometry);
    if (name.endsWith("glass")) mesh.renderOrder = 2;
  }
  // The studio floor: the page colour, with only the baked shadow and lamp glow on it
  const fd = light("floor", "day"), fn = light("floor", "night");
  const fg = new THREE.PlaneGeometry(56, 44).rotateX(-Math.PI / 2).translate(2, 0, 0);
  const fm = new THREE.ShaderMaterial({ uniforms: { d: { value: fd }, n: { value: fn }, uMax: { value: new THREE.Vector2(max["floor-day"], max["floor-night"]) }, uBg: u.uBg, uLamp: u.uLamp }, vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 vU;uniform sampler2D d,n;uniform vec2 uMax;uniform vec3 uBg;uniform float uLamp;void main(){vec2 u=vec2(vU.x,1.-vU.y);vec3 a=texture2D(d,u).rgb,b=texture2D(n,u).rgb;a*=a*uMax.x;b*=b*uMax.y;
      vec2 e=smoothstep(vec2(0.),vec2(.16),vU)*smoothstep(vec2(0.),vec2(.16),1.-vU);float k=e.x*e.y;float s=min(dot(a,vec3(.333))/FLOOR_REF,1.);s=pow(s,1.25);
      gl_FragColor=vec4(uBg*mix(1.,s,k)+b*uLamp*k*vec3(.62,.6,.58),1.);
      #include <colorspace_fragment>
      }`.replace("FLOOR_REF", (max["floor-ref"] ?? 1.14).toFixed(3)) });
  const floor = new THREE.Mesh(fg, fm); floor.renderOrder = -1; root.add(floor); trash.push(fg, fm, env);
  await Promise.all(waits);
  // One upload per frame, so scrolling stays smooth while the house arrives
  for (const t of cache.values()) { gl.initTexture(t); await new Promise((r) => setTimeout(r, 16)); }
  return { root, front, env, dispose: () => trash.forEach((t) => t.dispose()) };
}

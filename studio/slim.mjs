// Drops what the page never reads (leaf normals, unused texture coordinates) and thins the crowns, then compresses.
import { NodeIO } from "@gltf-transform/core"; import { ALL_EXTENSIONS } from "@gltf-transform/extensions"; import { weld, prune, meshopt } from "@gltf-transform/functions"; import { MeshoptEncoder, MeshoptDecoder } from "meshoptimizer";
await MeshoptEncoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });
const [, , src, out] = process.argv, d = await io.read(src), MAPPED = new Set("plaster timber oak floor stone concrete paving panel fabric rug".split(" ")); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  const n = p.getMaterial().getName(), g = m.getName();
  if (n === "panel") { // lift the glass 8 mm clear of its frame, or the two flicker at a distance
    const a = p.getAttribute("POSITION"), P = a.getArray(), N = p.getAttribute("NORMAL").getArray(); for (let i = 0; i < P.length; i++) P[i] += N[i] * 0.008; a.setArray(P);
  }
  if (g === "leaf" || g === "glow") p.setAttribute("NORMAL", null);
  if (!MAPPED.has(n) || g === "leaf") p.setAttribute("TEXCOORD_0", null);
  if (g === "leaf" && (n === "leaf" || n === "leaf2")) { // two triangles a leaf: keep 58%, and grow those a little
    const ix = p.getIndices().getArray(), pos = p.getAttribute("POSITION"), P = pos.getArray(), keep = [], K = 0.58, G = 1.22;
    for (let i = 0; i < ix.length; i += 6) { if (rnd() > K) continue; const v = [...new Set(ix.slice(i, i + 6))], b = ix[i] * 3, o = [P[b], P[b + 1], P[b + 2]]; for (const q of v) for (let k = 0; k < 3; k++) P[q * 3 + k] = o[k] + (P[q * 3 + k] - o[k]) * G; keep.push(...ix.slice(i, i + 6)); }
    p.getIndices().setArray(new Uint32Array(keep)); pos.setArray(P);
  }
}
await d.transform(weld(), prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: "high", quantizePosition: 14, quantizeNormal: 8, quantizeColor: 8 })); await io.write(out, d);

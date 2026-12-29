export type Tier = "still" | "low" | "high";

/** Decides how much 3D a device gets. "still" means a pre-rendered picture and no WebGL at all. */
export function detectTier(): Tier {
  const forced = new URLSearchParams(window.location.search).get("tier");
  if (forced === "still" || forced === "low" || forced === "high") return forced;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  const mem = nav.deviceMemory ?? 8, cores = nav.hardwareConcurrency ?? 4;
  if (nav.connection?.saveData || /2g/.test(nav.connection?.effectiveType ?? "") || mem <= 1 || cores <= 2) return "still";
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return "still";
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  return coarse || mem < 8 || cores < 8 ? "low" : "high";
}

export const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

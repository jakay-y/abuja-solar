"""Denoise the bakes and write what the site loads: light maps, a compact GLB and the colour textures."""
import sys, os, json, numpy as np, cv2; from PIL import Image; import ctypes, glob; [ctypes.CDLL(f, ctypes.RTLD_GLOBAL) for f in glob.glob(os.path.dirname(np.__file__) + "/../pyoidn/oidn/lib/libtbb.so.12*")[:1]]; import oidn
B, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True); meta = {}
if len(sys.argv) < 4:
    # One process per map: the denoiser keeps its memory until the process ends
    import subprocess
    if os.path.exists(f"{OUT}/light.json"): os.remove(f"{OUT}/light.json")
    for g in ("shell", "front", "rooms", "power", "site", "floor"):
        for m in ("day", "night"): subprocess.run([sys.executable, __file__, B, OUT, g, m], check=True)
    print(open(f"{OUT}/light.json").read()); sys.exit()
def denoise(rgb):
    d = oidn.NewDevice(); oidn.CommitDevice(d); f = oidn.NewFilter(d, "RTLightmap"); r = np.zeros_like(rgb); oidn.SetSharedFilterImage(f, "color", rgb, oidn.FORMAT_FLOAT3, rgb.shape[1], rgb.shape[0]); oidn.SetSharedFilterImage(f, "output", r, oidn.FORMAT_FLOAT3, rgb.shape[1], rgb.shape[0]); oidn.CommitFilter(f); oidn.ExecuteFilter(f); return r
def fill(rgb, a, it=24):
    """Bleed colour past island edges so mip-maps never pick up black"""
    a = (a > .5).astype("f"); c = rgb * a[..., None]; k = np.ones((3, 3), "f")
    for _ in range(it):
        n = cv2.filter2D(a, -1, k, borderType=0); s = cv2.filter2D(c, -1, k, borderType=0); g = (a < .5) & (n > 0); c[g] = s[g] / n[g][:, None]; a[g] = 1
    c[a < .5] = c[a > .5].mean(0); return c
for g in sys.argv[3:4]:
    for m in sys.argv[4:5]:
        p = f"{B}/{g}-{m}.npy"
        if not os.path.exists(p): print("missing", g, m); continue
        x = np.load(p).astype("f")[::-1].copy(); rgb, a = np.nan_to_num(x[..., :3]), x[..., 3]; cap = 2.2 if m == "day" else 6; rgb = np.minimum(rgb, cap)
        rgb = denoise(np.ascontiguousarray(fill(rgb, a) if g != "floor" else rgb)); rgb = np.clip(rgb, 0, cap); M = float(np.percentile(rgb[a > .5], 99.8)); meta[f"{g}-{m}"] = round(M, 4)
        for sz, tag in ((x.shape[0], ""), (x.shape[0] // 2, "-s")):
            q = rgb if tag == "" else cv2.resize(rgb, (sz, sz), interpolation=cv2.INTER_AREA); Image.fromarray((np.sqrt(np.clip(q / M, 0, 1)) * 255 + .5).astype("uint8")).save(f"{OUT}/{g}-{m}{tag}.webp", quality=88, method=6)
old = json.load(open(f"{OUT}/light.json")) if os.path.exists(f"{OUT}/light.json") else {}
json.dump({**old, **meta}, open(f"{OUT}/light.json", "w"))

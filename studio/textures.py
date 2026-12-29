"""Tileable material textures, shared by the Cycles bake and the live site."""
import numpy as np, sys, os
from scipy.ndimage import gaussian_filter as gf
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tex")
rng = np.random.default_rng(7)
def n(s, sig, seed=None):
    r = (np.random.default_rng(seed) if seed is not None else rng).standard_normal((s, s))
    a = gf(r, sig, mode="wrap"); a -= a.min(); return a / a.max()
def fbm(s, base, o=5, seed=1): 
    a = sum(n(s, base / 2**i, seed + i) * 0.55**i for i in range(o)); a -= a.min(); return a / a.max()
def hexc(h): return np.array([int(h[i:i+2], 16) for i in (1, 3, 5)]) / 255
def mix(a, b, t): return hexc(a) * (1 - t[..., None]) + hexc(b) * t[..., None]
def save(name, a, q=90):
    a = np.clip(a, 0, 1); Image.fromarray((a * 255 + .5).astype("uint8")).save(f"{OUT}/{name}.jpg", quality=q, subsampling=0)
S = 1024
yy, xx = np.mgrid[0:S, 0:S]

def boards(name, cols, a, b, gap, seed, S=S):
    """Vertical boards, each with its own cut of grain"""
    alb = np.zeros((S, S, 3)); hgt = np.ones((S, S)); w = S // cols; r = np.random.default_rng(seed)
    for i in range(cols):
        g = gf(r.standard_normal((S, w * 2)), (46, 1.1), mode="wrap"); g = (g - g.min()) / np.ptp(g)
        f = gf(r.standard_normal((S, w * 2)), (9, .5), mode="wrap"); f = (f - f.min()) / np.ptp(f)
        ring = gf(r.standard_normal((S, w * 2)), (120, 9), mode="wrap") * 260
        t = (.5 + .5 * np.sin(ring * 5 + np.linspace(0, 9, w * 2)[None])) * .45 + g * .4 + f * .15
        t = np.clip((t - .5) * 1.1 + .5 + r.uniform(-.2, .2), 0, 1)[:, :w]
        alb[:, i*w:(i+1)*w] = mix(a, b, t); hgt[:, i*w:(i+1)*w] = .82 + .16 * f[:, :w]
        k = max(1, gap)
        for e, d in ((i*w, 1), ((i+1)*w - 1, -1)):
            for q in range(k): alb[:, e + d*q] *= .16 + .5 * q / k; hgt[:, e + d*q] = q / k * .5
    save(name, alb); save(name + "_b", hgt)
boards("timber", 7, "#5a3a22", "#a87548", 5, 3)
boards("floor", 6, "#8a6748", "#c39f78", 1, 11)
boards("oak", 1, "#a3794f", "#cba57a", 0, 21, 512)

m = fbm(S, 60, 4, 3); g = n(S, .8, 40); trowel = gf(np.random.default_rng(4).standard_normal((S, S)), (5, 26), mode="wrap"); trowel = (trowel - trowel.min()) / np.ptp(trowel)
save("plaster", mix("#e4ddd1", "#f0eae0", m * .7 + g * .3)); save("plaster_b", .5 + (g - .5) * .5 + (trowel - .5) * .5)
save("concrete", mix("#a49f97", "#c6c1b8", fbm(S, 44, 5, 60) * .8 + g * .2) * (1 - .35 * (n(S, 2.2, 61) > .83))[..., None]); save("concrete_b", .6 + (g - .5) * .5 - .5 * (n(S, 2.2, 61) > .83))

# Split-face stone in long courses
alb = np.zeros((S, S, 3)); h = np.zeros((S, S)); r = np.random.default_rng(5); rows = 16; rh = S // rows; det = fbm(S, 14, 5, 70); fine = n(S, 1, 71)
for j in range(rows):
    cuts = np.sort(r.choice(np.arange(60, S - 60, 34), 5, replace=False)); cuts = np.concatenate([[0], cuts, [S]])
    for a, b in zip(cuts[:-1], cuts[1:]):
        sl = (slice(j*rh, (j+1)*rh), slice(a, b)); t = np.clip(det[sl] * .7 + fine[sl] * .25 + r.uniform(-.28, .28), 0, 1)
        alb[sl] = mix(["#8d7a63", "#7d7265", "#97846a", "#86796c"][r.integers(4)], ["#c9b698", "#b9aea0", "#d3c3a6", "#bfb09a"][r.integers(4)], t)
        ed = np.minimum(np.minimum(yy[sl] - j*rh, (j+1)*rh - 1 - yy[sl]), np.minimum(xx[sl] - a, b - 1 - xx[sl])); e = np.clip(ed / 5, 0, 1)
        alb[sl] *= (.35 + .65 * e)[..., None]; h[sl] = e * (.45 + r.uniform(0, .35) + det[sl] * .2)
save("stone", alb); save("stone_b", h)

# One module per 0..1: 6 x 24 half-cut cells, multi-busbar
W, H = 768, 1344; p = np.zeros((H, W, 3)); p[:] = hexc("#06080c"); mg = 12; cw = (W - 2*mg) / 6; ch = (H - 2*mg - 10) / 24
for i in range(6):
    for j in range(24):
        x0 = int(mg + i*cw) + 2; x1 = int(mg + (i+1)*cw) - 2; o = 10 if j >= 12 else 0; y0 = int(mg + j*ch + o) + 1; y1 = int(mg + (j+1)*ch + o) - 1
        p[y0:y1, x0:x1] = hexc("#0c1220") * (1 + r.uniform(-.12, .16)); 
        for k in range(1, 10): p[y0:y1, int(x0 + (x1-x0)*k/10)] = hexc("#2a3242")
Image.fromarray((np.clip(p, 0, 1) * 255).astype("uint8")).save(f"{OUT}/panel.jpg", quality=92, subsampling=0)

s = 512; y, x = np.mgrid[0:s, 0:s]
wv = (.5 + .5 * np.sin(x * 2*np.pi / 8)) * ((y // 4) % 2) + (.5 + .5 * np.sin(y * 2*np.pi / 8)) * ((y // 4 + 1) % 2); mt = fbm(s, 30, 4, 80)
save("fabric", mix("#8f9488", "#b3b5a8", wv * .5 + mt * .5)); save("rug", mix("#b9ab93", "#ddd2bd", n(s, 1.4, 81) * .7 + mt * .3)); save("weave_b", wv * .7 + n(s, .8, 82) * .3)
a = np.zeros((S, S, 3)); hh = np.zeros((S, S)); c = S // 2; pv = fbm(S, 30, 5, 90)
for j in range(4):
    for i in range(-1, 2):
        x0 = i*c + (c // 2 if j % 2 else 0); sl = (slice(j*c//2, (j+1)*c//2), slice(max(0, x0), min(S, x0 + c)))
        if sl[1].stop <= sl[1].start: continue
        t = np.clip(pv[sl] * .6 + g[sl] * .2 + .1 + [.05, .12, .0, .08][(i + j) % 4], 0, 1); a[sl] = mix("#a59d90", "#cdc5b7", t)
        ed = np.minimum(np.minimum(yy[sl] - sl[0].start, sl[0].stop - 1 - yy[sl]), np.minimum(np.abs(xx[sl] - x0), np.abs(x0 + c - 1 - xx[sl]))); e = np.clip(ed / 4, 0, 1); a[sl] *= (.45 + .55 * e)[..., None]; hh[sl] = e * .7 + .2 * g[sl]
save("paving", a); save("paving_b", hh)
bk = np.clip(gf(np.random.default_rng(9).standard_normal((s, s)), (18, 2), mode="wrap") * 9 + .5, 0, 1); save("bark", mix("#4b4034", "#8d7d69", bk)); save("bark_b", bk)

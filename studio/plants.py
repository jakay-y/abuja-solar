import numpy as np, math
from kit import add, tube, R
def _norm(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
def leaves(g, m, P, D, N, L, W, droop=.15):
    """Folded leaves: base points P, directions D, up-ish normals N"""
    D = _norm(D); S = _norm(np.cross(D, N)); U = _norm(np.cross(S, D)); n = len(P); L = np.broadcast_to(L, n)[:, None]; W = np.broadcast_to(W, n)[:, None]
    mid = P + D*L*.45 - U*L*.02; tip = P + D*L - U*L*droop; a = mid + S*W + U*W*.35; b = mid - S*W + U*W*.35
    V = np.stack([P, a, tip, b], 1).reshape(-1, 3); F = []
    for i in range(n): k = i*4; F += [(k, k+1, k+2), (k, k+2, k+3)]
    add(g, m, V, F, [[(0, 0), (1, 0), (.5, 1)]] * len(F))
def tree(x, z, h, seed, spread=1., leaves_n=9000):
    r = np.random.default_rng(seed); tips = []
    def grow(p, d, L, rad, lvl):
        n = 6 if lvl < 2 else 4; pts = [p]; dd = d
        for i in range(n):
            dd = _norm(dd + r.normal(0, .13 + .03*lvl, 3) + np.array([0, [.1, .09, .05, .0, -.03][lvl], 0])); pts.append(pts[-1] + dd*L/n)
        tube("trees", "bark", pts, np.linspace(rad, rad*.55, n+1), 9 if lvl < 2 else 5)
        if lvl >= 3: tips.extend(pts[1:]); 
        if lvl >= 4: return
        k = [6, 5, 4, 3][lvl]
        for i in range(k):
            a = 2.4*i + r.uniform(0, 1); t = pts[-1] if i == 0 else pts[r.integers(max(2, n-3), n+1)]
            side = _norm(np.cross(dd, [math.cos(a), .2, math.sin(a)])); sp = [.6, .66, .72, .8][lvl]*spread*(.35 if i == 0 else 1)
            grow(t, _norm(dd*(1 - sp*.35) + side*sp), L*r.uniform(.62, .8), rad*(.55 if i else .66), lvl+1)
    grow(np.array([x, -.1, z], float), np.array([.03, 1, 0.]), h*.3, h*.019, 0)
    T = np.array(tips); T = T[r.integers(0, len(T), leaves_n // 6)]
    # sprigs of six leaflets along a drooping stem
    ax = _norm(r.normal(0, 1, (len(T), 3)) + [0, -.15, 0]); up = _norm(np.array([0, 1, 0]) + r.normal(0, .35, (len(T), 3))); sd = _norm(np.cross(ax, up)); P, D, N = [], [], []
    for i in range(6):
        t = (i // 2)*.1 + .04; s = 1 if i % 2 else -1; P.append(T + ax*t - np.array([0, 1, 0])*t*t*1.2); D.append(ax*.7 + sd*s*.8 + [0, -.25, 0]); N.append(up)
    P, D, N = map(np.concatenate, (P, D, N)); k = r.random(len(P)) < .7; Lh = r.uniform(.17, .29, len(P)); Wd = Lh*.23
    leaves("trees", "leaf", P[k], D[k], N[k], Lh[k], Wd[k]); leaves("trees", "leaf2", P[~k], D[~k], N[~k], Lh[~k], Wd[~k])
def palm(x, z, h, seed, fronds=22):
    r = np.random.default_rng(seed); t = np.linspace(0, 1, 26); lean = r.uniform(-.5, .5)
    p = np.stack([x + lean*t**2, h*t, z + .2*t**2], 1); rad = .15 - .05*t + .05*np.exp(-t*14) + .006*(np.arange(26) % 2); tube("trees", "bark", p, rad, 14); top = p[-1]
    tube("trees", "palm", [top - [0, .1, 0], top + [0, .5, 0], top + [0, .95, 0]], [.12, .11, .05], 12); top = top + [0, .75, 0]
    for f in range(fronds):
        a = f*2.39996; lift = 1.15 - 1.55*f/fronds; L = r.uniform(2.3, 2.8); s = np.linspace(0, 1, 34); out = np.array([math.cos(a), 0, math.sin(a)])
        c = top + out[None]*(L*s*math.cos(lift*.75))[:, None] + np.array([0, 1, 0])[None]*(L*s*math.sin(lift) - 1.5*s**2.1*L*.55)[:, None]
        tube("trees", "palm", c[::3], np.linspace(.028, .005, len(c[::3])), 5); T = _norm(np.gradient(c, axis=0)); S = _norm(np.cross(T, [0, 1, 0])); U = np.cross(S, T); q = slice(4, None); n = len(s) - 4
        ln = .62*np.sin(np.pi*np.clip(s[q]*.82 + .16, 0, 1)) + .08
        for sg in (-1, 1): leaves("trees", "palm", c[q], S[q]*sg + T[q]*.65 + U[q]*.12 + r.normal(0, .05, (n, 3)), U[q] + S[q]*sg*.25, ln, .022, .3)
def grass(x0, x1, z0, z1, y, n, seed, h=.55, m="grassy"):
    r = np.random.default_rng(seed); c = np.stack([r.uniform(x0, x1, n), np.full(n, y), r.uniform(z0, z1, n)], 1); k = 34; P = np.repeat(c, k, 0) + np.stack([r.normal(0, .035, n*k), np.zeros(n*k), r.normal(0, .035, n*k)], 1)
    a = r.uniform(0, 6.28, n*k); t = r.uniform(.1, .95, n*k); D = np.stack([np.cos(a)*t, np.ones(n*k), np.sin(a)*t], 1); leaves("plants", m, P, D, np.stack([np.cos(a), .2*np.ones(n*k), np.sin(a)], 1), r.uniform(.35, 1, n*k)*h*np.repeat(r.uniform(.6, 1.1, n), k), .005, .45)
def shrub(x, y, z, r0, n, seed, m="leaf", flat=.8):
    r = np.random.default_rng(seed); v = _norm(r.normal(0, 1, (n, 3))); v[:, 1] = np.abs(v[:, 1]); P = np.array([x, y, z]) + v*r0*r.uniform(.45, 1, (n, 1))*[1, flat, 1]; leaves("plants", m, P, v + r.normal(0, .6, (n, 3)), v + [0, .6, 0], r.uniform(.06, .11, n), .018)
def climber(x0, x1, y, z, drop, n, seed):
    r = np.random.default_rng(seed); t = r.uniform(-1, 1, n); x = (x0+x1)/2 + t*(x1-x0)/2; k = r.random(n)**1.3; fall = drop*(.35 + .65*np.sin(t*6 + seed)**2)*(1 - t**2)
    P = np.stack([x, y + .16*r.random(n) - k*fall, z + .06 + r.uniform(0, .2, n)*(1 - k*.5)], 1); D = np.stack([r.normal(0, .6, n), r.normal(-.3, .6, n), r.uniform(0, 1, n)], 1); N = np.stack([r.normal(0, .3, n), np.full(n, .5), np.ones(n)], 1); q = r.random(n) < .42
    leaves("plants", "leaf", P[~q], D[~q], N[~q], .1, .03); leaves("plants", "bloom", P[q] + [0, 0, .03], D[q], N[q], .075, .028)

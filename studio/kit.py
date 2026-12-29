"""Small modelling kit. Everything is written in site coordinates (x right, y up, z towards the viewer), in metres."""
import bpy, numpy as np, math, os
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = HERE + "/tex/"
R = np.random.default_rng(12)

# name: colour, texture, bump, tile size in metres, roughness, metalness, bump depth
MATS = {
 "plaster": dict(tex="plaster", bump="plaster_b", tile=(2.4, 2.4), rough=.9, depth=.004),
 "inner": dict(col="#efe9df", rough=.92),
 "timber": dict(tex="timber", bump="timber_b", tile=(.95, 3.2), rough=.55, depth=.004),
 "oak": dict(tex="oak", tile=(.7, 1.5), rough=.5),
 "floor": dict(tex="floor", tile=(1.1, 2.6), rough=.42),
 "stone": dict(tex="stone", bump="stone_b", tile=(1.9, 1.5), rough=.88, depth=.03),
 "concrete": dict(tex="concrete", bump="concrete_b", tile=(2.2, 2.2), rough=.82, depth=.003),
 "paving": dict(tex="paving", bump="paving_b", tile=(1.6, 1.6), rough=.85, depth=.006),
 "roof": dict(col="#2b2d30", rough=.42, metal=.55),
 "black": dict(col="#1c1d1f", rough=.42, metal=.35),
 "alu": dict(col="#b9bcbf", rough=.32, metal=.9),
 "steel": dict(col="#8c9196", rough=.45, metal=.7),
 "panel": dict(tex="panel", tile=(1, 1), rough=.12, metal=0, coat=1),
 "white": dict(col="#f1f1ee", rough=.33),
 "casing": dict(col="#e9eaea", rough=.36),
 "graphite": dict(col="#2d3034", rough=.4),
 "porcelain": dict(col="#d9d4c8", rough=.18),
 "fabric": dict(tex="fabric", bump="weave_b", tile=(.35, .35), rough=.95, depth=.002),
 "linen": dict(col="#e9e2d5", bump="weave_b", tile=(.3, .3), rough=.95, depth=.002),
 "rug": dict(tex="rug", bump="weave_b", tile=(.6, .6), rough=1, depth=.004),
 "ochre": dict(col="#b9782a", bump="weave_b", tile=(.3, .3), rough=.9, depth=.002),
 "clay": dict(col="#8f4f35", rough=.8),
 "curtain": dict(col="#d8cdbb", rough=.95),
 "genset": dict(col="#596159", rough=.45, metal=.2),
 "paint": dict(col="#30383d", rough=.25, metal=.5, coat=1),
 "carglass": dict(col="#0b0e10", rough=.05, coat=1),
 "rubber": dict(col="#141516", rough=.85),
 "bark": dict(tex="bark", bump="bark_b", tile=(.5, .9), rough=.95, depth=.02),
 "soil": dict(col="#3a2e24", rough=1),
 "leaf": dict(col="#4d6b27", leaf=.45, rough=.5), "leaf2": dict(col="#6d8a35", leaf=.5, rough=.5),
 "palm": dict(col="#4a6a2c", leaf=.35, rough=.42), "grassy": dict(col="#7d8d4c", leaf=.4, rough=.6), "bloom": dict(col="#b3306a", leaf=.5, rough=.6),
 "glass": dict(glass=1), "tint": dict(glass=1),
 "bulb": dict(emit="#ffd9a6", power=6), "strip": dict(emit="#ffc78a", power=5), "tv": dict(col="#0c0f12", rough=.12),
 "led": dict(emit="#46e58d", power=3),
}
def lin(h): 
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]; return [(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c] + [1]

bags = {}
def add(group, mat, V, F, UV=None):
    """V: n x 3 site coords. F: list of index tuples. UV: per-corner list, or None for a box projection at real scale."""
    b = bags.setdefault((group, mat), dict(v=[], f=[], uv=[], n=0)); V = np.asarray(V, float)
    if UV is None:
        tx, ty = MATS[mat].get("tile", (1, 1)); UV = []
        for f in F:
            p = V[list(f)]; nr = np.zeros(3)
            for i in range(len(p)): nr += np.cross(p[i], p[(i + 1) % len(p)])
            a = np.abs(nr); k = int(np.argmax(a))
            uv = p[:, [2, 1]] if k == 0 else (p[:, [0, 2]] if k == 1 else p[:, [0, 1]])
            UV.append(uv / [tx, ty])
    b["v"].append(V); b["f"] += [tuple(i + b["n"] for i in f) for f in F]; b["uv"] += [np.asarray(u) for u in UV]; b["n"] += len(V)

def rot(V, r=(0, 0, 0), at=(0, 0, 0)):
    a, b, c = r; ca, sa, cb, sb, cc, sc = math.cos(a), math.sin(a), math.cos(b), math.sin(b), math.cos(c), math.sin(c)
    X = np.array([[1, 0, 0], [0, ca, -sa], [0, sa, ca]]); Y = np.array([[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]]); Z = np.array([[cc, -sc, 0], [sc, cc, 0], [0, 0, 1]])
    return np.asarray(V) @ (X @ Y @ Z).T + np.asarray(at)

_BF = [(0,1,2,3,4,5,6,7)]
def cbox(g, m, size, at, r=(0, 0, 0), bev=None, uv=None):
    """Box with a real chamfer, because no edge outdoors is perfectly sharp"""
    s = np.array(size, float) / 2
    b = min(.006 if bev is None else bev, s.min() * .45)
    P, idx = [], {}
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1):
                for ax in range(3):
                    p = np.array([sx, sy, sz]) * s
                    for o in range(3):
                        if o != ax: p[o] -= [sx, sy, sz][o] * b
                    idx[(sx, sy, sz, ax)] = len(P); P.append(p)
    P = np.array(P); F = []
    def face(l):
        q = P[l]; n = np.cross(q[1] - q[0], q[2] - q[0]); 
        F.append(tuple(l) if np.dot(n, q.mean(0)) > 0 else tuple(l[::-1]))
    for ax in range(3):
        o = [i for i in range(3) if i != ax]
        for sg in (-1, 1):
            l = []
            for a, c in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                k = [0] * 3; k[ax] = sg; k[o[0]] = a; k[o[1]] = c; l.append(idx[(*k, ax)])
            face(l)
        for a in (-1, 1):
            for c in (-1, 1):
                l = []
                for sg, w in ((-1, 0), (1, 0), (1, 1), (-1, 1)):
                    k = [0] * 3; k[ax] = sg; k[o[0]] = a; k[o[1]] = c; l.append(idx[(*k, o[w])])
                face(l)
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1): face([idx[(sx, sy, sz, i)] for i in range(3)])
    W = rot(P, r, at); UV = None
    if any(r):  # keep grain aligned with the part, not the world
        tx, ty = MATS[m].get("tile", (1, 1)); UV = []; off = np.array([at[0] % 1.7, at[1] % 1.3])
        for f in F:
            p = P[list(f)]; n = np.cross(p[1] - p[0], p[2] - p[0]); k = int(np.argmax(np.abs(n)))
            UV.append(((p[:, [2, 1]] if k == 0 else p[:, [0, 2]] if k == 1 else p[:, [0, 1]]) + off) / [tx, ty])
    add(g, m, W, F, UV)
def span(g, m, a, b, bev=None):
    a, b = np.minimum(a, b), np.maximum(a, b); cbox(g, m, b - a, (a + b) / 2, bev=bev)

def soft(g, m, size, at, r=.05, k=5, rt=(0, 0, 0), puff=0):
    """Rounded, optionally cushioned box"""
    s = np.array(size, float) / 2; r = min(r, s.min() * .98); V, F = [], []
    t = np.concatenate([np.linspace(-1, -.0, k), np.linspace(0, 1, k)[1:]]); N = len(t)
    for ax in range(3):
        u, w = [i for i in range(3) if i != ax]
        for sg in (-1, 1):
            o = len(V)
            for a in t:
                for c in t:
                    p = np.zeros(3); p[ax] = sg * s[ax]
                    # concentrate samples in the rounded corner
                    f = lambda q, h: math.copysign(h - r + r * math.sin(max(0, (abs(q) - .4) / .6) * math.pi / 2) if abs(q) > .4 else (h - r) * abs(q) / .4, q)
                    p[u] = f(a, s[u]); p[w] = f(c, s[w])
                    q = np.clip(p, -(s - r), s - r); d = p - q; L = np.linalg.norm(d); p = q + d / L * r if L > 1e-9 else p
                    if puff: p[ax] += sg * puff * (1 - a * a) * (1 - c * c)
                    V.append(p)
            for i in range(N - 1):
                for j in range(N - 1):
                    l = (o + i*N + j, o + (i+1)*N + j, o + (i+1)*N + j+1, o + i*N + j+1); q = np.array(V)[list(l)] if False else [V[z] for z in l]
                    n = np.cross(q[2] - q[0], q[3] - q[1]); F.append(l if n[ax] * sg > 0 else l[::-1])
    tx, ty = MATS[m].get("tile", (1, 1)); UV = []; P = np.array(V)
    for f in F:
        p = P[list(f)]; n = np.cross(p[2] - p[0], p[3] - p[1]); q = int(np.argmax(np.abs(n))); UV.append((p[:, [2, 1]] if q == 0 else p[:, [0, 2]] if q == 1 else p[:, [0, 1]]) / [tx, ty])
    add(g, m, rot(P, rt, at), F, UV)

def lathe(g, m, prof, at, r=(0, 0, 0), seg=28):
    """prof: list of (radius, height)"""
    n = len(prof); V = [(p[0] * math.cos(a), p[1], p[0] * math.sin(a)) for a in np.linspace(0, 2*math.pi, seg, endpoint=False) for p in prof]; F, UV = [], []
    tx, ty = MATS[m].get("tile", (1, 1)); c = 2 * math.pi * max(p[0] for p in prof)
    for i in range(seg):
        for j in range(n - 1):
            a, b = i*n + j, ((i+1) % seg)*n + j; F.append((a, a+1, b+1, b)); u0, u1 = i/seg*c/tx, (i+1)/seg*c/tx; UV.append([(u0, prof[j][1]/ty), (u0, prof[j+1][1]/ty), (u1, prof[j+1][1]/ty), (u1, prof[j][1]/ty)])
    for j, rev in ((0, False), (n-1, True)):
        if prof[j][0] > 1e-4: l = tuple(i*n + j for i in range(seg)); F.append(l if not rev else l[::-1]); UV.append([(V[q][0]/tx, V[q][2]/ty) for q in F[-1]])
    add(g, m, rot(V, r, at), F, UV)
def cyl(g, m, rad, h, at, r=(0, 0, 0), seg=24, r2=None):
    r2 = rad if r2 is None else r2; b = min(.006, rad * .2, h * .2)
    lathe(g, m, [(rad - b, -h/2), (rad, -h/2 + b), (r2, h/2 - b), (r2 - b, h/2)], at, r, seg)

def smoothpath(pts, r=.1, k=5):
    p = [np.array(q, float) for q in pts]; o = [p[0]]
    for i in range(1, len(p) - 1):
        a, b = p[i] - p[i-1], p[i+1] - p[i]; d = min(r, np.linalg.norm(a)/2, np.linalg.norm(b)/2); s = p[i] - a/np.linalg.norm(a)*d; e = p[i] + b/np.linalg.norm(b)*d
        for t in np.linspace(0, 1, k): o.append((1-t)**2*s + 2*t*(1-t)*p[i] + t*t*e)
    return o + [p[-1]]
def tube(g, m, pts, rad, seg=8):
    p = np.array(pts, float); n = len(p); rad = np.broadcast_to(rad, n); T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    u = np.cross(T[0], [0, 1, 0]); u = np.cross(T[0], [1, 0, 0]) if np.linalg.norm(u) < .1 else u; u /= np.linalg.norm(u); V = []; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
    for i in range(n):
        u = u - T[i] * np.dot(u, T[i]); u /= np.linalg.norm(u); w = np.cross(T[i], u)
        V += [p[i] + rad[i] * (math.cos(a) * u + math.sin(a) * w) for a in np.linspace(0, 2*math.pi, seg, endpoint=False)]
    tx, ty = MATS[m].get("tile", (1, 1)); F, UV = [], []
    for i in range(n - 1):
        for j in range(seg):
            a, b = i*seg + j, i*seg + (j+1) % seg; F.append((a, b, b+seg, a+seg)); u0, u1 = (j/seg*6.28*rad[i]/tx, (j+1)/seg*6.28*rad[i]/tx); UV.append([(u0, L[i]/ty), (u1, L[i]/ty), (u1, L[i+1]/ty), (u0, L[i+1]/ty)])
    F += [tuple(range(seg))[::-1], tuple(range((n-1)*seg, n*seg))]; UV += [[(0, 0)] * seg] * 2
    add(g, m, V, F, UV)

def quad(g, m, a, b, c, d, uv=((0, 0), (1, 0), (1, 1), (0, 1))): add(g, m, [a, b, c, d], [(0, 1, 2, 3)], [uv])

def wall(g, m, x0, x1, y0, y1, zf, t, holes=(), reveal=None):
    """Wall facing +z with openings cut out of it; reveals can take another material"""
    xs = sorted({x0, x1, *[h[0] for h in holes], *[h[0] + h[2] for h in holes]}); ys = sorted({y0, y1, *[h[1] for h in holes], *[h[1] + h[3] for h in holes]})
    V, F = [], []
    def q(m_, *p): add(g, m_, p, [(0, 1, 2, 3)])
    inh = lambda x, y: any(h[0] < x < h[0] + h[2] and h[1] < y < h[1] + h[3] for h in holes)
    for a, b in zip(xs[:-1], xs[1:]):
        for c, d in zip(ys[:-1], ys[1:]):
            if inh((a+b)/2, (c+d)/2): continue
            q(m, (a, c, zf), (b, c, zf), (b, d, zf), (a, d, zf)); q("inner", (b, c, zf-t), (a, c, zf-t), (a, d, zf-t), (b, d, zf-t))
    e = zf - t
    q(m, (x0, y0, e), (x0, y0, zf), (x0, y1, zf), (x0, y1, e)); q(m, (x1, y0, zf), (x1, y0, e), (x1, y1, e), (x1, y1, zf)); q(m, (x0, y1, zf), (x1, y1, zf), (x1, y1, e), (x0, y1, e)); q(m, (x0, y0, e), (x1, y0, e), (x1, y0, zf), (x0, y0, zf))
    rm = reveal or m
    for h in holes:
        a, c, b, d = h[0], h[1], h[0] + h[2], h[1] + h[3]
        q(rm, (a, c, zf), (a, c, e), (a, d, e), (a, d, zf)); q(rm, (b, c, e), (b, c, zf), (b, d, zf), (b, d, e)); q(rm, (a, d, zf), (a, d, e), (b, d, e), (b, d, zf)); q(rm, (a, c, e), (a, c, zf), (b, c, zf), (b, c, e))

def window(g, x, y, w, h, z, cols=2, sash=.05, d=.09, glass="glass"):
    F = "black"
    span(g, F, (x, y, z-d), (x+sash, y+h, z)); span(g, F, (x+w-sash, y, z-d), (x+w, y+h, z)); span(g, F, (x, y, z-d), (x+w, y+sash, z)); span(g, F, (x, y+h-sash, z-d), (x+w, y+h, z))
    for i in range(1, cols): c = x + w*i/cols; span(g, F, (c-sash*.6, y+sash, z-d*.85), (c+sash*.6, y+h-sash, z-d*.1))
    zz = z - d/2; quad(g + "_glass", glass, (x+sash, y+sash, zz), (x+w-sash, y+sash, zz), (x+w-sash, y+h-sash, zz), (x+sash, y+h-sash, zz))

def material(name):
    d = MATS[name]; m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; L = nt.links; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    if "emit" in d:
        b.inputs["Base Color"].default_value = lin("#fff4e4"); b.inputs["Emission Color"].default_value = lin(d["emit"]); b.inputs["Emission Strength"].default_value = d["power"]; return m
    if "glass" in d:
        gl = nt.nodes.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = 0; tr = nt.nodes.new("ShaderNodeBsdfTransparent"); tr.inputs["Color"].default_value = (.86, .9, .89, 1)
        fr = nt.nodes.new("ShaderNodeFresnel"); fr.inputs["IOR"].default_value = 1.75; mx = nt.nodes.new("ShaderNodeMixShader"); L.new(fr.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(gl.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs["Surface"]); return m
    b.inputs["Roughness"].default_value = d.get("rough", .8); b.inputs["Metallic"].default_value = d.get("metal", 0)
    if d.get("coat"): b.inputs["Coat Weight"].default_value = 1; b.inputs["Coat Roughness"].default_value = .03
    def img(f, data=False):
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(TEX + f + ".jpg", check_existing=True)
        if data: t.image.colorspace_settings.name = "Non-Color"
        u = nt.nodes.new("ShaderNodeUVMap"); u.uv_map = "UVMap"; L.new(u.outputs[0], t.inputs[0]); return t
    if "tex" in d: L.new(img(d["tex"]).outputs[0], b.inputs["Base Color"])
    else: b.inputs["Base Color"].default_value = lin(d["col"])
    if "bump" in d:
        bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Distance"].default_value = d["depth"]; bp.inputs["Strength"].default_value = .8; L.new(img(d["bump"], True).outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"])
    if "leaf" in d:
        ts = nt.nodes.new("ShaderNodeBsdfTranslucent"); c = lin(d["col"]); ts.inputs["Color"].default_value = [min(1, c[0]*1.9), min(1, c[1]*1.8), c[2]*.9, 1]; mx = nt.nodes.new("ShaderNodeMixShader"); mx.inputs[0].default_value = d["leaf"]; L.new(b.outputs[0], mx.inputs[1]); L.new(ts.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs["Surface"])
    return m

def finish():
    """Turn the bags into Blender objects, one per group and material"""
    made = {}
    for (g, m), b in bags.items():
        V = np.concatenate(b["v"]); V = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1)
        me = bpy.data.meshes.new(f"{g}.{m}"); me.from_pydata(V.tolist(), [], b["f"]); uv = me.uv_layers.new(name="UVMap"); uv.data.foreach_set("uv", np.concatenate(b["uv"]).ravel().astype("f"))
        if m not in made: made[m] = material(m)
        me.materials.append(made[m]); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(38)); me.update()
        o = bpy.data.objects.new(f"{g}.{m}", me); o["group"] = g; o["mat"] = m; bpy.context.scene.collection.objects.link(o)
    return made

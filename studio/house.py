"""Abuja Solar house. Original design: a pitched-roof volume that opens up, and a flat-roofed volume floating over a carport."""
import numpy as np, math
from kit import *
import plants
P = math.radians(32); T, C, Sn = math.tan(P), math.cos(P), math.sin(P); RZ, TOP = -.5, 6.42; HALF = 4.0
def roof_y(z): return TOP + (3.5 - abs(z - RZ)) * T

def main_volume():
    g, f = "shell", "front"; t = .24
    span(g, "concrete", (-.02, 0, -4.02), (8.04, .3, 3.02)); span(g, "concrete", (0, 3.2, -4), (8 - .02, 3.5, 2.99))
    span(g, "floor", (t, .3, -1.6), (5.2, .325, 2.98)); span(g, "floor", (t, 3.5, -1.6), (7.76, 3.525, 2.98)); span(g, "concrete", (5.36, .3, .6), (7.76, .32, 2.98))
    span(g, "inner", (t, 3.17, -1.6), (7.76, 3.2, 2.985)); span(g, "inner", (t, 6.36, -1.6), (7.76, 6.41, 2.985))
    span(g, "plaster", (0, .3, -4), (8, TOP, -3.76)); span(g, "plaster", (0, .3, -4), (t, TOP, 3)); span(g, "plaster", (8-t, .3, -3.77), (7.985, TOP, 3))
    # Warm timber gable
    pts = [(-4.02, .3), (3.02, .3), (3.02, TOP), (RZ, TOP + 3.5*T), (-4.02, TOP)]
    wy0, wy1, wz0, wz1 = 3.95, 5.75, -1.3, .35
    zs = [-4.02, wz0, wz1, RZ, 3.02]
    def strip(a, b, y0, y1a, y1b): add(g, "timber", [(8.04, y0, b), (8.04, y0, a), (8.04, y1a, a), (8.04, y1b, b)], [(0, 1, 2, 3)])
    ry = lambda z: TOP + (3.52 - abs(z - RZ))*T
    strip(-4.02, wz0, .3, ry(-4.02), ry(wz0)); strip(wz1, 3.02, .3, ry(wz1), ry(3.02)); strip(wz0, wz1, .3, wy0, wy0); strip(wz0, RZ, wy1, ry(wz0), ry(RZ)); strip(RZ, wz1, wy1, ry(RZ), ry(wz1))
    add(g, "timber", [(8.04, .3, 3.02), (7.98, .3, 3.02), (7.98, TOP, 3.02), (8.04, TOP, 3.02)], [(3, 2, 1, 0)])
    for a, b in (((8.045, wy0-.05, wz0-.05), (8.1, wy0, wz1+.05)), ((8.045, wy1, wz0-.05), (8.1, wy1+.05, wz1+.05)), ((8.045, wy0-.05, wz0-.05), (8.1, wy1+.05, wz0)), ((8.045, wy0-.05, wz1), (8.1, wy1+.05, wz1+.05))): span(g, "black", a, b)
    for z in (wz0, wz1): span(g, "oak", (7.76, wy0, z - .01), (8.05, wy1, z + .01))
    quad("shell_glass", "glass", (7.96, wy0, wz1), (7.96, wy0, wz0), (7.96, wy1, wz0), (7.96, wy1, wz1))
    add(g, "plaster", [(-.02, TOP, 3), (-.02, TOP, -4), (-.02, ry(RZ), RZ)], [(0, 2, 1)])
    # Rooms
    span(g, "inner", (t, .3, -1.72), (7.76, 3.2, -1.6)); span(g, "inner", (t, 3.5, -1.72), (7.76, 6.38, -1.6)); span(g, "inner", (5.36, .3, .5), (7.76, 3.18, .6))
    span(g, "inner", (5.22, .3, -1.6), (5.36, 3.18, 2.97)); span(g, "inner", (4.8, 3.5, -1.6), (4.93, 6.37, 2.97))
    # Roof: folded standing-seam metal, thin black edge, timber soffit
    for s in (1, -1):
        L = HALF / C; mid = lambda d, lift: (RZ + s*(d*C + lift*Sn), TOP + 3.5*T - d*Sn + lift*C)
        z, y = mid(L/2, .09); cbox(g, "roof", (8.62, .1, L), (4, y, z), (s*P, 0, 0), .004)
        for i in range(20):
            z, y = mid(L/2, .16); cbox(g, "roof", (.022, .045, L - .01), (-.28 + i*.4505, y, z), (s*P, 0, 0), .003)
        z, y = mid(L - .01, .03); cbox(g, "roof", (8.66, .2, .05), (4, y, z), (0, 0, 0), .004)
        z, y = mid(L*.93, .02); cbox(g, "timber", (8.56, .03, L*.14), (4, y, z), (s*P, 0, 0), .002)
        for x in (-.3, 8.3): z, y = mid(L/2, .06); cbox(g, "black", (.05, .2, L), (x, y, z), (s*P, 0, 0), .004)
    cbox(g, "roof", (8.66, .05, .3), (4, TOP + 3.5*T + .2, RZ))
    # Fourteen all-black modules
    pw, ph = 1.052, 1.77; L0 = .42
    for row in range(2):
        d = L0 + ph/2 + row*(ph + .02); lift = .285
        for i in range(7):
            x = 4 + (i - 3)*(pw + .018); z, y = RZ + d*C + lift*Sn, TOP + 3.5*T - d*Sn + lift*C
            cbox("panels", "black", (pw, .035, ph), (x, y, z), (P, 0, 0), .003)
            q = rot([(-pw/2+.012, .0185, ph/2-.012), (pw/2-.012, .0185, ph/2-.012), (pw/2-.012, .0185, -ph/2+.012), (-pw/2+.012, .0185, -ph/2+.012)], (P, 0, 0), (x, y, z)); quad("panels", "panel", *q)
        for o in (-.5, .5):
            z, y = RZ + (d+o)*C + .23*Sn, TOP + 3.5*T - (d+o)*Sn + .23*C; cbox(g, "alu", (7.6, .04, .04), (4, y, z), (P, 0, 0), .003)
    # ---- Front, a separate piece that sinks away ----
    wall(f, "plaster", 0, 5.05, .3, TOP, 3.02, .26, [(.55, .33, 4.05, 2.55), (.75, 3.62, 3.3, 2.3)])
    wall(f, "stone", 5.05, 7.98, .3, 3.3, 3.06, .3, [(5.75, 1.85, 1.55, .75)], "black"); wall(f, "plaster", 5.05, 7.98, 3.3, TOP, 3.02, .26, [(5.55, 3.95, 1.95, 1.95)])
    window(f, .55, .33, 4.05, 2.55, 2.9, 4); window(f, .75, 3.62, 3.3, 2.3, 2.9, 3); window(f, 5.75, 1.85, 1.55, .75, 2.92, 2); window(f, 5.55, 3.95, 1.95, 1.95, 2.9, 2)
    for i in range(19): span(f, "timber", (5.16 + i*.146, 3.42, 3.1), (5.2 + i*.146, 6.3, 3.24), .003)
    for y in (3.42, 6.26): span(f, "black", (5.1, y, 3.03), (7.94, y + .04, 3.24), .003)
    # Balcony
    span(f, "concrete", (.35, 3.22, 3.0), (4.5, 3.42, 4.25)); span(f, "timber", (.4, 3.195, 3.05), (4.45, 3.22, 4.2)); span(f, "floor", (.45, 3.42, 3.05), (4.4, 3.44, 4.12))
    quad("front_glass", "glass", (.4, 3.42, 4.2), (4.45, 3.42, 4.2), (4.45, 4.45, 4.2), (.4, 4.45, 4.2)); quad("front_glass", "glass", (4.45, 3.42, 4.2), (4.45, 3.42, 3.05), (4.45, 4.45, 3.05), (4.45, 4.45, 4.2)); quad("front_glass", "glass", (.4, 3.42, 3.05), (.4, 3.42, 4.2), (.4, 4.45, 4.2), (.4, 4.45, 3.05))
    span(f, "black", (.38, 4.45, 4.18), (4.47, 4.48, 4.22), .003)
    for x in (.38, 4.43): span(f, "black", (x, 4.45, 3.05), (x + .04, 4.48, 4.2), .003)

def side_volume():
    g = "shell"; x0 = -6.4
    span(g, "concrete", (x0, 0, -3.02), (0, .1, 4.1))
    # Upper box over the carport
    wall(g, "plaster", x0, -.02, 3.15, 6.85, 4.32, .5, [(-5.7, 3.85, 4.7, 2.1)], "timber"); window(g, -5.7, 3.85, 4.7, 2.1, 4.0, 4)
    span(g, "plaster", (x0, 3.15, -3), (x0+.25, 6.85, 3.84)); span(g, "plaster", (x0, 3.15, -3), (0, 6.85, -2.75)); span(g, "plaster", (-.2, 3.15, -3), (-.03, 6.85, 3.84))
    span(g, "timber", (x0+.02, 3.1, -2.98), (-.04, 3.15, 4.3)); span(g, "inner", (x0+.2, 3.16, -2.8), (-.2, 3.3, 3.82)); span(g, "concrete", (x0+.2, 6.45, -2.8), (-.2, 6.6, 3.85)); span(g, "inner", (x0+.2, 3.3, .6), (-.2, 6.45, .75))
    for a, b in (((x0-.03, 6.85, 4.1), (0, 6.89, 4.35)), ((x0-.03, 6.85, -3.03), (0, 6.89, -2.72)), ((x0-.03, 6.85, -3), (x0+.28, 6.89, 4.3)), ((-.23, 6.85, -3), (0, 6.89, 4.3))): span(g, "black", a, b)
    # Curtains
    for a, b in ((-5.55, -4.6), (-2.1, -1.15)): curtain(g, a, b, 3.42, 5.95, 3.55)
    span(g, "oak", (-4.4, 3.3, .8), (-2.4, 3.75, 2.6)); soft(g, "linen", (1.9, .28, 1.75), (-3.4, 3.88, 1.7), .1)
    # Stone entrance and pivot door
    wall(g, "stone", -2.75, 0, .1, 3.12, 3.32, .35, [(-2.25, .1, 1.25, 2.75)], "black"); span(g, "stone", (-2.75, .1, -2.9), (-2.45, 3.12, 3.0)); span(g, "timber", (-2.23, .12, 3.05), (-1.02, 2.83, 3.11)); span(g, "black", (-1.18, .7, 3.11), (-1.14, 2.3, 3.17), .004)
    span(g, "plaster", (x0, .1, -3), (-2.5, 3.12, -2.8))
    for z in (3.95,): span(g, "black", (x0+.15, .1, z-.05), (x0+.25, 3.12, z+.05)); span(g, "black", (x0+.45, .1, z-.05), (x0+.55, 3.12, z+.05))
    for x, z in ((-4.6, 3.4), (-4.6, .8), (-1.6, 3.85)): cyl("lamps", "bulb", .055, .012, (x, 3.095, z)); cyl(g, "black", .075, .01, (x, 3.098, z))
    # Tilted modules behind the parapet
    for z in (2.2, -.4):
        for i in range(4):
            c = (-5.35 + i*1.1, 6.98, z); cbox("panels", "black", (1.06, .035, 1.72), c, (.26, 0, 0), .003); quad("panels", "panel", *rot([(-.52, .0185, .85), (.52, .0185, .85), (.52, .0185, -.85), (-.52, .0185, -.85)], (.26, 0, 0), c))

def curtain(g, a, b, y0, y1, z, m="curtain", n=60):
    x = np.linspace(a, b, n); w = z + .05*np.sin(np.linspace(0, (b-a)*42, n)); V = [(x[i], y, w[i]) for i in range(n) for y in (y0, y1)]; F = [(2*i, 2*i+2, 2*i+3, 2*i+1) for i in range(n-1)]; add(g, m, V, F)

def rooms():
    g = "rooms"
    span(g, "rug", (.95, .325, .25), (4.3, .345, 2.4), .008)
    sofa(2.55, -.75)
    soft(g, "oak", (1.25, .05, .7), (2.6, .7, 1.25), .024); [cbox(g, "black", (.025, .35, .025), (2.6+a*.52, .5, 1.25+b*.26)) for a in (-1, 1) for b in (-1, 1)]
    soft(g, "clay", (.26, .04, .2), (2.4, .745, 1.2), .015); lathe(g, "porcelain", [(.05, 0), (.075, .05), (.07, .12), (.03, .19), (.035, .21)], (2.9, .727, 1.3))
    soft(g, "oak", (.42, .38, 2.3), (.47, .6, .9), .012); [cbox(g, "black", (.006, .34, .006), (.683, .6, .9+d)) for d in (-.38, .38)]; soft("rooms", "tv", (.035, .95, 1.68), (.265, 1.65, .9), .012)
    cbox(g, "black", (1.5, 1.0, .03), (2.55, 2.05, -1.575)); cbox(g, "linen", (1.45, .95, .01), (2.55, 2.05, -1.557)); lathe(g, "ochre", [(0, 0), (.3, 0), (.3, .008), (0, .008)], (2.32, 2.1, -1.55), (math.pi/2, 0, 0), 40); cbox(g, "clay", (.42, .6, .008), (2.86, 1.95, -1.547))
    tube(g, "black", smoothpath([(4.55, .33, -.9), (4.55, 2.35, -.9), (4.05, 2.35, -.7), (4.05, 2.12, -.7)], .22), .012); cyl(g, "black", .17, .025, (4.55, .34, -.9)); lathe(g, "linen", [(.2, 0), (.15, .22), (.14, .22), (.19, 0)], (4.05, 1.92, -.7)); lathe("lamps", "bulb", [(0, 0), (.05, .02), (.055, .06), (.02, .11)], (4.05, 1.94, -.7), seg=16)
    lathe(g, "clay", [(.13, 0), (.19, .3), (.2, .34), (.17, .34), (.16, .26)], (.62, .325, -1.15)); plants.shrub(.62, .95, -1.15, .42, 260, 3, flat=1.2)
    curtain(g, .3, .52, .36, 3.1, 2.55, n=26); curtain(g, 4.6, 5.15, .36, 3.1, 2.6, n=40)
    # Kitchen run at the back right of the living room
    soft(g, "oak", (.62, .9, 1.5), (4.88, .78, .85), .01); soft(g, "white", (.66, .04, 1.54), (4.87, 1.25, .85), .01); soft(g, "white", (.68, 1.85, .72), (4.86, 1.26, 2.1), .03); cbox(g, "steel", (.012, .5, .02), (4.51, 1.55, 1.84))
    # Bedroom
    span(g, "rug", (1.0, 3.525, -.2), (4.0, 3.545, 2.0), .008); soft(g, "oak", (2.0, .22, 2.15), (2.45, 3.74, -.45), .02); soft(g, "linen", (1.9, .26, 2.05), (2.45, 3.96, -.43), .1, puff=.02); soft(g, "ochre", (1.96, .09, .7), (2.45, 4.09, .2), .04)
    soft(g, "oak", (2.9, 1.1, .07), (2.45, 4.35, -1.55), .012); [soft(g, "white", (.72, .15, .42), (2.45+s*.45, 4.17, -1.18), .07, rt=(.25, 0, 0), puff=.03) for s in (-1, 1)]; [soft(g, "clay" if s > 0 else "linen", (.44, .13, .3), (2.45+s*.4, 4.24, -.9), .06, rt=(.5, 0, 0), puff=.03) for s in (-1, 1)]
    for s in (-1, 1): soft(g, "oak", (.45, .36, .4), (2.45+s*1.28, 3.74, -1.3), .012); lathe(g, "porcelain", [(.05, 0), (.07, .06), (.03, .18)], (2.45+s*1.28, 3.92, -1.3)); lathe("lamps", "bulb", [(.12, 0), (.085, .18), (.08, .18), (.11, 0)], (2.45+s*1.28, 4.1, -1.3))
    soft(g, "oak", (.55, 2.3, 1.7), (.54, 4.7, -.6), .008); [cbox(g, "black", (.008, .5, .012), (.82, 4.7, -.6+d)) for d in (-.04, .04)]; soft(g, "white", (.95, .28, .2), (3.95, 5.85, -1.49), .05)
    curtain(g, .3, .75, 3.55, 6.3, 2.55, n=36); curtain(g, 4.1, 4.7, 3.55, 6.3, 2.6, n=44)
    # Study
    soft(g, "oak", (1.75, .045, .7), (6.4, 4.28, -1.2), .012); [cbox(g, "black", (.03, .74, .6), (6.4+s*.82, 3.89, -1.2)) for s in (-1, 1)]; soft(g, "tv", (.82, .47, .02), (6.4, 4.72, -1.35), .008); cbox(g, "black", (.05, .2, .04), (6.4, 4.4, -1.38)); cbox(g, "black", (.26, .01, .18), (6.4, 4.31, -1.35)); soft(g, "graphite", (.48, .08, .48), (6.3, 4.02, -.42), .035, puff=.01); soft(g, "graphite", (.46, .6, .06), (6.3, 4.42, -.17), .028, rt=(-.1, 0, 0)); cyl(g, "steel", .025, .4, (6.3, 3.8, -.42)); [cbox(g, "black", (.56, .025, .05), (6.3, 3.6, -.42), (0, a, 0)) for a in (0, 1.05, 2.1)]
    r = np.random.default_rng(8)
    for y in (5.2, 5.62):
        cbox(g, "oak", (1.75, .035, .26), (6.4, y, -1.46)); x = 5.62
        while x < 7.0:
            w = r.uniform(.022, .05); h = r.uniform(.18, .27); cbox(g, ["ochre", "linen", "clay", "graphite", "white", "fabric"][r.integers(6)], (w, h, .18), (x, y + .018 + h/2, -1.45), bev=.002); x += w + .003
            if r.random() < .08: x += .18
    lathe(g, "clay", [(.06, 0), (.085, .12), (.075, .12)], (7.1, 5.64, -1.45)); plants.shrub(7.1, 5.76, -1.45, .16, 90, 6)
    # Ceiling light trays and wall-wash strips
    for a, b in (((.5, 3.155, -1.5), (4.4, 3.165, -1.46)), ((.5, 6.345, -1.5), (4.5, 6.355, -1.46)), ((5.5, 3.155, .7), (7.6, 3.165, .74)), ((5.2, 6.345, -1.5), (7.6, 6.355, -1.46)), ((-5.9, 6.42, .85), (-.6, 6.43, .89))): span("lamps", "strip", a, b, .001)
def sofa(x, z):
    g = "rooms"; soft(g, "fabric", (2.5, .2, .95), (x, .5, z), .05)
    for s in (-1, 1):
        soft(g, "fabric", (1.08, .2, .8), (x+s*.55, .69, z+.05), .07, puff=.025); soft(g, "fabric", (1.06, .5, .24), (x+s*.55, .98, z-.33), .09, rt=(-.16, 0, 0), puff=.035); soft(g, "fabric", (.2, .55, .95), (x+s*1.2, .66, z), .07); soft(g, "ochre" if s > 0 else "linen", (.46, .44, .13), (x+s*.72, 1.0, z-.1), .06, rt=(-.32, s*.25, 0), puff=.045)
    [cbox(g, "black", (.03, .1, .03), (x+a*1.15, .37, z+b*.4)) for a in (-1, 1) for b in (-1, 1)]

def power():
    """Inverter, battery, switchgear. The camera comes within a metre of these."""
    g = "power"; W = .6
    soft(g, "casing", (.66, .92, .2), (6.05, 2.02, W+.14), .045, 7); soft(g, "graphite", (.64, .9, .05), (6.05, 2.02, W+.03), .02)
    soft(g, "graphite", (.5, .3, .012), (6.05, 2.2, W+.243), .006); soft(g, "tv", (.3, .15, .006), (5.98, 2.22, W+.25), .003); [cyl(g, "steel", .012, .008, (6.24, 2.27-.05*i, W+.251), (math.pi/2, 0, 0), 14) for i in range(3)]
    cbox("signals", "led", (.2, .012, .006), (6.05, 1.95, W+.243), bev=.002)
    for i in range(11): cbox(g, "graphite", (.42, .007, .006), (6.05, 1.64+i*.021, W+.2405), bev=.001)
    for i in range(23): cbox(g, "alu", (.006, .05, .15), (5.79+i*.0236, 2.5, W+.12), bev=.001)
    for i, x in enumerate((5.82, 5.92, 6.05, 6.18, 6.28)): cyl(g, "graphite", .02, .05, (x, 1.545, W+.13), seg=16); tube(g, "black", smoothpath([(x, 1.53, W+.13), (x, 1.36-.0*i, W+.13), (x, 1.3, W+.04), (x, 1.12, W+.04)], .05), .011, 8)
    # Battery tower
    bx = 7.18; soft(g, "graphite", (.68, .07, .36), (bx, .36, W+.24), .012)
    for i in range(4):
        y = .395 + .315*i; soft(g, "casing", (.66, .305, .34), (bx, y+.155, W+.24), .03, 6); [soft(g, "graphite", (.02, .12, .1), (bx+s*.331, y+.16, W+.24), .008) for s in (-1, 1)]; cbox(g, "graphite", (.6, .004, .003), (bx, y+.045, W+.4105), bev=.001)
        cbox("signals", "led", (.09, .01, .006), (bx-.22, y+.21, W+.411), bev=.002)
    soft(g, "graphite", (.66, .13, .34), (bx, 1.725, W+.24), .03, 6); soft(g, "tv", (.22, .06, .006), (bx, 1.73, W+.41), .003)
    # Switchgear and trunking
    soft(g, "white", (.46, .62, .11), (5.72, .82, W+.055), .012); soft(g, "tint" if False else "graphite", (.36, .12, .008), (5.72, .92, W+.112), .003); [cbox(g, "white", (.022, .05, .015), (5.57+i*.034, .92, W+.118), bev=.002) for i in range(10)]; [cbox(g, "ochre" if i == 3 else "black", (.01, .02, .012), (5.57+i*.034, .93, W+.13), bev=.002) for i in range(10)]
    soft(g, "white", (.17, .26, .11), (6.22, .98, W+.055), .012); lathe(g, "clay", [(.035, 0), (.035, .02), (.012, .02), (.012, .035)], (6.22, .98, W+.11), (math.pi/2, 0, 0), 20)
    span(g, "white", (5.5, 1.08, W), (6.5, 1.14, W+.07)); span(g, "white", (5.45, 2.9, W), (7.7, 2.97, W+.07)); span(g, "white", (5.69, 1.12, W), (5.75, 2.92, W+.05))
    tube(g, "steel", smoothpath([(6.05, 2.5, W+.1), (6.05, 2.9, W+.1)], .05), .016, 10)
    tube(g, "black", smoothpath([(6.38, 1.7, W+.12), (6.62, 1.7, W+.12), (6.62, 1.95, W+.12), (bx, 1.95, W+.18), (bx, 1.79, W+.2)], .09), .014, 10)

def site():
    g = "site"
    span(g, "paving", (-.2, 0, 3.0), (8.5, .12, 5.7), .012); span(g, "paving", (-6.5, 0, 4.1), (-2.5, .05, 9.0), .012)
    for i in range(3): span(g, "concrete", (-2.1, 0, 4.4+i*1.25), (-.6, .055, 5.4+i*1.25), .012)
    span(g, "concrete", (8.5, 0, 3.7), (11.6, .34, 4.5), .012); span(g, "soil", (8.56, .33, 3.76), (11.54, .35, 4.44)); plants.grass(8.65, 11.45, 3.85, 4.35, .34, 34, 2, .85); plants.shrub(9.3, .35, 4.1, .3, 420, 4); plants.shrub(10.9, .35, 4.1, .34, 460, 5, "leaf2")
    span(g, "concrete", (-.25, 0, 5.75), (3.6, .3, 6.25), .012); span(g, "soil", (-.19, .29, 5.81), (3.54, .31, 6.19)); plants.grass(-.1, 3.45, 5.88, 6.12, .3, 34, 9, .6); plants.shrub(.5, .3, 6, .24, 300, 14, "leaf2"); plants.shrub(2.9, .3, 6, .26, 320, 15)
    # Compound wall and gate
    def run(x0, x1, z, h=2.05): span(g, "plaster", (x0, 0, z-.11), (x1, h, z+.11), .01); span(g, "black", (x0-.02, h, z-.15), (x1+.02, h+.05, z+.15))
    run(-13.2, -10.75, 1.6); run(8.1, 12.6, -2.9)
    for x in (-10.55, -6.72): span(g, "stone", (x-.22, 0, 1.36), (x+.22, 2.35, 1.84), .012); span(g, "black", (x-.26, 2.35, 1.32), (x+.26, 2.41, 1.88)); cbox("lamps", "bulb", (.14, .16, .14), (x, 2.51, 1.6)); span(g, "black", (x-.1, 2.59, 1.5), (x+.1, 2.61, 1.7))
    for i in range(15): span(g, "timber", (-10.3, .16+i*.125, 1.58), (-6.96, .265+i*.125, 1.62), .003)
    for x in (-10.3, -8.65, -7.0): span(g, "black", (x, .1, 1.55), (x+.05, 2.08, 1.65))
    span(g, "black", (-10.3, 2.05, 1.55), (-6.95, 2.1, 1.65)); plants.climber(-13.1, -11.0, 2.12, 1.72, 1.1, 2600, 4)
    # Generator, canopied, off
    span(g, "concrete", (9.0, 0, -1.9), (11.9, .12, -.1), .012); soft(g, "genset", (2.2, 1.12, 1.0), (10.45, .8, -1.0), .035); span(g, "graphite", (9.3, .12, -1.5), (11.6, .24, -.5))
    for i in range(12): cbox(g, "graphite", (.62, .012, .03), (9.85, .55+i*.045, -.495), (.5, 0, 0), .002)
    soft(g, "graphite", (.5, .32, .02), (11.05, 1.0, -.5), .01); soft(g, "tv", (.2, .1, .01), (11.0, 1.05, -.487), .004); [cbox(g, "graphite", (.05, .1, .03), (10.45+d, .85, -.49)) for d in (-.12, .12)]; tube(g, "steel", smoothpath([(11.2, 1.3, -1.25), (11.2, 1.62, -1.25), (11.36, 1.7, -1.25)], .08), .045, 12)
    # Distribution pole: concrete, porcelain insulators, transformer
    px, pz = 13.7, -1.4; lathe(g, "concrete", [(.17, 0), (.1, 8.9), (.09, 8.92)], (px, 0, pz), seg=20)
    for y in (8.55, 7.75):
        cbox(g, "steel", (.09, .09, 1.9), (px, y, pz)); cbox(g, "steel", (.03, .03, .85), (px-.05, y-.28, pz-.32), (.75, 0, 0)); cbox(g, "steel", (.03, .03, .85), (px-.05, y-.28, pz+.32), (-.75, 0, 0))
        for d in (-.85, 0, .85):
            lathe(g, "porcelain", [(.02, 0), (.055, .02), (.03, .05), (.06, .075), (.03, .11), (.05, .135), (.022, .17), (.02, .2)], (px, y+.045 + (.1 if d == 0 else 0), pz+d), seg=18)
            tube(g, "black", [(px + 16*t, y+.24 + (.1 if d == 0 else 0) - 3.2*t*(1-t)*1.0, pz+d - 3.5*t) for t in np.linspace(0, 1, 24)], .011, 5)
    lathe(g, "steel", [(.27, 0), (.29, .03), (.29, .8), (.31, .82), (.31, .86), (.06, .95)], (px-.42, 5.6, pz), seg=30); [lathe(g, "porcelain", [(.02, 0), (.05, .03), (.03, .06), (.045, .1), (.02, .16)], (px-.42+a, 6.5, pz+b), seg=14) for a, b in ((-.12, 0), (.1, .1), (.1, -.1))]; cbox(g, "steel", (.3, .05, .3), (px-.15, 5.8, pz)); cbox(g, "steel", (.3, .05, .3), (px-.15, 6.3, pz))
    car(-4.55, .75)
    plants.tree(-10.6, -4.6, 9.6, 11, 1.0, 30000); plants.tree(12.7, -6.6, 7.8, 29, .95, 20000); plants.palm(9.7, -4.6, 7.4, 6)

def car(x, z):
    """Mid-size SUV, nose to the street, lofted from cross-sections"""
    def loft(m, st, e, n=36, base=None):
        V, F = [], []
        for (zz, w, y0, y1) in st:
            for a in np.linspace(0, 2*math.pi, n, endpoint=False):
                c, s = math.cos(a), math.sin(a); k = e if s > 0 else 6; V.append((x + math.copysign(abs(c)**(2/k), c)*w/2, (y0+y1)/2 + math.copysign(abs(s)**(2/k), s)*(y1-y0)/2, z + zz))
        q = len(st)
        for i in range(q-1):
            for j in range(n): a, b = i*n+j, i*n+(j+1) % n; F.append((a, b, b+n, a+n))
        F += [tuple(range(n))[::-1], tuple(range((q-1)*n, q*n))]; add("site", m, V, F)
    sm = lambda t: t*t*(3-2*t)
    body = [(-2.2, 1.5, .5, .95), (-2.17, 1.68, .44, 1.02), (-2.0, 1.8, .36, 1.08), (-1.2, 1.87, .3, 1.1), (0, 1.88, .28, 1.08), (1.0, 1.87, .3, 1.05), (1.6, 1.85, .32, 1.0), (2.0, 1.78, .36, .93), (2.17, 1.66, .4, .86), (2.24, 1.48, .46, .78)]
    loft("paint", body, 3.6); cab = [(-2.05, 1.5, .95, 1.05), (-1.9, 1.52, .95, 1.4), (-1.6, 1.5, .95, 1.62), (-.8, 1.48, .95, 1.7), (.0, 1.47, .95, 1.67), (.45, 1.47, .95, 1.55), (.9, 1.5, .95, 1.25), (1.2, 1.52, .95, 1.03)]; loft("carglass", cab, 3.2)
    loft("paint", [(-1.75, 1.2, 1.5, 1.62), (-1.5, 1.32, 1.5, 1.675), (-.8, 1.34, 1.5, 1.725), (0, 1.32, 1.5, 1.695), (.25, 1.2, 1.5, 1.64)], 3)
    for s in (-1, 1):
        for w in (-1.32, 1.38):
            lathe("site", "rubber", [(.2, -.11), (.33, -.11), (.36, -.08), (.36, .08), (.33, .11), (.2, .11)], (x+s*.83, .36, z+w), (0, 0, math.pi/2), 36); lathe("site", "alu", [(.0, .02), (.05, .03), (.22, .0), (.235, .06), (.225, .06)], (x+s*(.83+.05), .36, z+w), (0, 0, -s*math.pi/2), 36)
        soft("site", "porcelain", (.42, .09, .12), (x+s*.6, .82, z+2.12), .035, rt=(0, -s*.32, 0)); soft("site", "paint", (.2, .13, .1), (x+s*.98, 1.12, z+.78), .045)
    soft("site", "graphite", (1.0, .2, .06), (x, .66, z+2.215), .03); soft("site", "graphite", (1.3, .12, .08), (x, .45, z+2.19), .03); cbox("site", "white", (.5, .11, .012), (x, .52, z+2.25))

def build():
    main_volume(); side_volume(); rooms(); power(); site(); return finish()

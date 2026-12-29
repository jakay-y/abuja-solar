import sys, os, math, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Vector
BG = (.80, .79, .765)   # studio paper, linear
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.use_denoising = True; s.cycles.max_bounces = 7; s.cycles.transparent_max_bounces = 12
    s.view_settings.view_transform = "Standard"; s.view_settings.look = "None"; return s
def studio(s, night=False):
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; nt = w.node_tree; bg = next(n for n in nt.nodes if n.type == "BACKGROUND")
    # Soft box overhead, darker towards the floor, so glass and metal have something to reflect
    tc = nt.nodes.new("ShaderNodeTexCoord"); sx = nt.nodes.new("ShaderNodeSeparateXYZ"); rp = nt.nodes.new("ShaderNodeValToRGB"); mp = nt.nodes.new("ShaderNodeMapRange"); mp.inputs[1].default_value = -1; nt.links.new(tc.outputs["Generated"], sx.inputs[0]); nt.links.new(sx.outputs[2], mp.inputs[0]); nt.links.new(mp.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], bg.inputs[0])
    e = rp.color_ramp.elements; e[0].position = .45; e[0].color = (.62, .6, .57, 1); e[1].position = .8; e[1].color = (1, 1, 1, 1); bg.inputs[1].default_value = .07 if night else .7
    if night: e[0].color = (.25, .33, .55, 1); e[1].color = (.4, .52, .85, 1)
    d = bpy.data.lights.new("sun", "SUN"); d.angle = math.radians(9); d.energy = .12 if night else 2.35; d.color = (.6, .72, 1) if night else (1, .95, .88); o = bpy.data.objects.new("sun", d); o.rotation_euler = Vector((-.62, -.72, .95)).to_track_quat("Z", "Y").to_euler(); s.collection.objects.link(o)
def lamps(s, k=1):
    """The house's own lights"""
    def lamp(p, e, r=.06, c=(1, .72, .42), kind="POINT", size=None, spot=None):
        d = bpy.data.lights.new("l", kind); d.energy = e * k; d.color = c; o = bpy.data.objects.new("l", d); s.collection.objects.link(o); o.location = (p[0], -p[2], p[1])
        if kind == "AREA": d.shape = "RECTANGLE"; d.size, d.size_y = size
        else: d.shadow_soft_size = r
        if spot: d.spot_size = math.radians(spot); d.spot_blend = .9
    lamp((4.05, 1.9, -.7), 26); lamp((1.17, 4.2, -1.3), 9); lamp((3.73, 4.2, -1.3), 9)
    # Wall-wash strips and ceiling light
    for a, b, y, z, e in ((.5, 4.4, 3.12, -1.42, 26), (.5, 4.5, 6.31, -1.42, 22), (5.5, 7.6, 3.12, .82, 20), (5.2, 7.6, 6.31, -1.42, 20), (-5.9, -.6, 6.38, 1.1, 46)): lamp(((a+b)/2, y, z), e, kind="AREA", size=(b-a, .06))
    lamp((2.6, 3.1, 1.3), 34, kind="AREA", size=(1.4, 1.4), c=(1, .8, .56)); lamp((6.6, 3.1, 1.9), 26, kind="AREA", size=(.9, .9), c=(1, .9, .76)); lamp((2.5, 6.3, 1.2), 26, kind="AREA", size=(1.4, 1.4), c=(1, .8, .56)); lamp((6.4, 6.3, .8), 20, kind="AREA", size=(1, 1), c=(1, .82, .6))
    for x, z in ((-4.6, 3.4), (-4.6, .8), (-1.6, 3.85)): lamp((x, 3.05, z), 60, .05, kind="SPOT", spot=125)
    for x in (-10.55, -6.72): lamp((x, 2.75, 1.95), 12, .07)
def floor(s):
    me = bpy.data.meshes.new("floor"); k = 90; me.from_pydata([(-k, -k, 0), (k, -k, 0), (k, k, 0), (-k, k, 0)], [], [(0, 1, 2, 3)]); m = bpy.data.materials.new("floor"); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Base Color"].default_value = (.83, .82, .8, 1); b.inputs["Roughness"].default_value = .95; b.inputs["Specular IOR Level"].default_value = 0; me.materials.append(m); o = bpy.data.objects.new("floor", me); s.collection.objects.link(o); return o
def camera(s, pos, at, fov, w, h):
    c = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", c); s.collection.objects.link(o); s.camera = o; p = Vector((pos[0], -pos[2], pos[1])); a = Vector((at[0], -at[2], at[1])); o.location = p; o.rotation_euler = (a - p).to_track_quat("-Z", "Y").to_euler(); c.sensor_fit = "VERTICAL"; c.angle = math.radians(fov); c.clip_end = 500; s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100
VIEWS = {"hero": ((15, 3.6, 46), (0.9, 4.0, 0), 18.5), "cut": ((11, 5.2, 28), (4.2, 3.8, 0), 20), "power": ((7.6, 1.95, 4.6), (6.6, 1.55, .6), 34), "roof": ((10.5, 11.5, 11), (4.6, 7.4, 1), 30)}
if __name__ == "__main__":
    import house
    v, out, w, h, spp = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); fl = sys.argv[6:]
    s = reset(); studio(s, "night" in fl); t = time.time(); house.build(); floor(s); tri = sum(len(o.data.loop_triangles) if o.data.loop_triangles else sum(len(p.vertices) - 2 for p in o.data.polygons) for o in s.objects if o.type == "MESH"); print("built", round(time.time() - t, 1), "tris", tri)
    if "open" in fl:
        for o in list(s.objects):
            if o.name.startswith("front"): bpy.data.objects.remove(o)
    camera(s, *VIEWS[v], w, h); s.cycles.samples = spp; s.render.filepath = out; bpy.ops.render.render(write_still=True); print("done", round(time.time() - t, 1))

"""Bakes one group's light. usage: bake.py house.blend group day|night res samples out.npy"""
import sys, os, math, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, render
from mathutils import Vector
blend, G, mode, res, spp, out = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
bpy.ops.wm.open_mainfile(filepath=blend); s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = spp; s.cycles.max_bounces = 8; s.cycles.diffuse_bounces = 5; s.cycles.transparent_max_bounces = 12; s.cycles.use_adaptive_sampling = False; s.render.threads_mode = "FIXED"; s.render.threads = int(os.environ.get("TH", "2"))
render.floor(s); O = bpy.data.objects; night = mode == "night"
O["glow"].hide_render = True
if G in ("shell", "rooms", "power", "leaf"): O["front"].hide_render = O["frontglass"].hide_render = True
if G == "leaf": O["front"].hide_render = O["frontglass"].hide_render = False
if night:
    w = bpy.data.worlds.new("k"); s.world = w; w.use_nodes = True; next(n for n in w.node_tree.nodes if n.type == "BACKGROUND").inputs[1].default_value = 0
    render.lamps(s)
else: render.studio(s, False)
if G == "floor":
    o = O["floor"]; me = bpy.data.meshes.new("f"); X0, X1, Z0, Z1 = -26, 30, -22, 22; me.from_pydata([(X0, -Z1, .0005), (X1, -Z1, .0005), (X1, -Z0, .0005), (X0, -Z0, .0005)], [], [(0, 1, 2, 3)]); me.uv_layers.new(name="LM").data.foreach_set("uv", [0, 0, 1, 0, 1, 1, 0, 1]); me.materials.append(o.data.materials[0]); o2 = O.new("f2", me); s.collection.objects.link(o2); o.location.z = -.002; o = o2
else: o = O[G]
bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o; t = time.time()
if G == "leaf":
    ca = o.data.color_attributes.new("C", "FLOAT_COLOR", "CORNER"); o.data.color_attributes.active_color = ca; bpy.ops.object.bake(type="COMBINED", target="VERTEX_COLORS"); a = np.empty(len(ca.data)*4, "f"); ca.data.foreach_get("color", a); np.save(out, a.reshape(-1, 4)[:, :3])
else:
    o.data.uv_layers.active = o.data.uv_layers["LM"]; im = bpy.data.images.new("lm", res, res, float_buffer=True, alpha=True); im.colorspace_settings.name = "Non-Color"; im.generated_color = (0, 0, 0, 0)
    for m in o.data.materials: n = m.node_tree.nodes.new("ShaderNodeTexImage"); n.image = im; m.node_tree.nodes.active = n
    s.render.bake.use_pass_direct = s.render.bake.use_pass_indirect = True; s.render.bake.use_pass_color = False; s.render.bake.margin = 3
    # Metals have no diffuse light of their own, so bake every surface as matte
    for m in bpy.data.materials:
        for n in (m.node_tree.nodes if m.node_tree else []):
            if n.type == "BSDF_PRINCIPLED" and m.name in [q.name for q in o.data.materials]: 
                for l in list(n.inputs["Metallic"].links): m.node_tree.links.remove(l)
                n.inputs["Metallic"].default_value = 0
    bpy.ops.object.bake(type="DIFFUSE", uv_layer="LM"); a = np.empty(res*res*4, "f"); im.pixels.foreach_get(a); a = a.reshape(res, res, 4); np.save(out, a.astype("f2"))
f = np.load(out); print(G, mode, "%.0fs" % (time.time() - t), "p50/p99/max", [round(float(v), 3) for v in np.percentile(f[..., :3], [50, 99, 100])])

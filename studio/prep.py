"""Builds the house once, gives every group its own light-map layout, and saves it for the bakes and the web export."""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, math, kit, render
from kit import bags, material
OUT = sys.argv[1]; s = render.reset(); import house
house.main_volume(); house.side_volume(); house.rooms(); house.power(); house.site()
MERGE = {"panels": "shell", "signals": "glow", "lamps": "glow", "shell_glass": "glass", "front_glass": "frontglass", "trees": "leaf", "plants": "leaf", "front": "front"}
groups = {}
for (g, m), b in bags.items():
    k = MERGE.get(g, g)
    if g == "trees" and m == "bark": k = "leaf"
    if g == "plants" or k == "leaf": k = "leaf"
    groups.setdefault(k, []).append((m, b))
made = {}
for g, parts in groups.items():
    V, F, UV, MI, n, mats = [], [], [], [], 0, []
    for m, b in parts:
        if m not in mats: mats.append(m)
        v = np.concatenate(b["v"]); V.append(np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)); F += [tuple(i + n for i in f) for f in b["f"]]; n += len(v); UV.append(np.concatenate(b["uv"])); MI += [mats.index(m)] * len(b["f"])
    me = bpy.data.meshes.new(g); me.from_pydata(np.concatenate(V).tolist(), [], F); me.uv_layers.new(name="UVMap").data.foreach_set("uv", np.concatenate(UV).ravel().astype("f"))
    for m in mats: made.setdefault(m, material(m)); me.materials.append(made[m])
    me.polygons.foreach_set("material_index", MI); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(38)); me.update()
    o = bpy.data.objects.new(g, me); s.collection.objects.link(o)
    if g in ("shell", "front", "rooms", "power", "site"):
        t = time.time(); me.uv_layers.new(name="LM"); me.uv_layers.active = me.uv_layers["LM"]
        bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.0012 if g != "power" else .002, area_weight=0, scale_to_bounds=False); bpy.ops.object.mode_set(mode="OBJECT")
        u = np.empty(len(me.loops) * 2, "f"); me.uv_layers["LM"].data.foreach_get("uv", u); u = u.reshape(-1, 2); a = sum(abs(np.dot(u[p.loop_start:p.loop_start+p.loop_total, 0], np.roll(u[p.loop_start:p.loop_start+p.loop_total, 1], 1)) - np.dot(u[p.loop_start:p.loop_start+p.loop_total, 1], np.roll(u[p.loop_start:p.loop_start+p.loop_total, 0], 1))) / 2 for p in me.polygons)
        print(g, "polys", len(me.polygons), "fill %.2f" % a, "%.1fs" % (time.time() - t))
        me.uv_layers["UVMap"].active_render = True
    print(g, mats)
bpy.ops.wm.save_as_mainfile(filepath=OUT)

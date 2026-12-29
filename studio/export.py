import sys, bpy, numpy as np
blend, leaf, out = sys.argv[1:4]; bpy.ops.wm.open_mainfile(filepath=blend); O = bpy.data.objects
o = O["leaf"]; c = np.load(leaf); a = o.data.color_attributes.new("C", "FLOAT_COLOR", "CORNER"); 
# one light value per leaf keeps the file small and the leaves crisp
mi = np.empty(len(o.data.polygons), "i"); o.data.polygons.foreach_get("material_index", mi); st = np.empty(len(mi), "i"); o.data.polygons.foreach_get("loop_start", st); vi = np.empty(len(o.data.loops), "i"); o.data.loops.foreach_get("vertex_index", vi)
acc = np.zeros((len(o.data.vertices), 3)); n = np.zeros(len(acc)); np.add.at(acc, vi, np.nan_to_num(c)); np.add.at(n, vi, 1); v = acc / np.maximum(n, 1)[:, None]; v = np.sqrt(np.clip(v, 0, 1)); a.data.foreach_set("color", np.concatenate([v[vi], np.ones((len(vi), 1))], 1).ravel().astype("f")); o.data.color_attributes.active_color = a; o.data.color_attributes.render_color_index = 0
for m in bpy.data.materials:
    m.use_nodes = True; m.node_tree.nodes.clear()
for x in list(o.data.uv_layers): o.data.uv_layers.remove(x)
for k in ("glass", "frontglass", "glow"):
    for x in list(O[k].data.uv_layers): O[k].data.uv_layers.remove(x)
bpy.ops.object.select_all(action="SELECT"); bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_yup=True, export_texcoords=True, export_normals=True, export_materials="EXPORT", export_image_format="NONE", export_vertex_color="ACTIVE", export_all_vertex_colors=False, export_cameras=False, export_lights=False, export_apply=False)

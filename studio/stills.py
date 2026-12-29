"""Path-traced photographs from the site's own camera positions. usage: stills.py house.blend name out.webp samples"""
import sys, os, json, subprocess; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, render, numpy as np; from PIL import Image
blend, name, out, spp = sys.argv[1:5]; HERE = os.path.dirname(os.path.abspath(__file__))
SH = json.loads(subprocess.check_output(["node", "--experimental-strip-types", "--no-warnings", "-e", "import('../src/three/shots.ts').then(m=>console.log(JSON.stringify({w:m.WIDE,t:m.TALL})))"], cwd=HERE))
CUT = {"at": 1, "pos": [8, 4, 35.5], "look": [4.9, 4.2, 0], "fov": 17, "off": [.02, 0]}
V = {"hero-wide": (SH["w"][0], 1900, 900), "hero-tall": (SH["t"][0], 900, 1700), "step-open": ({**SH["w"][0], "off": [0, 0], "fov": 14.5}, 1440, 900), "step-panels": ({**SH["w"][2], "off": [0, 0], "fov": 33}, 1440, 900), "step-inverter": ({**SH["w"][5], "off": [0, 0]}, 1440, 900), "step-battery": ({**SH["w"][7], "off": [0, 0]}, 1440, 900), "step-day": (CUT, 1440, 900), "step-night": (CUT, 1440, 900),
     "gone-night": ({"pos": [7, 2.6, 34], "look": [1.2, 3.6, 0], "fov": 21, "off": [0, 0]}, 1800, 1100), "lit-night": ({"pos": [7, 2.6, 40], "look": [1.2, 5.2, 0], "fov": 21, "off": [0, 0]}, 2000, 1200), **{f"tile-{t}": ({"pos": [24, 5.6, 34], "look": [1.7, 3.5, 0], "fov": 25.5, "off": [0, 0]}, 1000, 900) for t in ("day", "dusk", "night")}, "generator": ({"pos": [15.5, 1.9, 9.5], "look": [10.4, 1.0, -1.2], "fov": 24, "off": [0, 0]}, 1500, 1100)}
c, W, H = V[name]; bpy.ops.wm.open_mainfile(filepath=blend); s = bpy.context.scene; O = bpy.data.objects; night = name.endswith("night")
render.studio(s, night)
if night:
    if name != "gone-night": render.lamps(s)
    bpy.data.lights["sun"].energy = .13; next(n for n in s.world.node_tree.nodes if n.type == "BACKGROUND").inputs[1].default_value = .045
    if name == "gone-night":  # nobody home has power: lamps off, moon only
        bpy.data.lights["sun"].energy = .42
        import bmesh
        O["glow"].hide_render = O["power"].hide_render = True; me = O["shell"].data; bm = bmesh.new(); bm.from_mesh(me); drop = {i for i, m in enumerate(me.materials) if m.name in ("panel", "alu")}
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in drop], context="FACES"); bm.to_mesh(me); bm.free()  # this one is a house without solar
if not name.startswith("hero") and name not in ("step-open", "step-panels", "gone-night", "lit-night", "generator") and not name.startswith("tile"): O["front"].hide_render = O["frontglass"].hide_render = True
f = render.floor(s); tile = name.startswith("tile"); f.is_shadow_catcher = not tile
if tile:  # a lawn instead of the studio floor, and evening colour for the dusk picture
    f.scale = (7, 7, 7); g = bpy.data.materials.new("lawn"); g.use_nodes = True; t = g.node_tree; p = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED"); p.inputs["Roughness"].default_value = 1
    n = t.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 260; n.inputs["Detail"].default_value = 8; r = t.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .7
    r.color_ramp.elements[0].color = (.028, .062, .014, 1); r.color_ramp.elements[1].color = (.13, .2, .05, 1); co = t.nodes.new("ShaderNodeTexCoord"); t.links.new(co.outputs["Object"], n.inputs["Vector"]); t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], p.inputs["Base Color"]); f.data.materials.clear(); f.data.materials.append(g)
    if name == "tile-dusk": render.lamps(s); bpy.data.lights["sun"].color = (1, .5, .22); bpy.data.lights["sun"].energy *= .55; next(n for n in s.world.node_tree.nodes if n.type == "BACKGROUND").inputs[1].default_value *= .42
s.render.film_transparent = True; s.render.film_transparent = True; s.cycles.samples = int(spp); s.cycles.use_denoising = True; s.cycles.max_bounces = 7; s.cycles.transparent_max_bounces = 12; s.view_settings.view_transform = "Standard"; s.render.engine = "CYCLES"; s.render.threads_mode = "FIXED"; s.render.threads = int(os.environ.get("TH", "2"))
b = next(n for n in bpy.data.materials['panel'].node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Coat Weight'].default_value = .22; b.inputs['Specular IOR Level'].default_value = .2  # anti-reflective solar glass
if not night and name != "tile-dusk":
    for m in ("bulb", "strip"): next(n for n in bpy.data.materials[m].node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Emission Strength"].default_value = .3
render.camera(s, c["pos"], c["look"], c["fov"], W, H); k = max(W, H); s.camera.data.shift_x = -c["off"][0] * W / k; s.camera.data.shift_y = c["off"][1] * H / k
s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"; tmp = out + ".png"; s.render.filepath = tmp; bpy.ops.render.render(write_still=True)
im = Image.open(tmp).convert("RGBA")
if tile: im.save(out, quality=86, method=6); os.remove(tmp); print("ok", name); sys.exit()
bg = Image.new("RGBA", im.size, "#0d1220" if night else "#ecebe8"); Image.alpha_composite(bg, im).convert("RGB").save(out, quality=84, method=6); os.remove(tmp); print("ok", name)

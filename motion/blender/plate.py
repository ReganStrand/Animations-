"""Quiet Modern light plate.

A dark fluted (ribbed) panel with a warm strip light sweeping across it, so the ribs
catch light one after another. Slow camera push, shallow depth of field.

Usage (headless):
  blender -b -P blender/plate.py -- --out public/plate/ [--frames 1,84,168] [--pct 100] [--samples 48]
  Faster: --step 2 renders odd frames only; scripts/fill-plate.sh blends the even ones.
"""
import argparse
import math
import sys

import bpy
from mathutils import Vector

FRAMES = 168  # 7 s @ 24 fps; keep in sync with src/style/tokens.ts
AMBER = (1.0, 0.64, 0.34)  # ~3200 K tungsten, close to the #E0A458 accent


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--out", default="public/plate/")
    p.add_argument("--frames", default="", help="comma list of frames to render as stills")
    p.add_argument("--pct", type=int, default=100)
    p.add_argument("--width", type=int, default=1280)
    p.add_argument("--height", type=int, default=720)
    p.add_argument("--samples", type=int, default=40)
    p.add_argument("--start", type=int, default=1, help="first frame of an animation render")
    p.add_argument("--step", type=int, default=1, help="render every Nth frame (fill the rest with scripts/fill-plate.sh)")
    return p.parse_args(argv)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def material_fluted():
    m = bpy.data.materials.new("SatinBlack")
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.012, 0.012, 0.013, 1)
    bsdf.inputs["Metallic"].default_value = 0.35
    bsdf.inputs["Roughness"].default_value = 0.24
    # Fine anisotropic-ish breakup so highlights aren't CG-perfect.
    nodes, links = m.node_tree.nodes, m.node_tree.links
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 180.0
    noise.inputs["Detail"].default_value = 8.0
    mapping = nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (1.0, 1.0, 0.04)  # stretch vertically = brushed
    coord = nodes.new("ShaderNodeTexCoord")
    ramp = nodes.new("ShaderNodeMapRange")
    ramp.inputs["To Min"].default_value = 0.18
    ramp.inputs["To Max"].default_value = 0.34
    links.new(coord.outputs["Object"], mapping.inputs["Vector"])
    links.new(mapping.outputs["Vector"], noise.inputs["Vector"])
    links.new(noise.outputs["Fac"], ramp.inputs["Value"])
    links.new(ramp.outputs["Result"], bsdf.inputs["Roughness"])
    return m


def build_panel():
    radius, gap, count = 0.085, 0.18, 60
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=radius, depth=9.0, location=(-gap * count / 2, 0, 0))
    rib = bpy.context.active_object
    rib.name = "Rib"
    bpy.ops.object.shade_smooth()
    arr = rib.modifiers.new("Flutes", "ARRAY")
    arr.count = count
    arr.use_relative_offset = False
    arr.use_constant_offset = True
    arr.constant_offset_displace = (gap, 0, 0)
    rib.data.materials.append(material_fluted())
    # Backing plate so gaps between ribs read as deep black, not void.
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0.05, 0), rotation=(math.radians(90), 0, 0))
    back = bpy.context.active_object
    back.scale = (gap * count + 1, 9, 1)
    bm = bpy.data.materials.new("Back")
    bm.use_nodes = True
    bm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.004, 0.004, 0.004, 1)
    bm.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.9
    back.data.materials.append(bm)


def area_light(name, power, color, size, size_y, loc, rot):
    data = bpy.data.lights.new(name, "AREA")
    data.shape = "RECTANGLE"
    data.size, data.size_y = size, size_y
    data.energy, data.color = power, color
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location, obj.rotation_euler = loc, rot
    return obj


def build_lights():
    # The hero: a tall thin warm strip that travels left -> right.
    strip = area_light("Strip", 400, AMBER, 1.1, 2.6, (-3.4, -2.6, 0.25), (math.radians(90), 0, 0))
    strip.data.spread = math.radians(80)  # a beam, not a floodlight: most of the frame stays black
    strip.keyframe_insert("location", frame=1)
    strip.location.x = 1.7
    strip.keyframe_insert("location", frame=FRAMES)
    for fc in strip.animation_data.action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "SINE"
            kp.easing = "EASE_OUT"
    # A barely-there cool top light so the ribs never vanish into pure CG black.
    area_light("Top", 18, (0.78, 0.86, 1.0), 6.0, 2.0, (0.0, -1.2, 5.0), (math.radians(-20), 0, 0))


def build_camera():
    target = bpy.data.objects.new("Target", None)
    bpy.context.collection.objects.link(target)
    target.location = (0.2, 0, -0.05)
    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 55
    cam_data.sensor_width = 36
    cam_data.dof.use_dof = True
    cam_data.dof.aperture_fstop = 1.4
    cam_data.dof.focus_object = target
    cam = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam)
    track = cam.constraints.new("TRACK_TO")
    track.target = target
    track.track_axis, track.up_axis = "TRACK_NEGATIVE_Z", "UP_Y"
    # Slow push with a hint of lateral drift: dolly, not zoom.
    # Grazing angle: the panel recedes, so focus falls off along the ribs.
    cam.location = (-2.7, -3.05, 0.45)
    cam.keyframe_insert("location", frame=1)
    cam.location = (-2.3, -2.6, 0.36)
    cam.keyframe_insert("location", frame=FRAMES)
    for fc in cam.animation_data.action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"
    bpy.context.scene.camera = cam


def configure(args):
    s = bpy.context.scene
    s.frame_start, s.frame_end = 1, FRAMES
    s.render.fps = 24
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.samples = args.samples
    s.cycles.use_adaptive_sampling = True
    s.cycles.max_bounces = 2
    s.render.use_persistent_data = True
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    # Ubuntu's Blender build ships without OpenImageDenoise; fall back to more samples
    # and let the ffmpeg finish clean up residual noise under the grain.
    denoisers = [i.identifier for i in s.cycles.bl_rna.properties["denoiser"].enum_items]
    s.cycles.use_denoising = "OPENIMAGEDENOISE" in denoisers
    if s.cycles.use_denoising:
        s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.adaptive_threshold = 0.02
    s.render.resolution_x, s.render.resolution_y = args.width, args.height
    s.render.resolution_percentage = args.pct
    s.render.film_transparent = False
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Punchy" if "AgX - Punchy" in [
        i.identifier for i in s.view_settings.bl_rna.properties["look"].enum_items
    ] else "None"
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_depth = "8"
    world = bpy.data.worlds.new("Black")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.0
    s.world = world
    s.render.filepath = args.out.rstrip("/") + "/"


def main():
    args = parse_args()
    reset()
    build_panel()
    build_lights()
    build_camera()
    configure(args)
    print("Denoise:", bpy.context.scene.cycles.use_denoising)
    if args.frames:
        for f in [int(x) for x in args.frames.split(",")]:
            bpy.context.scene.frame_set(f)
            bpy.context.scene.render.filepath = f"{args.out.rstrip('/')}/{f:04d}.png"
            bpy.ops.render.render(write_still=True)
    else:
        s = bpy.context.scene
        s.frame_start, s.frame_step = args.start, args.step
        bpy.ops.render.render(animation=True)


main()

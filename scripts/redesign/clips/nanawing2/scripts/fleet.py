"""Studio cutouts for the Nanawing 2 homepage.

From this script's folder, with Blender 5.2 and the simulator's npm packages installed:
blender -b --factory-startup --python-exit-code 1 -P fleet.py -- /path/to/nanawing2 [nanajet ...]
"""

import math
from pathlib import Path
import subprocess
import sys

import bpy
from mathutils import Quaternion, Vector
import numpy as np

ANGLES = {  # camera azimuth, elevation, roll
    "nanaedge": (42, 23, 11),
    "nanatrainer": (48, 20, 9),
    "nanajet": (40, 24, 11),
    "nana3d": (41, 22, 8),
    "nanasoar": (54, 31, 7),
    "sky-surfer": (48, 24, 9),
    "nanaracer": (49, 22, 8),
    "nanadelta": (56, 31, 4),
}


def render(model, glb, output):
    w = 1600
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 12
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 3
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 6
    scene.render.film_transparent = True
    scene.render.resolution_x = w
    scene.render.resolution_y = int(w * 9 / 16)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - High Contrast"
    scene.view_settings.exposure = -1.1
    bpy.ops.import_scene.gltf(filepath=str(glb))
    bpy.context.view_layer.update()
    pts = [
        ob.matrix_world @ v.co
        for ob in scene.objects
        if ob.type == "MESH"
        for v in ob.data.vertices
    ]
    low = Vector(map(min, zip(*pts)))
    high = Vector(map(max, zip(*pts)))
    span = high[0] - low[0]
    centre = (low + high) * 0.5
    # Fill comes from a neutral studio reflection. Softboxes supply a warm key and cool rim.
    scene.world = bpy.data.worlds.new("Studio")
    scene.world.use_nodes = True
    nodes = scene.world.node_tree.nodes
    env = nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(
        str(
            Path(bpy.utils.system_resource("DATAFILES"))
            / "studiolights/world/studio.exr"
        )
    )
    bg = nodes.get("Background")
    scene.world.node_tree.links.new(env.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = 0.78

    def panel(position, power, width, height, tint):
        bpy.ops.object.light_add(type="AREA", location=centre + span * Vector(position))
        lamp = bpy.context.object
        lamp.rotation_euler = (
            (centre - lamp.location).to_track_quat("-Z", "Y").to_euler()
        )
        lamp.data.shape = "RECTANGLE"
        lamp.data.energy = power * span * span
        lamp.data.size = width * span
        lamp.data.size_y = height * span
        lamp.data.color = tint

    panel((0.49, 1.55, 1.95), 70, 1.75, 1.1, (1, 0.96, 0.9))
    panel((-1.6, -0.65, 1.25), 42, 0.75, 1.8, (0.72, 0.86, 1))
    panel((1.2, -0.3, 0.08), 7, 0.35, 1.25, (0.88, 0.94, 1))
    panel((-0.4, -1.3, -1.5), 9, 0.65, 1.4, (0.65, 0.76, 1))
    a, h, r = [math.radians(e) for e in ANGLES[model]]
    direction = Vector(
        (-math.cos(a) * math.cos(h), -math.sin(a) * math.cos(h), math.sin(h))
    )
    bpy.ops.object.camera_add(location=centre + direction * span * 2.5)
    camera = scene.camera = bpy.context.object
    camera.rotation_mode = "QUATERNION"
    camera.rotation_quaternion = (-direction).to_track_quat("-Z", "Y") @ Quaternion(
        (0, 0, 1), -r
    )
    camera.data.lens = 42
    bpy.context.view_layer.update()
    # Frame the model using the actual projected vertices for a consistent safe perimeter.
    co = np.array([(*p, 1) for p in pts])
    mat = (
        camera.calc_matrix_camera(
            bpy.context.evaluated_depsgraph_get(), x=w, y=scene.render.resolution_y
        )
        @ camera.matrix_world.inverted()
    )
    clip = co @ np.asarray(mat).T
    xy = clip[:, :2] / clip[:, 3:4]
    lo, hi = xy.min(axis=0), xy.max(axis=0)
    scale = 1.84 / max(hi - lo)
    camera.data.lens *= scale
    camera.data.shift_x = scale * (lo[0] + hi[0]) * 0.25
    camera.data.shift_y = scale * (lo[1] + hi[1]) * 0.25 * 9 / 16
    scene.render.filepath = str(output)
    bpy.ops.render.render(write_still=True)


def main():
    sim_path, *models = sys.argv[sys.argv.index("--") + 1 :]
    sim = Path(sim_path).resolve()
    models = models or list(ANGLES)
    if not set(models).issubset(ANGLES):
        raise ValueError(f"Choose aircraft from {list(ANGLES)}")
    scratch = sim / "outputs/home-fleet/final"
    dest = Path(__file__).resolve().parents[5] / "site/assets/nanawing2/fleet-26"
    scratch.mkdir(parents=True, exist_ok=True)
    dest.mkdir(parents=True, exist_ok=True)
    # Resize using premultiplied alpha so small details stay crisp on either background.
    encode = """const sharp = require("sharp");
const [source, dest] = process.argv.slice(1);
sharp(source).resize(1280).webp({ quality: 87, alphaQuality: 80, effort: 5, smartSubsample: true })
  .toFile(dest).catch(error => { console.error(error); process.exit(1); });"""
    for model in models:
        png = scratch / f"{model}.png"
        render(model, sim / "public/assets/aircraft" / f"{model}.glb", png)
        subprocess.run(
            ["node", "-e", encode, str(png), str(dest / f"{model}.webp")],
            cwd=sim,
            check=True,
        )


if __name__ == "__main__":
    main()

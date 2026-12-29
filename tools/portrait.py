# Photo de profil : Abdi (dessin animé) qui fait un clin d'œil, fond transparent.
import bpy, sys, os, math
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '..', 'lib'))
bpy.ops.wm.read_factory_settings(use_empty=True)
from toon import *
OUT = sys.argv[sys.argv.index('--') + 1]
sc = bpy.context.scene

c = character('Abdi', (0.45, 0.28, 0.17), (0.2, 0.42, 0.95), (0.08, 0.08, 0.1), hair=(0.06, 0.04, 0.03),
              hairstyle='cap', eyes=(0.3, 0.18, 0.08))
# boucles noires qui dépassent de la casquette
for s_ in (-1, 1):
    for k in range(3):
        sphere('curl', 0.16, (s_ * (0.72 + 0.04 * k), 0.05 + 0.15 * k, 0.12 - 0.1 * k), mat('hairc', (0.06, 0.04, 0.03), 0.45), c['hd'])
# « A » dans un rond blanc sur le sweat
W = mat('discw', (0.97, 0.97, 0.97), 0.6)
disc = cyl = bpy.ops.mesh.primitive_cylinder_add(radius=0.32, depth=0.04, location=(0, 0, 0))
d = bpy.context.object; d.data.materials.append(W); d.parent = c['torso']
d.location = (0, -0.66, 0.78); d.rotation_euler = (math.pi / 2, 0, 0)
t = text('A_txt', 'A', (0, -0.70, 0.62), mat('blueA', (0.2, 0.42, 0.95), 0.5), 0.42, c['torso'])
t.data.align_x = 'CENTER'
# expression : grand sourire + clin d'œil (œil droit fermé)
for o in c['mouths'].values(): o.scale = (0, 0, 0)
c['mouths']['grin'].scale = (1, 1, 1)
lid = c['lids'][1]; lid.scale = (1, 1, 1); lid.location = (0, 0, 0)
c['brows'][1].location.z += 0.06
c['brows'][0].location.z += 0.1
c['head'].rotation_euler = (0.05, 0, -0.12)

# lumière
bpy.ops.object.light_add(type='SUN', rotation=(0.8, 0.2, -0.5)); bpy.context.object.data.energy = 3.5
bpy.ops.object.light_add(type='AREA', location=(-3, -6, 5)); L = bpy.context.object; L.data.energy = 900; L.data.size = 6
L.rotation_euler = (0.9, 0, -0.45)
bpy.ops.object.light_add(type='AREA', location=(4, 3, 5)); R = bpy.context.object; R.data.energy = 600; R.data.size = 4
R.rotation_euler = (-0.7, 0.6, 0)
w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.9, 0.9, 1, 1)
w.node_tree.nodes['Background'].inputs[1].default_value = 0.6; sc.world = w

# caméra : tête + épaules
bpy.ops.object.camera_add(location=(0.0, -9.5, 3.55)); cam = bpy.context.object
cam.rotation_euler = (math.radians(90), 0, 0); cam.data.lens = 85; sc.camera = cam

sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.cycles.use_denoising = True
sc.render.film_transparent = True
sc.render.resolution_x = sc.render.resolution_y = 1600
sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)

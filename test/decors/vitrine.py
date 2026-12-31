# Vitrine : chaque décor du nouvel outil, importé dans l'outil rapide, une image chacun
import bpy, sys, os, math
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..', '..')
sys.path.insert(0, os.path.join(R, 'lib'))
from mathutils import Vector
part = sys.argv[sys.argv.index('--') + 1]; view = sys.argv[sys.argv.index('--') + 2] if len(sys.argv) > sys.argv.index('--') + 2 else 'face'
bpy.ops.wm.read_factory_settings(use_empty=True)
from aura_import import importe
sc = bpy.context.scene
A = importe(os.path.join(R, 'assets_aura', 'raw', part + '.json'), part.upper())
bpy.context.view_layer.update()
mn = Vector((1e9,) * 3); mx = Vector((-1e9,) * 3)
for o in bpy.data.objects:
    if o.type != 'MESH' or o.hide_render: continue
    for c in o.bound_box:
        v = o.matrix_world @ Vector(c); mn = Vector(map(min, mn, v)); mx = Vector(map(max, mx, v))
print('BBOX', part, tuple(round(a, 1) for a in mn), tuple(round(a, 1) for a in mx))
w = bpy.data.worlds.new('ciel'); w.use_nodes = True; N = w.node_tree.nodes
env = N.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(R, 'assets_aura', 'polyhaven', 'kloofendal_48d_partly_cloudy_puresky.hdr'))
w.node_tree.links.new(env.outputs['Color'], N['Background'].inputs['Color']); sc.world = w
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.0; sun.color = (1, 0.85, 0.65); so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(55), 0, math.radians(-40))
ce = (mn + mx) / 2; sz = mx - mn
cd = bpy.data.cameras.new('c'); cd.lens = 28; cd.clip_end = 5000; cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam)
dist = max(sz.x, sz.z * 1.2, 4) * 1.1
if view == 'face': cam.location = ce + Vector((dist * 0.35, -dist, sz.z * 0.15))
else: cam.location = Vector((ce.x, mn.y + sz.y * 0.15, mn.z + 1.6)); ce = Vector((ce.x, mx.y, mn.z + 1.6))
cam.rotation_euler = (ce - cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam
sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = True
sc.render.resolution_x = 540; sc.render.resolution_y = 960; sc.view_settings.view_transform = 'AgX'
sc.render.filepath = os.path.join(D, part + '_' + view + '.jpg'); sc.render.image_settings.file_format = 'JPEG'; bpy.ops.render.render(write_still=True)

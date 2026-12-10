import bpy, sys, math
sys.path.insert(0, '/home/user/3d/lib')
from toon import *
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.35, 0.6, 1.0, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.0
G = mat('grass', (0.25, 0.6, 0.15), 0.9)
bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.active_object.data.materials.append(G)
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.2; sun.angle = 0.2
so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(50), 0, math.radians(-30))
a = character('malik', (0.45, 0.28, 0.17), (0.4, 0.8, 0.25), (0.15, 0.2, 0.45), hairstyle='curly', shoes=(1, 0.85, 0.15), loc=(-2.2, 0, 0))
b = character('lina', (0.98, 0.8, 0.66), (1.0, 0.45, 0.65), (0.4, 0.3, 0.7), hair=(0.95, 0.75, 0.3), hairstyle='pigtails', eyes=(0.2, 0.5, 0.85), loc=(0, 0, 0))
d = character('sam', (0.8, 0.58, 0.4), (0.95, 0.6, 0.1), (0.2, 0.2, 0.25), hair=(0.1, 0.06, 0.03), hairstyle='spiky', loc=(2.2, 0, 0))
set_expr(a, 1, 'determined'); set_expr(b, 1, 'happy'); set_expr(d, 1, 'surprised')
key(b['armR'], 1, rot=(-2.6, 0, -0.3))
cd = bpy.data.cameras.new('cam'); cd.lens = 35; cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (0, -10.5, 3.2); cam.rotation_euler = (math.radians(84), 0, 0)
sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True
sc.render.resolution_x = 900; sc.render.resolution_y = 600; sc.view_settings.view_transform = 'Standard'
sc.frame_set(1); sc.render.filepath = '/home/user/3d/test/persos.png'; bpy.ops.render.render(write_still=True)

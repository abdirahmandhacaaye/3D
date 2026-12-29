import bpy, sys, os, math
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '..', 'lib'))
bpy.ops.wm.read_factory_settings(use_empty=True)
from toon import *
from bloc import bloc
OUT = sys.argv[sys.argv.index('--') + 1]
sc = bpy.context.scene
A = bloc('A', (0.98, 0.84, 0.62), (0.2, 0.5, 0.85), (0.1, 0.1, 0.12), hair=(0.75, 0.38, 0.12), hairstyle='swoop',
         jacket=(0.08, 0.08, 0.1), logo=(0.1, 0.15, 0.3), loc=(0, 0, 0))
B = bloc('B', (0.55, 0.36, 0.22), (0.1, 0.1, 0.1), (0.1, 0.1, 0.12), hair=(0.06, 0.04, 0.03), hairstyle='cap', loc=(-2.6, 3, 0), rotz=0.3)
C = bloc('C', (0.98, 0.84, 0.62), (1.0, 0.6, 0.75), (0.95, 0.55, 0.7), hair=(1.0, 0.85, 0.9), hairstyle='pigtails', loc=(2.8, 3.5, 0), rotz=-0.3)
E = bloc('E', (0.8, 0.6, 0.42), (0.95, 0.75, 0.1), (0.2, 0.3, 0.6), hair=(0.1, 0.07, 0.05), hairstyle='afro', loc=(-1.2, 7, 0), rotz=0.2)
set_expr(A, 1, 'happy'); set_expr(B, 1, 'surprised'); set_expr(C, 1, 'smile'); set_expr(E, 1, 'laugh')
for c in (A, B, C, E): blink(c, 0, 0.1)
key(A['legL'], 1, rot=(0.4, 0, 0)); key(A['legR'], 1, rot=(-0.4, 0, 0)); key(A['armL'], 1, rot=(-0.35, 0, 0.08)); key(A['armR'], 1, rot=(0.35, 0, -0.08))
# sol + chemin rouge + bâtiments
box('grass', (60, 80, 0.2), (0, 20, -0.1), mat('g', (0.2, 0.7, 0.15), 0.85), bevel=0)
box('path', (7, 80, 0.22), (0, 20, -0.08), mat('p', (0.8, 0.12, 0.08), 0.85), bevel=0)
for x, y, col in ((-10, 14, (0.35, 0.35, 0.4)), (10, 16, (0.4, 0.4, 0.45)), (-6, 30, (0.7, 0.7, 0.72)), (8, 32, (0.85, 0.5, 0.3))):
    box('bat', (7, 6, 7), (x, y, 3.5), mat('b', col, 0.8), bevel=0.2)
    box('win', (5, 0.1, 2.5), (x, y - 3.05, 4), mat('w', (0.85, 0.92, 1.0), 0.3), bevel=0.05)
bpy.ops.object.light_add(type='SUN', rotation=(0.9, 0.2, -0.6)); bpy.context.object.data.energy = 4.5
w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.45, 0.7, 1, 1)
w.node_tree.nodes['Background'].inputs[1].default_value = 0.45; sc.world = w
bpy.ops.object.camera_add(location=(1.5, -10, 3.6)); cam = bpy.context.object
cam.rotation_euler = (math.radians(86), 0, math.radians(8)); cam.data.lens = 32; sc.camera = cam
sc.render.engine = 'CYCLES'; sc.cycles.samples = 8; sc.cycles.use_denoising = True
sc.render.resolution_x = 720; sc.render.resolution_y = 720
sc.view_settings.view_transform = 'Standard'
sc.frame_set(1); sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)

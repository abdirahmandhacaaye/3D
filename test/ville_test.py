import bpy, sys, math
sys.path.insert(0, '/home/user/3d/lib')
bpy.ops.wm.read_factory_settings(use_empty=True)
from toon import *
from ville import *
sc = bpy.context.scene; sc.world = ciel(sc)
ville()
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.2; sun.angle = 0.15
so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(50), 0, math.radians(-35))
a = character('yanis', (0.45, 0.28, 0.17), (0.98, 0.65, 0.12), (0.1, 0.45, 0.5), hairstyle='afro', shoes=(1, 0.5, 0.1), loc=(1.5, 10, 0.05), rotz=math.radians(160))
set_expr(a, 1, 'happy')
cd = bpy.data.cameras.new('cam'); cd.lens = 24; cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (3.5, 2.0, 3.0); cam.rotation_euler = (math.radians(82), 0, math.radians(12))
sc.render.engine = 'CYCLES'; sc.cycles.samples = 8; sc.cycles.use_denoising = True
sc.render.resolution_x = 540; sc.render.resolution_y = 960; sc.view_settings.view_transform = 'Standard'
sc.render.filepath = '/home/user/3d/test/ville.png'; bpy.ops.render.render(write_still=True)

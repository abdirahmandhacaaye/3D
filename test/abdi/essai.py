# Essai : Abdi (avatar 1 du nouvel outil) dans l'outil rapide, ciel Poly Haven, flou d'arrière-plan
import bpy, sys, os, math
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..', '..')
sys.path.insert(0, os.path.join(R, 'lib'))
bpy.ops.wm.read_factory_settings(use_empty=True)
from abdi import abdi
sc = bpy.context.scene
A = abdi()
# sol : herbe sèche dorée
me = bpy.data.meshes.new('sol'); import bmesh; bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=60); bm.to_mesh(me)
sol = bpy.data.objects.new('sol', me); sc.collection.objects.link(sol)
m = bpy.data.materials.new('sol'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (0.42, 0.28, 0.13, 1); b.inputs['Roughness'].default_value = 0.95; me.materials.append(m)
# ciel Poly Haven (aube dorée)
w = bpy.data.worlds.new('ciel'); w.use_nodes = True; N = w.node_tree.nodes
env = N.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(R, 'assets_aura', 'polyhaven', os.environ.get('HDRI', 'kiara_1_dawn') + '.hdr'))
mp = N.new('ShaderNodeMapping'); tc = N.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(float(os.environ.get('HROT', '200'))))
w.node_tree.links.new(tc.outputs['Generated'], mp.inputs['Vector']); w.node_tree.links.new(mp.outputs['Vector'], env.inputs['Vector'])
w.node_tree.links.new(env.outputs['Color'], N['Background'].inputs['Color']); N['Background'].inputs['Strength'].default_value = 1.0; sc.world = w
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.5; sun.color = (1, 0.78, 0.55); sun.angle = 0.08
so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(68), 0, math.radians(-75))
rim = bpy.data.lights.new('rim', 'AREA'); rim.energy = 900; rim.size = 3; rim.color = (1.0, 0.75, 0.5)
ro = bpy.data.objects.new('rim', rim); sc.collection.objects.link(ro); ro.location = (-3.5, 4.0, 4.0)
from mathutils import Vector; ro.rotation_euler = (Vector((0, 0, 2.2)) - ro.location).to_track_quat('-Z', 'Y').to_euler()
fill = bpy.data.lights.new('fill', 'AREA'); fill.energy = 250; fill.size = 4; fill.color = (0.75, 0.82, 1.0)
fo = bpy.data.objects.new('fill', fill); sc.collection.objects.link(fo); fo.location = (3.5, -4.0, 2.5); fo.rotation_euler = (Vector((0, 0, 2.0)) - fo.location).to_track_quat('-Z', 'Y').to_euler()
# caméras
def cam(n, loc, tgt, lens, fd):
    cd = bpy.data.cameras.new(n); cd.lens = lens; cd.dof.use_dof = True; cd.dof.focus_distance = fd; cd.dof.aperture_fstop = 2.0
    c = bpy.data.objects.new(n, cd); sc.collection.objects.link(c); c.location = loc
    from mathutils import Vector; d = Vector(tgt) - Vector(loc); c.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); return c
C1 = cam('corps', (0.6, -9.0, 1.9), (0, 0, 1.75), 50, 9.0)
C2 = cam('visage', (0.35, -3.2, 3.0), (0, 0, 2.95), 60, 3.2)
sc.render.engine = 'CYCLES'; sc.cycles.samples = int(os.environ.get('CSAMP', '16')); sc.cycles.use_denoising = True
sc.render.resolution_x = 540; sc.render.resolution_y = 960; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
for c, n in ((C1, 'corps'), (C2, 'visage')):
    sc.camera = c; sc.render.filepath = os.path.join(D, n + '.jpg'); sc.render.image_settings.file_format = 'JPEG'; bpy.ops.render.render(write_still=True)

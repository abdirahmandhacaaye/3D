# Essai décor : village + château + montagnes du nouvel outil, sol et pierre Poly Haven, Abdi devant
import bpy, sys, os, math
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..', '..')
sys.path.insert(0, os.path.join(R, 'lib'))
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
from aura_import import importe
from abdi import abdi
sc = bpy.context.scene; PH = os.path.join(R, 'assets_aura', 'polyhaven')
def tex_mat(name, base, scale, tint=(1, 1, 1)):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,) * 3
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    def img(k, nc=False):
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(PH, '%s_%s_1k.jpg' % (base, k))); t.projection = 'BOX'; t.projection_blend = 0.3
        if nc: t.image.colorspace_settings.name = 'Non-Color'
        L.new(mp.outputs['Vector'], t.inputs['Vector']); return t
    d = img('diff'); mu = N.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs['Factor'].default_value = 1
    L.new(d.outputs['Color'], mu.inputs['A']); mu.inputs['B'].default_value = (*tint, 1); L.new(mu.outputs['Result'], b.inputs['Base Color'])
    r = img('rough', True); L.new(r.outputs['Color'], b.inputs['Roughness'])
    n = img('nor_gl', True); nm = N.new('ShaderNodeNormalMap'); L.new(n.outputs['Color'], nm.inputs['Color']); L.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m
for p in ('cb', 'cf', 'ca', 'mf', 'mb', 'fb'):
    try: O = importe(os.path.join(R, 'assets_aura', 'raw', p + '.json'), p.upper())
    except Exception as ex: print('SKIP', p, ex); continue
    if p == 'ca':
        for o in O.values():
            if getattr(o, 'type', '') == 'MESH': o.data.materials[0] = tex_mat('pierre', 'castle_wall_slates', 0.35, (0.85, 0.8, 0.9))
# sol en herbe
bpy.ops.mesh.primitive_plane_add(size=900, location=(0, 0, 0)); g = bpy.context.object; g.data.materials.append(tex_mat('herbe', 'aerial_grass_rock', 0.08, (0.95, 0.85, 0.6)))
A = abdi(loc=(0.6, -2.0, 0), rotz=0.25)
from habitant import habitant
import random; G = random.Random(int(os.environ.get('GRAINE', '7')))
for j, (x, y, r) in enumerate([(-2.8, 3.5, 0.5), (3.6, 5.0, -0.4), (-0.8, 9.0, 0.1)]):
    habitant(G.randrange(6), 'H%d' % j, (x, y, 0), r, seed=G.randrange(10**6))
w = bpy.data.worlds.new('ciel'); w.use_nodes = True; N = w.node_tree.nodes
env = N.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(PH, 'kiara_1_dawn.hdr'))
mp = N.new('ShaderNodeMapping'); tc = N.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(110))
w.node_tree.links.new(tc.outputs['Generated'], mp.inputs['Vector']); w.node_tree.links.new(mp.outputs['Vector'], env.inputs['Vector'])
w.node_tree.links.new(env.outputs['Color'], N['Background'].inputs['Color']); N['Background'].inputs['Strength'].default_value = 1.2; sc.world = w
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 4.0; sun.color = (1, 0.72, 0.45); sun.angle = 0.05
so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(76), 0, math.radians(-120))
cd = bpy.data.cameras.new('c'); cd.lens = 32; cd.clip_end = 3000; cd.dof.use_dof = True; cd.dof.focus_distance = 9.7; cd.dof.aperture_fstop = 2.8
cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); cam.location = (-0.5, -11.5, 1.5)
cam.rotation_euler = (Vector((2.0, 30.0, 4.5)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam
sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = True
sc.render.resolution_x = 540; sc.render.resolution_y = 960; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
sc.render.filepath = os.path.join(D, 'village.jpg'); sc.render.image_settings.file_format = 'JPEG'; bpy.ops.render.render(write_still=True)

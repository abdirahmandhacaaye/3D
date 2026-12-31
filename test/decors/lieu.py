# Essai décor intérieur/rue du nouvel outil avec Abdi : -- <part> camx camy camz cibx ciby cibz abdix abdiy
import bpy, sys, os, math
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..', '..')
sys.path.insert(0, os.path.join(R, 'lib'))
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; part = a[0]; v = list(map(float, a[1:]))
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
HAB = {'hall': {'HALL_6': ('wood_floor_deck', 0.5, (1, .9, .8)), 'HALL_1': ('painted_plaster_wall', 0.3, (1, .88, .72))}}
O = importe(os.path.join(R, 'assets_aura', 'raw', part + '.json'), part.upper())
for k, (b, sc_, ti) in HAB.get(part, {}).items():
    o = bpy.data.objects.get(k)
    if o: o.data.materials.clear(); o.data.materials.append(tex_mat(k, b, sc_, ti))
import random; random.seed(3)
for o in bpy.data.objects:
    if o.name in ('HALL_11', 'HALL_15', 'HALL_18'):
        m = bpy.data.materials.new('tableau'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.5; n.inputs['Detail'].default_value = 6
        cr = N.new('ShaderNodeValToRGB'); c = [(0.9,0.55,0.2,1),(0.15,0.3,0.55,1),(0.85,0.75,0.4,1)]; random.shuffle(c)
        cr.color_ramp.elements[0].color = c[0]; cr.color_ramp.elements[1].color = c[1]; e = cr.color_ramp.elements.new(0.5); e.color = c[2]
        L.new(n.outputs['Fac'], cr.inputs['Fac']); L.new(cr.outputs['Color'], N['Principled BSDF'].inputs['Base Color']); o.data.materials.clear(); o.data.materials.append(m)
abdi(loc=(v[6], v[7], 0), rotz=math.atan2(v[0] - v[6], -(v[1] - v[7])) + 0.25)
w = bpy.data.worlds.new('ciel'); w.use_nodes = True; N = w.node_tree.nodes
env = N.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(PH, 'kloofendal_48d_partly_cloudy_puresky.hdr'))
w.node_tree.links.new(env.outputs['Color'], N['Background'].inputs['Color']); sc.world = w
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.5; sun.color = (1, 0.8, 0.55)
so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(60), 0, math.radians(-130))
for p, e, c in (((v[6] - 2.5, v[7] - 3, 3.5), 600, (1, .8, .6)), ((v[6] + 3, v[7] + 2.5, 4), 500, (.6, .75, 1))):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = 3; l.color = c; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = p
    o.rotation_euler = (Vector((v[6], v[7], 2)) - o.location).to_track_quat('-Z', 'Y').to_euler()
cd = bpy.data.cameras.new('c'); cd.lens = 30; cd.clip_end = 3000; cd.dof.use_dof = True; cd.dof.aperture_fstop = 3.5
cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); cam.location = v[0:3]
cd.dof.focus_distance = (Vector((v[6], v[7], 2)) - cam.location).length
cam.rotation_euler = (Vector(v[3:6]) - cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam
sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.use_denoising = True
sc.render.resolution_x = 540; sc.render.resolution_y = 960; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
sc.render.filepath = os.path.join(D, part + '_abdi.jpg'); sc.render.image_settings.file_format = 'JPEG'; bpy.ops.render.render(write_still=True)

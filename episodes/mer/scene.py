# « Personne ne fait de vagues pendant sa soupe »  (30 s, 30 i/s)
# Abdi et le géant viennent du nouvel outil ; plage, rocher, sable et ciel : Poly Haven (gratuit, CC0).
# Tout est une fonction du temps : upd(t) place la mer, les personnages, les mouettes... à chaque image.
import bpy, sys, os, math, random
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..', '..')
sys.path.insert(0, os.path.join(R, 'lib'))
bpy.ops.wm.read_factory_settings(use_empty=True)
from mathutils import Vector, Matrix, Euler
from toon import F, mat, box, sphere, cone, torus, empty
from cine import shot, render, ENVFN
from abdi import abdi, _m, _piece
from habitant import habitant
from aura_import import importe
from pose import rot, accroche
PI = math.pi
os.environ.setdefault('VIEW', 'AgX'); os.environ.setdefault('LOOK', 'AgX - Punchy')
sc = bpy.context.scene
PH = os.path.join(R, 'assets_aura', 'polyhaven')
END = 31.0; LASTF = F(END) - 1
HIT = 17.0          # en temps de conception (g) ; dans la vidéo : 17,6 s
# temps de la vidéo (calé sur la voix de Nicolas) -> temps de conception de la scène
GP = [(0, 0), (4.2, 3.0), (6.0, 5.2), (7.8, 7.2), (10.4, 10.0), (12.6, 12.0), (13.9, 13.3), (14.6, 14.0), (17.5, 16.9),
      (19.6, 19.0), (21.5, 21.0), (24.2, 24.0), (27.2, 27.0), (30.0, 29.0), (31.0, 30.0)]
def g(tv): return float(np.interp(tv, [a for a, b in GP], [b for a, b in GP]))

def ss(a, b, x):
    u = min(1.0, max(0.0, (x - a) / (b - a))); return u * u * (3 - 2 * u)
def mix(a, b, u): return a + (b - a) * u

# ------------------------------------------------------------------ temps du monde (ralenti : élan, flottement, claquement)
_TT = np.arange(0, END + 2, 1 / 300.0)
def _speed(t):
    if 13.75 <= t < 14.0: return 1.4
    if 14.0 <= t < 16.65: return 0.16
    if 16.65 <= t < 16.9: return mix(0.16, 1.0, (t - 16.65) / 0.25)
    return 1.0
_TW = np.concatenate([[0], np.cumsum([_speed(t) / 300.0 for t in _TT[:-1]])])
def tw(t): return float(np.interp(t, _TT, _TW))

# ------------------------------------------------------------------ ciel et soleil (fin d'après-midi, de côté)
w = bpy.data.worlds.new('ciel'); w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links
env = N.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(PH, os.environ.get('HDRI', 'kloofendal_48d_partly_cloudy_puresky') + '.hdr'))
tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(float(os.environ.get('HROT', '150'))))
L.new(tc.outputs['Generated'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], env.inputs['Vector'])
L.new(env.outputs['Color'], N['Background'].inputs['Color']); N['Background'].inputs['Strength'].default_value = float(os.environ.get('SKY', '1.8'))
sc.world = w
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 4.0; sun.color = (1.0, 0.82, 0.6); sun.angle = 0.04
SUN = bpy.data.objects.new('sun', sun); sc.collection.objects.link(SUN); SUN.rotation_euler = (math.radians(62), 0, math.radians(-125))
ENVFN['day'] = lambda: None
fl = bpy.data.lights.new('fill', 'AREA'); fl.energy = 350; fl.size = 4; fl.color = (1.0, 0.9, 0.8)
FL = bpy.data.objects.new('fill', fl); sc.collection.objects.link(FL); FL.location = (2.5, -6, 4.5)
FL.rotation_euler = (Vector((0, 0.5, 2.6)) - FL.location).to_track_quat('-Z', 'Y').to_euler()

def tex_mat(name, base, scale, tint=(1, 1, 1), rough_mul=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,) * 3
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    def img(k, nc=False):
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(PH, '%s_%s_1k.jpg' % (base, k)))
        if nc: t.image.colorspace_settings.name = 'Non-Color'
        L.new(mp.outputs['Vector'], t.inputs['Vector']); return t
    d = img('diff'); mu = N.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs['Factor'].default_value = 1
    L.new(d.outputs['Color'], mu.inputs['A']); mu.inputs['B'].default_value = (*tint, 1); L.new(mu.outputs['Result'], b.inputs['Base Color'])
    r = img('rough', True); rm = N.new('ShaderNodeMath'); rm.operation = 'MULTIPLY'; rm.inputs[1].default_value = rough_mul
    L.new(r.outputs['Color'], rm.inputs[0]); L.new(rm.outputs['Value'], b.inputs['Roughness'])
    n = img('nor_gl', True); nm = N.new('ShaderNodeNormalMap'); L.new(n.outputs['Color'], nm.inputs['Color']); L.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m

# ------------------------------------------------------------------ sol : sable sec devant, sable mouillé qui descend sous la mer
def bed(x, y): return np.where(y < 0, -0.03 * y, -0.06 * y) + 0.04 * np.sin(x * 0.7) * np.sin(y * 0.5) * np.clip(np.abs(y) / 6, 0, 1)
def grid(name, xs, ys):
    X, Y = np.meshgrid(xs, ys); nx, ny = len(xs), len(ys)
    me = bpy.data.meshes.new(name); V = np.c_[X.ravel(), Y.ravel(), np.zeros(X.size)]
    I = np.arange(nx * ny).reshape(ny, nx); q = np.c_[I[:-1, :-1].ravel(), I[:-1, 1:].ravel(), I[1:, 1:].ravel(), I[1:, :-1].ravel()]
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel())
    me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.ravel().astype(np.int32))
    me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4, dtype=np.int32)); me.polygons.foreach_set('loop_total', np.full(len(q), 4, np.int32))
    me.update(); me.validate()
    me.polygons.foreach_set('use_smooth', np.ones(len(q), bool))
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    return o, X.ravel(), Y.ravel()

GX = np.r_[np.linspace(-120, -16, 40, endpoint=False), np.linspace(-16, 16, 230, endpoint=False), np.linspace(16, 120, 41)]
GY = np.r_[np.linspace(-60, -2, 40, endpoint=False), np.linspace(-2, 40, 170, endpoint=False), np.linspace(40, 110, 50, endpoint=False), np.linspace(110, 400, 25)]
SOL, SX, SY = grid('sol', GX[::2], GY[::2])
co = np.c_[SX, SY, bed(SX, SY)].astype(np.float32); SOL.data.vertices.foreach_set('co', co.ravel()); SOL.data.update()
# sable : sec / mouillé selon y
ms = bpy.data.materials.new('sable'); ms.use_nodes = True; Nn = ms.node_tree.nodes; Ll = ms.node_tree.links
dry = tex_mat('sec', 'coast_sand_01', 0.18, (1.0, 0.9, 0.75)); wet = tex_mat('mouille', 'damp_beach_sand', 0.2, (1.0, 0.9, 0.78), 0.5)
# on fusionne les deux arbres : simple mélange de deux BSDF par la coordonnée y
Nn.remove(Nn['Principled BSDF'])
def _copy(src, pre):
    mp = {}
    for n in src.node_tree.nodes:
        if n.type == 'OUTPUT_MATERIAL': continue
        c = Nn.new(n.bl_idname); mp[n.name] = c
        for a in ('image', 'operation', 'data_type', 'blend_type'):
            if hasattr(n, a):
                try: setattr(c, a, getattr(n, a))
                except Exception: pass
        for i, s_ in enumerate(n.inputs):
            if hasattr(s_, 'default_value'):
                try: c.inputs[i].default_value = s_.default_value
                except Exception: pass
    for l in src.node_tree.links:
        if l.to_node.type == 'OUTPUT_MATERIAL': continue
        Ll.new(mp[l.from_node.name].outputs[l.from_socket.identifier] if l.from_socket.identifier in mp[l.from_node.name].outputs else mp[l.from_node.name].outputs[list(l.from_node.outputs).index(l.from_socket)],
               mp[l.to_node.name].inputs[list(l.to_node.inputs).index(l.to_socket)])
    return mp['Principled BSDF']
b1 = _copy(dry, 'd'); b2 = _copy(wet, 'w')
tc = Nn.new('ShaderNodeTexCoord'); sep = Nn.new('ShaderNodeSeparateXYZ'); Ll.new(tc.outputs['Object'], sep.inputs['Vector'])
mr = Nn.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -3.0; mr.inputs['From Max'].default_value = 0.5
Ll.new(sep.outputs['Y'], mr.inputs['Value'])
msh = Nn.new('ShaderNodeMixShader'); Ll.new(mr.outputs['Result'], msh.inputs['Fac']); Ll.new(b1.outputs['BSDF'], msh.inputs[1]); Ll.new(b2.outputs['BSDF'], msh.inputs[2])
Ll.new(msh.outputs['Shader'], Nn['Material Output'].inputs['Surface'])
SOL.data.materials.append(ms)

# ------------------------------------------------------------------ la mer : maillage recalculé à chaque image
MER, MX, MY = grid('mer', GX, GY[GY > -3])
MBED = bed(MX, MY)
mw_ = bpy.data.materials.new('eau'); mw_.use_nodes = True; Nw = mw_.node_tree.nodes; Lw = mw_.node_tree.links; bw = Nw['Principled BSDF']
bw.inputs['Base Color'].default_value = (0.02, 0.16, 0.2, 1); bw.inputs['Roughness'].default_value = 0.04
bw.inputs['Transmission Weight'].default_value = 0.6; bw.inputs['IOR'].default_value = 1.33
at = Nw.new('ShaderNodeAttribute'); at.attribute_name = 'ecume'
bf = Nw.new('ShaderNodeBsdfPrincipled'); bf.inputs['Base Color'].default_value = (0.92, 0.95, 0.96, 1); bf.inputs['Roughness'].default_value = 0.6
bf.inputs['Subsurface Weight'].default_value = 0.3
mx_ = Nw.new('ShaderNodeMixShader'); Lw.new(at.outputs['Fac'], mx_.inputs['Fac']); Lw.new(bw.outputs['BSDF'], mx_.inputs[1]); Lw.new(bf.outputs['BSDF'], mx_.inputs[2])
Lw.new(mx_.outputs['Shader'], Nw['Material Output'].inputs['Surface'])
MER.data.materials.append(mw_)
FOAM = MER.data.attributes.new('ecume', 'FLOAT', 'POINT')
WAVES = [(0.10, 0.55, 0.18, 0.9), (0.07, 0.9, -0.35, 1.3), (0.05, 1.6, 0.6, 1.9), (0.035, 2.7, -0.9, 2.6), (0.22, 0.12, 0.05, 0.45)]

# ------------------------------------------------------------------ rocher d'Abdi + petits rochers
def gltf(m, loc, s, rz=0.0):
    bpy.ops.import_scene.gltf(filepath=os.path.join(PH, 'models', m, m + '_1k.gltf'))
    o = bpy.context.selected_objects[0]; o.location = loc; o.scale = (s, s, s); o.rotation_euler = (0, 0, rz); return o
ROCK = gltf('boulder_01', (0, 1.0, -0.15), 1.45, 0.4)
for i, (x, y, s, r_) in enumerate([(-3.2, 2.5, 0.7, 1.0), (2.8, 1.8, 0.55, 2.2), (-14, -6, 0.9, 0.3), (16, 4, 1.1, 1.7), (-24, 6, 1.3, 2.9)]):
    gltf('boulder_01', (x, y, -0.2), s, r_)
BUOY = gltf('lifebuoy', (9.5, -1.6, 1.9), 2.0, 0.3)

# ------------------------------------------------------------------ Abdi assis sur son rocher
A = abdi(loc=(0, 0, 0), rotz=0.0)
for i in (37, 44): rot(A[i], -1.45, 0, 0)
for i in (39, 46): rot(A[i], 1.45, 0, 0)
accroche(A[50], A[22])
A[52].hide_render = False; A[52].hide_viewport = False
A[52].scale = (0.82, 1, 0.82); A[52].data.materials.clear(); A[52].data.materials.append(mat('soupe', (0.85, 0.42, 0.08), 0.15))
bpy.context.view_layer.update()
_low = min((A[i].matrix_world @ Vector(c)).z for i in (38, 45) for c in A[i].bound_box)
ABDI_ROOT = Vector((0.0, 0.55, 1.33 - _low))
A['root'].location = ABDI_ROOT
LIDS = A['lids']; MOUTH = bpy.data.objects['ABDI_bouche']

# ------------------------------------------------------------------ le géant sur son jet-ski debout
GS = 0.42
G = importe(os.path.join(R, 'assets_aura', 'raw', 'giant.json'), 'GEANT', (0, 0, 0), 0.0, GS)
bpy.context.view_layer.update()
_gh = G[5]; _P = [_gh.matrix_world @ Vector(c) for c in _gh.bound_box]
_gx = sum(p.x for p in _P) / 8; _gfy = min(p.y for p in _P); _gz0 = min(p.z for p in _P); _gzh = max(p.z for p in _P) - _gz0
GMOUTH = _piece('GEANT_bouche', 'sphere', (0.22 * _gzh, 0.05 * _gzh, 0.07 * _gzh), (_gx, _gfy + 0.02, _gz0 + 0.22 * _gzh), _m('G_bouche', (0.08, 0.02, 0.03), 0.5), G[4])
JS = empty('jetski')
RED = mat('js_rouge', (0.75, 0.05, 0.04), 0.3); WHT = mat('js_blanc', (0.92, 0.92, 0.9), 0.35); BLKm = mat('js_noir', (0.03, 0.03, 0.035), 0.4)
box('js_coque', (2.6, 6.0, 0.9), (0, 0, 0.35), RED, JS, bevel=0.4)
box('js_bande', (2.66, 4.2, 0.25), (0, 0.4, 0.55), WHT, JS, bevel=0.1)
box('js_nez', (2.0, 1.6, 0.7), (0, -3.2, 0.45), WHT, JS, rot=(0.3, 0, 0), bevel=0.3)
box('js_mat', (0.3, 0.3, 3.6), (0, -2.2, 2.1), BLKm, JS, rot=(-0.35, 0, 0), bevel=0.1)
box('js_guidon', (2.6, 0.3, 0.3), (0, -2.85, 3.8), BLKm, JS, bevel=0.1)
G['root'].parent = JS; G['root'].location = (0, 0.8, 0.8); G['root'].rotation_euler = (PI / 2, 0, 0)
for i in (23, 32): pass

# ------------------------------------------------------------------ habitants sur la plage (tirés au hasard)
RND = random.Random(int(os.environ.get('GRAINE', '2026')))
FOLK = []
for j, (x, y, r_) in enumerate([(-6.5, -3.0, -0.5), (-9.5, -0.5, -0.9), (7.0, -4.0, 0.6), (11.0, -1.0, 1.0)]):
    FOLK.append(habitant(RND.randrange(6), 'H%d' % j, (x, y, 0), r_ + PI, seed=RND.randrange(10 ** 6)))

# ------------------------------------------------------------------ parasol, serviette
POLE = mat('mat_p', (0.85, 0.82, 0.75), 0.6)
box('par_mat', (0.12, 0.12, 5.0), (-13, -5, 2.5), POLE)
for k in range(8):
    cone('par_toile%d' % k, 2.6, 1.0, (-13, -5, 5.0), mat('toile%d' % (k % 2), (0.95, 0.2, 0.15) if k % 2 else (0.97, 0.95, 0.9), 0.7), rot=(0, 0, k * PI / 4), r2=0.05, segs=3)
box('serviette', (2.0, 4.0, 0.03), (-11.5, -8, 0.02), mat('serv', (0.15, 0.45, 0.75), 0.9), rot=(0, 0, 0.3), bevel=0.01)

# ------------------------------------------------------------------ mouettes
GULL = []
GW = mat('gull_b', (0.95, 0.95, 0.93), 0.7); GG = mat('gull_g', (0.55, 0.58, 0.62), 0.7); GO = mat('gull_o', (1.0, 0.6, 0.1), 0.5); GK = mat('gull_k', (0.03, 0.03, 0.03), 0.4)
for i in range(6):
    e = empty('mouette%d' % i)
    sphere('mb%d' % i, 0.35, (0, 0, 0), GW, e, scale=(0.75, 1.6, 0.75))
    sphere('mh%d' % i, 0.24, (0, -0.55, 0.15), GW, e)
    cone('mbec%d' % i, 0.07, 0.3, (0, -0.85, 0.12), GO, e, rot=(PI / 2, 0, 0), r2=0.0, segs=8)
    for s_ in (-1, 1): sphere('moeil%d_%d' % (i, s_), 0.04, (s_ * 0.15, -0.68, 0.22), GK, e)
    wings = []
    for s_ in (-1, 1):
        wj = empty('mwj%d_%d' % (i, s_), (s_ * 0.2, -0.05, 0.1), e)
        box('mw%d_%d' % (i, s_), (1.5, 0.55, 0.05), (s_ * 0.75, 0, 0), GG, wj, bevel=0.02)
        box('mwt%d_%d' % (i, s_), (0.45, 0.4, 0.06), (s_ * 1.4, 0.05, 0), GK, wj, bevel=0.02)
        wings.append((wj, s_))
    GULL.append((e, wings, RND.uniform(0, 2 * PI), RND.uniform(5, 9), RND.uniform(11.5, 15), RND.uniform(-6, 6), RND.uniform(18, 30)))

# ------------------------------------------------------------------ bateaux au loin
BOATS = []
for i, (x, y, c) in enumerate([(-30, 70, (0.7, 0.15, 0.1)), (9, 42, (0.12, 0.3, 0.6)), (38, 62, (0.95, 0.75, 0.15))]):
    e = empty('bateau%d' % i)
    box('bq%d' % i, (7, 2.6, 1.6), (0, 0, 0.3), mat('bq%d' % i, c, 0.5), e, bevel=0.5)
    box('bc%d' % i, (2.6, 2.0, 1.8), (0.8, 0, 1.9), WHT, e, bevel=0.2)
    box('bm%d' % i, (0.15, 0.15, 5), (-1.5, 0, 3.5), BLKm, e, bevel=0.03)
    puffs = [sphere('bf%d_%d' % (i, k), 0.5, (0, 0, -50), mat('fumee', (0.6, 0.6, 0.6), 1.0), e) for k in range(5)]
    BOATS.append((e, x, y, puffs, RND.uniform(0, 6)))

# ------------------------------------------------------------------ poissons sur le sable mouillé
FISH = []
for i in range(7):
    e = empty('poisson%d' % i)
    c = [(0.75, 0.78, 0.8), (1.0, 0.5, 0.1), (0.3, 0.55, 0.85)][i % 3]
    sphere('pc%d' % i, 0.5, (0, 0, 0), mat('pc%d' % (i % 3), c, 0.25, metal=0.3), e, scale=(1.4, 0.45, 0.8))
    cone('pq%d' % i, 0.45, 0.6, (0.85, 0, 0), mat('pc%d' % (i % 3), c, 0.25, metal=0.3), e, rot=(0, PI / 2, 0), r2=0.02, segs=6)
    sphere('po%d' % i, 0.09, (-0.45, -0.2, 0.15), GK, e)
    FISH.append((e, RND.uniform(-5, 5), RND.uniform(15, 30), RND.uniform(0, 6)))

# ------------------------------------------------------------------ gouttes, éclaboussures, souffle
DROPM = mat('goutte', (0.8, 0.92, 1.0), 0.05)
SPRAY = [sphere('emb%d' % k, 0.18, (0, 0, -50), DROPM, seg=8, ring=6) for k in range(70)]
DROP = sphere('goutte_soupe', 0.6, (0, 0, -50), DROPM, A[50], seg=12, ring=8)
RING = torus('rond_soupe', 1.0, 0.08, (0, 0.85, 0), mat('soupe_r', (1, 0.7, 0.3), 0.2), A[50], rot=(PI / 2, 0, 0))
BLOW = [sphere('souffle%d' % k, 0.05, (0, 0, -50), mat('souffle', (1, 1, 1), 0.5, (1, 1, 1), 1.5), seg=8, ring=6) for k in range(14)]
MOTES = [sphere('embrun%d' % k, 0.012, (0, 0, -50), mat('poussiere_m', (1, 0.97, 0.9), 0.5, (1, 0.95, 0.85), 0.6), seg=6, ring=4) for k in range(60)]
_MRND = [(random.Random(k).uniform(-12, 12), random.Random(k + 99).uniform(-10, 18), random.Random(k + 7).uniform(0.3, 7), random.Random(k + 3).uniform(0, 6.28)) for k in range(60)]

# ------------------------------------------------------------------ trajet du jet-ski (en temps du monde)
JPATH = [(9.0, (-70, 80)), (11.8, (-14, 26)), (12.4, (-6, 15)), (13.3, (10, 13)), (14.2, (14, 20)), (14.9, (4, 23)), (15.2, (1, 23))]
def jpos(u):
    if u <= JPATH[0][0]: return Vector((*JPATH[0][1], 0))
    for (t0, p0), (t1, p1) in zip(JPATH, JPATH[1:]):
        if u <= t1:
            k = (u - t0) / (t1 - t0); k = k * k * (3 - 2 * k) if t0 > 9 else k
            return Vector((mix(p0[0], p1[0], k), mix(p0[1], p1[1], k), 0))
    return Vector((*JPATH[-1][1], 0))

def parting(t): return ss(HIT, HIT + 0.55, t) * (1 - ss(24.5, 27.5, t))
def calm(t): return 1 - ss(7.0, 8.2, t) * (1 - ss(9.8, 10.5, t))

def sea_h(t):
    u = tw(t); A_ = calm(t) * (0.6 if t > HIT else 1.0)
    z = np.zeros_like(MX)
    for a, k, ang, sp in WAVES:
        z += a * A_ * np.sin(k * (MX * math.sin(ang) + MY * math.cos(ang)) - sp * u)
    # vague du jet-ski : sillage + une grosse vague qui court vers le rocher
    jp = jpos(u); dj = np.hypot(MX - jp.x, MY - jp.y)
    z += 0.5 * np.exp(-(dj / 2.5) ** 2) * (9.0 < u < 15.3)
    if 12.3 < u < 13.9:
        yw = mix(15, -0.5, (u - 12.3) / 1.6)
        z += 1.6 * np.exp(-((MY - yw) / 1.6) ** 2) * np.exp(-(MX / 9) ** 2)
    # la mer s'ouvre
    P = parting(t)
    if P > 0:
        wd = 4.5 + 0.03 * MY; ax = np.abs(MX)
        inside = 1 - ss_np(wd - 1.2, wd + 0.3, ax)
        front = ss_np(1.5, 6.0, MY)
        H = 8.0 * ss_np(1.5, 8.0, MY)
        prof = ss_np(wd - 0.6, wd + 0.5, ax) * np.exp(-np.maximum(0, ax - wd - 0.5) / 9.0)
        z = z * (1 - P * inside * front) + P * inside * front * (MBED - 0.6) + P * H * prof
    return np.maximum(z, MBED - 0.6)
def ss_np(a, b, x):
    u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)

# ------------------------------------------------------------------ chaque image
def upd(scene, *_):
    tv = (scene.frame_current - 1) / 30.0; t = g(tv); u = tw(t)
    # mer
    z = sea_h(t)
    co = np.c_[MX, MY, z].astype(np.float32); MER.data.vertices.foreach_set('co', co.ravel())
    depth = z - MBED; foam = np.clip(1 - depth / 0.07, 0, 1) * (0.55 + 0.45 * np.sin(MX * 1.3 + MY * 0.7 + u * 2) ** 2)
    P = parting(t)
    if P > 0:
        wd = 4.5 + 0.03 * MY; ax = np.abs(MX)
        foam = np.maximum(foam, P * np.exp(-((ax - wd - 0.6) / 0.45) ** 2) * ss_np(3, 8, MY) * (0.6 + 0.4 * np.sin(MY * 2.1 + t * 5)))
    FOAM.data.foreach_set('value', foam.astype(np.float32)); MER.data.update()
    # Abdi : respiration, tête, clignements, bol, souffle
    rot(A[2], 0.015 * math.sin(2 * PI * t / 3.6), 0, 0)
    look = 0.05 * math.sin(t * 0.7)
    hx = 0.0
    if 13.6 < t < 16.9: hx = 0.22 * ss(13.6, 13.9, t) * (1 - ss(15.6, 16.6, t))   # regarde la goutte puis relève la tête
    rot(A[4], hx + 0.02 * math.sin(t * 1.1), look, 0)
    lift = ss(15.4, 16.5, t) * (1 - ss(17.4, 18.2, t)) + ss(24.1, 24.4, t) * (1 - ss(25.2, 25.7, t))
    rot(A[18], -0.25 * lift, 0, 0); rot(A[20], -0.6 * lift, 0, 0)
    open_ = ss(14.6, 15.6, t) * (1 - ss(17.6, 18.6, t))
    bl = any(abs(t - b) < 0.07 for b in (2.1, 5.6, 9.3, 12.2, 19.6, 22.8, 26.1, 28.6))
    for ld in LIDS: ld.scale.z = (ld.get('sz0') or ld.scale.z)
    for ld in LIDS:
        if 'sz0' not in ld: ld['sz0'] = ld.scale.z
        ld.scale.z = ld['sz0'] * (2.4 if bl else (1.0 - 0.55 * open_))
    talk = (24.8 < tv < 25.55) or (27.4 < tv < 29.9)
    if 'sz0' not in MOUTH: MOUTH['sz0'] = MOUTH.scale.z
    MOUTH.scale.z = MOUTH['sz0'] * (1 + 3.5 * abs(math.sin(t * 22)) if talk else (1.8 if 16.6 < t < 17.05 else 1.0))
    # goutte dans la soupe
    if 13.3 < t < 13.95: DROP.location = (0, mix(14, 1.0, ((t - 13.3) / 0.65) ** 2), 0)
    else: DROP.location = (0, -60, 0)
    k = ss(13.95, 14.6, t) if t < 16 else 0
    RING.scale = (0.15 + 0.75 * k,) * 3; RING.hide_render = not (13.95 < t < 15.5)
    # souffle : petits traits blancs qui partent de la bouche
    hp = ABDI_ROOT + Vector((0, -1.0, 2.0))
    for i, b in enumerate(BLOW):
        s_ = t - 16.62 - i * 0.025
        if 0 < s_ < 0.6: b.location = hp + Vector((0.15 * math.sin(i * 2.1), -0.4 - 3.0 * s_, 0.1 * math.cos(i * 1.7))); b.scale = (0.05, 0.16, 0.05)
        else: b.location = (0, 0, -50)
    # jet-ski + géant
    jp = jpos(u); jn = jpos(u + 0.05); d = (jn - jp)
    yaw = math.atan2(-d.x, d.y) + PI if d.length > 1e-4 else JS.get('yaw', 0.0)
    JS['yaw'] = yaw
    fall = ss(HIT + 0.1, HIT + 0.65, t)
    jz = mix(0.1 + 0.25 * math.sin(u * 6), bed(np.array([jp.x]), np.array([jp.y]))[0] + 0.05, fall)
    JS.location = (jp.x, jp.y, jz); JS.rotation_euler = (0.08 * math.sin(u * 5) * (1 - fall), 0.12 * math.sin(u * 3.3) * (1 - fall) + 0.15 * fall, yaw if t < HIT else JS.get('yaw_h', yaw))
    if t < HIT: JS['yaw_h'] = yaw
    if t >= HIT: JS.rotation_euler[2] = mix(JS['yaw_h'], 0.0, ss(HIT, HIT + 0.6, t))
    if 'hid0' not in JS: JS['hid0'] = [o.name for o in JS.children_recursive if o.type == 'MESH' and o.hide_render]
    for o in JS.children_recursive:
        if o.type == 'MESH' and o.name not in JS['hid0']: o.hide_render = t > 26.5
    if 'sz0' not in GMOUTH: GMOUTH['sz0'] = GMOUTH.scale.z
    GMOUTH.scale.z = GMOUTH['sz0'] * (1 + 2.5 * abs(math.sin(t * 18)) if 21.8 < tv < 22.7 else (2.2 if HIT < t < 20 else 1.0))
    # embruns derrière le jet-ski
    for i, s in enumerate(SPRAY):
        tb = u - (i % 35) * 0.04
        if 9.2 < tb < 15.2 and t < HIT:
            p0 = jpos(tb); age = u - tb; ang = i * 2.39
            s.location = (p0.x + 1.6 * math.cos(ang) * age * 3, p0.y + 1.6 * math.sin(ang) * age * 3, 0.3 + 6 * age - 16 * age * age)
            if s.location.z < 0: s.location = (0, 0, -50)
        elif HIT < t < HIT + 1.6:   # gerbes en haut des murs d'eau
            age = t - HIT; side = 1 if i % 2 else -1; y0 = 6 + (i * 1.7) % 50
            s.location = (side * (4.5 + 0.03 * y0 + 0.6 + 3 * age), y0, min(8.0, 0.6 * y0) + 9 * age - 12 * age * age)
        else: s.location = (0, 0, -50)
    # mouettes : volent, puis s'arrêtent net en l'air (4,4 s) jusqu'au grand moment
    frz = 4.55 < t < HIT
    for e, wings, ph, rr, hz, cx, cy in GULL:
        uu = min(u, 4.55) if frz else u
        a = ph + uu * 0.35
        e.location = (cx + rr * math.cos(a), cy + rr * math.sin(a), hz + 0.4 * math.sin(uu * 2 + ph))
        if t > HIT: e.location = (e.location[0] + (t - HIT) * 6 * math.cos(ph), e.location[1] + (t - HIT) * 8, e.location[2] + (t - HIT) * 3)
        e.rotation_euler = (0, 0, a + PI)
        fl = 0.0 if frz else 0.55 * math.sin(uu * 9 + ph)
        for wj, s_ in wings: wj.rotation_euler = (0, s_ * fl, 0)
    # bateaux : avancent, puis moteur coupé (5,9 s) ; fumée qui s'arrête
    for e, x, y, puffs, ph in BOATS:
        uu = min(u, 6.4)
        e.location = (x + 1.2 * uu, y, 0.15 * math.sin(u * 1.3 + ph))
        e.rotation_euler = (0.03 * math.sin(u * 1.1 + ph), 0.02 * math.sin(u * 0.9), 0)
        for k, p in enumerate(puffs):
            age = (u * 0.8 + k * 0.2) % 1.0
            p.location = (-3.2 - age * 2, 0, 1.5 + age * 3) if u < 6.4 else (0, 0, -50); p.scale = (0.5 + age,) * 3
    # poissons sur le sable du couloir
    for e, x, y, ph in FISH:
        if parting(t) > 0.5 and t > HIT + 0.3:
            b0 = bed(np.array([x]), np.array([y]))[0]
            hop = abs(math.sin(t * 7 + ph)) * 0.5
            e.location = (x, y, b0 + 0.35 + hop); e.rotation_euler = (0.6 * math.sin(t * 9 + ph), 0, ph)
        else: e.location = (0, 0, -50)
    # habitants : regardent le géant, sursautent au grand moment
    for j, H in enumerate(FOLK):
        tgt = jp if 10.0 < t < 24 else ABDI_ROOT
        rot(H[4], 0.05 * math.sin(t * 0.9 + j), 0.25 * math.sin(t * 0.5 + j) * (t < 10), 0)
        sh = ss(HIT, HIT + 0.3, t) * (1 - ss(19, 21, t))
        rot(H[2], -0.12 * sh, 0, 0)
    # embruns qui flottent (toujours, plus lents au ralenti)
    for (x, y, zb, ph), m in zip(_MRND, MOTES):
        m.location = (x + 0.3 * math.sin(u * 0.4 + ph), y + 0.15 * u, zb + 0.3 * math.sin(u * 0.6 + ph))
bpy.app.handlers.frame_change_pre.append(upd)

# ------------------------------------------------------------------ plans
sc.frame_set(1); bpy.context.view_layer.update()
HEAD = A[5].matrix_world @ (sum((Vector(c) for c in A[5].bound_box), Vector()) / 8)
BOWL = A[51].matrix_world @ (sum((Vector(c) for c in A[51].bound_box), Vector()) / 8)
print('HEAD', HEAD, 'BOWL', BOWL)
shot('s1_regle', 0.0, 4.2, 35, ((0.7, -7.2, 2.3), (0, 1, 2.3)), ((0.55, -6.2, 2.35), (0, 1, 2.35)))
shot('s2_mouettes', 4.2, 6.0, 26, ((2.5, -5, 1.4), (-1, 18, 10)), ((2.2, -4.3, 1.5), (-1.5, 18, 10.5)))
shot('s3_bateaux', 6.0, 7.8, 75, ((2.5, -8, 3.0), (11, 42, 2.2)), ((2.4, -7.5, 3.0), (12, 42, 2.3)))
shot('s4_miroir', 7.8, 10.4, 24, ((-10, -15, 1.3), (0, 18, 2.5)), ((-8.8, -13.4, 1.5), (0, 18, 2.6)))
shot('s5_geant', 10.4, 12.6, 32, ((-3, 17, 1.4), (-52, 62, 5)), ((-3.4, 16.4, 1.4), (-16, 28, 6)))
shot('s6_vroum', 12.6, 13.9, 26, ((-2.6, -3.2, 3.2), (0.5, 14, 2.5)), ((-2.2, -2.6, 3.3), (0.5, 14, 2.6)), crash=0.7)
shot('s7_goutte', 13.9, 14.6, 55, ((BOWL.x + 0.4, BOWL.y - 2.6, BOWL.z + 1.3), BOWL), ((BOWL.x + 0.35, BOWL.y - 2.3, BOWL.z + 1.2), BOWL))
shot('s8_ralenti', 14.6, 17.5, 40, ((0.4, -4.3, HEAD.z + 0.2), HEAD), ((0.3, -3.5, HEAD.z + 0.15), HEAD))
shot('s9_mer', 17.5, 19.6, 22, ((0, -7.5, 1.0), (0, 18, 4.5)), ((0, -10.5, 1.2), (0, 18, 4.8)), shake=0.25)
shot('s10_couloir', 19.6, 21.5, 22, ((3.2, 8.0, 0.4), (1, 23, 3.5)), ((2.8, 9.0, 0.4), (1, 23, 3.7)))
shot('s11_bonap', 21.5, 24.2, 30, ((2.4, 4.5, 4.2), (1, 23, 8.6)), ((2.3, 5.5, 4.3), (1, 23, 8.7)))
shot('s12_merci', 24.2, 27.2, 38, ((-1.4, -6.4, 2.2), (0, 1, 2.6)), ((-1.2, -5.7, 2.25), (0, 1, 2.6)))
shot('s13_question', 27.2, 30.0, 38, ((0.35, -4.4, HEAD.z), HEAD), ((0.3, -3.7, HEAD.z), HEAD))
shot('s14_boucle', 30.0, 31.0, 35, ((0.85, -8.2, 2.25), (0, 1, 2.25)), ((0.7, -7.2, 2.3), (0, 1, 2.3)))

render(D, LASTF)

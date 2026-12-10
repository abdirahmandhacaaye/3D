"""Personnages « dessin animé 3D » (style film d'animation, plus de blocs) pour les Shorts @abdicity.3d.
Même interface que l'ancienne bibliothèque : c['root'], c['torso'], c['head'], c['armL'], c['armR'], c['legL'], c['legR'].
Visage : grands yeux brillants, sourcils animés, bouches interchangeables (expressions), paupières (clignements)."""
import bpy, math, random
from mathutils import Vector

FPS = 30
def F(t): return int(round(t * FPS)) + 1
_IP = ['BEZIER']
def interp(t): _IP[0] = t

def _fcurves(idb):
    ad = idb.animation_data
    if not ad or not ad.action: return []
    act = ad.action
    if hasattr(act, 'fcurves'): return list(act.fcurves)
    out = []
    for layer in getattr(act, 'layers', []):
        for strip in layer.strips:
            for cb in strip.channelbags: out += list(cb.fcurves)
    return out

def key(o, f, loc=None, rot=None, scale=None):
    paths = []
    if f > 1:  # 1re clé après l'image 1 : on garde d'abord la valeur de repos (sinon elle s'applique dès le début)
        have = {fc.data_path for fc in _fcurves(o)}
        for pth, v in (('location', loc), ('rotation_euler', rot), ('scale', scale)):
            if v is not None and pth not in have:
                o.keyframe_insert(pth, frame=1)
                for fc in _fcurves(o):
                    if fc.data_path == pth:
                        for kp in fc.keyframe_points: kp.interpolation = 'CONSTANT'
    if loc is not None: o.location = loc; o.keyframe_insert('location', frame=f); paths.append('location')
    if rot is not None: o.rotation_euler = rot; o.keyframe_insert('rotation_euler', frame=f); paths.append('rotation_euler')
    if scale is not None: o.scale = scale; o.keyframe_insert('scale', frame=f); paths.append('scale')
    for fc in _fcurves(o):
        if fc.data_path in paths:
            for kp in fc.keyframe_points:
                if abs(kp.co[0] - f) < 0.01: kp.interpolation = _IP[0]

_MATS = {}
def mat(name, color, rough=0.55, emit=None, strength=0.0, metal=0.0, sss=0.0):
    k = (name, tuple(color), rough, strength)
    if k in _MATS: return _MATS[k]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (0.4, 0.15, 0.08)
        b.inputs['Subsurface Scale'].default_value = 0.05
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = strength
    _MATS[k] = m; return m

import bmesh
from mathutils import Matrix
_MESH = {}
def _mesh(k, build, smooth=True):
    if k in _MESH: return _MESH[k]
    bm = bmesh.new(); build(bm)
    me = bpy.data.meshes.new('m_' + str(len(_MESH))); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    me.materials.append(None); _MESH[k] = me; return me

def _obj(name, me, m, parent, loc, rot, scale):
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m
    if parent: o.parent = parent
    o.location = loc; o.rotation_euler = rot; o.scale = scale
    return o

def empty(name, loc=(0, 0, 0), parent=None, rot=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e)
    e.parent = parent; e.location = loc; e.rotation_euler = rot; e.empty_display_size = 0.2
    return e

def sphere(name, r, loc, m, parent=None, scale=(1, 1, 1), rot=(0, 0, 0), seg=32, ring=16):
    me = _mesh(('sph', seg, ring), lambda bm: bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=ring, radius=1.0))
    return _obj(name, me, m, parent, loc, rot, (r * scale[0], r * scale[1], r * scale[2]))

def capsule(name, r, L, loc, m, parent=None, rot=(0, 0, 0), r2=None):
    """Capsule verticale de longueur L (du haut z=0 vers le bas z=-L), rayon r (r2 en bas)."""
    r2 = r if r2 is None else r2
    def build(bm):
        bmesh.ops.create_cone(bm, cap_ends=False, segments=24, radius1=r2, radius2=r, depth=L, matrix=Matrix.Translation((0, 0, -L / 2)))
        bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=r)
        bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=r2, matrix=Matrix.Translation((0, 0, -L)))
    me = _mesh(('cap', round(r, 4), round(L, 4), round(r2, 4)), build)
    return _obj(name, me, m, parent, loc, rot, (1, 1, 1))

def box(name, size, loc, m, parent=None, rot=(0, 0, 0), bevel=0.08):
    def build(bm):
        bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Diagonal((size[0], size[1], size[2], 1)))
        if bevel:
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, min(size) * 0.45), segments=3, affect='EDGES', profile=0.5)
    me = _mesh(('box', tuple(round(x, 4) for x in size), bevel), build, smooth=False)
    return _obj(name, me, m, parent, loc, rot, (1, 1, 1))

def cone(name, r, h, loc, m, parent=None, rot=(0, 0, 0), r2=None, segs=32):
    r2 = r if r2 is None else r2
    me = _mesh(('cone', round(r, 4), round(h, 4), round(r2, 4), segs), lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=segs, radius1=r, radius2=r2, depth=h))
    return _obj(name, me, m, parent, loc, rot, (1, 1, 1))

def torus(name, R, r, loc, m, parent=None, rot=(0, 0, 0), arc=None, scale=(1, 1, 1)):
    def build(bm):
        MS, ns = 40, 12; rings = []
        for i in range(MS + 1 if arc else MS):
            a = (-arc / 2 + arc * i / MS) if arc else 2 * math.pi * i / MS
            # arc centré vers -Y (sourire après rotation)
            cx, cy = R * math.sin(a), -R * math.cos(a)
            ring = []
            for j in range(ns):
                b = 2 * math.pi * j / ns
                d = R + r * math.cos(b)
                ring.append(bm.verts.new((d * math.sin(a), -d * math.cos(a), r * math.sin(b))))
            rings.append(ring)
        n = len(rings)
        for i in range(n if not arc else n - 1):
            r1, r2_ = rings[i], rings[(i + 1) % n]
            for j in range(ns): bm.faces.new((r1[j], r1[(j + 1) % ns], r2_[(j + 1) % ns], r2_[j]))
    me = _mesh(('tor', round(R, 4), round(r, 4), arc), build)
    return _obj(name, me, m, parent, loc, rot, scale)

def text(name, body, loc, m, size=1.0, parent=None, rot=(math.pi / 2, 0, 0)):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = body; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    cu.extrude = 0.02
    import os
    for fp in ('/root/.fonts/lilita-one-latin-400.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'):
        if os.path.exists(fp): cu.font = bpy.data.fonts.load(fp, check_existing=True); break
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o)
    o.data.materials.append(m); o.parent = parent; o.location = loc; o.rotation_euler = rot
    return o

# ------------------------------------------------------------------ le personnage
BLACK = None
def _base_mats():
    global BLACK, WHITE, SHINE
    if BLACK is None:
        BLACK = mat('toon_black', (0.01, 0.01, 0.012), 0.3)
        WHITE = mat('toon_eyewhite', (0.97, 0.97, 0.97), 0.25)
        SHINE = mat('toon_shine', (1, 1, 1), 0.2, (1, 1, 1), 6.0)

EXPRS = {   # sourcils (hauteur, angle intérieur), bouche, taille des yeux
    'smile':      dict(bz=0.0,  ba=0.0,   mouth='smile',  eye=1.0),
    'happy':      dict(bz=0.06, ba=-0.15, mouth='grin',   eye=0.9),
    'laugh':      dict(bz=0.08, ba=-0.2,  mouth='open',   eye=0.35),
    'sad':        dict(bz=0.0,  ba=-0.45, mouth='frown',  eye=1.0),
    'worried':    dict(bz=0.05, ba=-0.4,  mouth='o',      eye=1.05),
    'scared':     dict(bz=0.12, ba=-0.3,  mouth='open',   eye=1.2),
    'surprised':  dict(bz=0.14, ba=0.0,   mouth='o',      eye=1.2),
    'angry':      dict(bz=-0.05, ba=0.45, mouth='frown',  eye=0.9),
    'determined': dict(bz=-0.03, ba=0.3,  mouth='flat',   eye=0.95),
    'smug':       dict(bz=0.0,  ba=0.15,  mouth='smirk',  eye=0.75),
    'neutral':    dict(bz=0.0,  ba=0.0,   mouth='flat',   eye=1.0),
}

def character(name, skin, shirt, pants, hair=(0.08, 0.05, 0.03), hairstyle='short', eyes=(0.35, 0.2, 0.08),
              shoes=(0.95, 0.95, 0.95), loc=(0, 0, 0), rotz=0.0, scale=1.0, girl=False, extras=()):
    """Personnage dessin animé, ~4.2 unités de haut à l'échelle 1, face vers -Y. Grosse tête (style film d'animation)."""
    _base_mats()
    SK = mat(name + '_skin', skin, 0.5, sss=0.15); SH = mat(name + '_shirt', shirt, 0.65)
    PA = mat(name + '_pants', pants, 0.7); HA = mat(name + '_hair', hair, 0.45); SO = mat(name + '_shoe', shoes, 0.45)
    IR = mat(name + '_iris', eyes, 0.25)
    c = {'name': name}
    root = empty(name, loc, rot=(0, 0, rotz)); root.scale = (scale,) * 3; c['root'] = root
    hips = empty(name + '_hips', (0, 0, 1.25), root); c['hips'] = hips
    # jambes
    for s_, n in ((-1, 'legL'), (1, 'legR')):
        lg = empty(name + '_' + n, (s_ * 0.3, 0, 0), hips); c[n] = lg
        capsule(name + '_' + n + 'm', 0.24, 0.9, (0, 0, -0.05), PA, lg, r2=0.2)
        sphere(name + '_' + n + 's', 0.3, (0, -0.12, -1.08), SO, lg, scale=(0.95, 1.45, 0.62))
        box(name + '_' + n + 'sole', (0.52, 0.85, 0.1), (0, -0.14, -1.24), mat('toon_sole', (0.96, 0.96, 0.96), 0.6), lg, bevel=0.04)
    # torse (pivot aux hanches)
    to = empty(name + '_torso', (0, 0, 0), hips); c['torso'] = to
    sphere(name + '_body', 0.72, (0, 0, 0.62), SH, to, scale=(0.95, 0.75, 1.05))
    sphere(name + '_belt', 0.62, (0, 0, 0.12), PA, to, scale=(1.05, 0.85, 0.45))
    # bras
    for s_, n in ((-1, 'armL'), (1, 'armR')):
        ar = empty(name + '_' + n, (s_ * 0.6, 0, 1.08), to, rot=(0, 0, 0)); c[n] = ar
        sphere(name + '_' + n + 'sh', 0.21, (0, 0, -0.02), SH, ar)
        capsule(name + '_' + n + 'm', 0.2, 0.6, (s_ * 0.06, 0, -0.08), SH, ar, rot=(0, s_ * 0.12, 0), r2=0.17)
        capsule(name + '_' + n + 'f', 0.15, 0.35, (s_ * 0.14, 0, -0.72), SK, ar, rot=(0, s_ * 0.12, 0))
        hand = empty(name + '_' + n + '_hand', (s_ * 0.2, 0, -1.2), ar); c[n + '_hand'] = hand
        sphere(name + '_' + n + 'h', 0.19, (0, 0, 0), SK, hand, scale=(0.85, 1.0, 1.05))
        sphere(name + '_' + n + 'th', 0.08, (-s_ * 0.12, -0.1, 0.05), SK, hand)
    # cou + tête
    hd = empty(name + '_head', (0, 0, 1.38), to); c['head'] = hd
    capsule(name + '_neck', 0.17, 0.25, (0, 0, 0.18), SK, hd)
    H = empty(name + '_hd', (0, 0, 0.82), hd); c['hd'] = H
    sphere(name + '_skull', 0.78, (0, 0, 0), SK, H, scale=(1.0, 0.95, 1.0), seg=40, ring=24)
    sphere(name + '_cheekL', 0.24, (-0.4, -0.55, -0.25), SK, H, scale=(1, 0.5, 0.75))
    sphere(name + '_cheekR', 0.24, (0.4, -0.55, -0.25), SK, H, scale=(1, 0.5, 0.75))
    sphere(name + '_nose', 0.11, (0, -0.79, -0.08), SK, H, scale=(1.0, 0.9, 0.85))
    for s_ in (-1, 1): sphere(name + '_ear', 0.17, (s_ * 0.76, 0.02, -0.02), SK, H, scale=(0.45, 0.8, 1.0))
    # yeux
    c['eyes'] = []; c['lids'] = []
    for s_ in (-1, 1):
        ey = empty(name + '_eye%d' % s_, (s_ * 0.3, -0.6, 0.08), H, rot=(0, 0, s_ * 0.18)); ey.scale = (1.35, 1.35, 1.35); c['eyes'].append(ey)
        sphere(name + '_ew', 0.2, (0, 0, 0), WHITE, ey, scale=(0.9, 0.7, 1.15))
        sphere(name + '_ei', 0.12, (0, -0.1, -0.01), IR, ey, scale=(0.95, 0.55, 1.05))
        sphere(name + '_ep', 0.07, (0, -0.15, -0.01), BLACK, ey, scale=(1, 0.5, 1.1))
        sphere(name + '_es', 0.033, (s_ * -0.03 + 0.03, -0.19, 0.05), SHINE, ey, seg=12, ring=8)
        lid = empty(name + '_lid%d' % s_, (0, 0, 0), ey); c['lids'].append(lid)
        sphere(name + '_lidm', 0.215, (0, 0, 0), SK, lid, scale=(0.95, 0.75, 1.2))
        lid.scale = (1, 1, 0.0)   # paupière ouverte : écrasée vers le haut (voir blink)
        lid.location = (0, 0, 0.22)
    # sourcils
    c['brows'] = []
    for s_ in (-1, 1):
        b = empty(name + '_brow%d' % s_, (s_ * 0.28, -0.7, 0.4), H); c['brows'].append(b)
        capsule(name + '_browm', 0.045, 0.24, (s_ * 0.12, 0, 0), HA if hairstyle != 'bald' else BLACK, b, rot=(0, math.pi / 2 * s_, 0))
    # bouches
    MO = mat('toon_mouth', (0.35, 0.05, 0.08), 0.5); TE = mat('toon_teeth', (0.98, 0.98, 0.95), 0.3); TG = mat('toon_tongue', (0.9, 0.35, 0.4), 0.5)
    mp = empty(name + '_mouth', (0, -0.74, -0.34), H, rot=(-0.3, 0, 0)); mp.scale = (1.35, 1.35, 1.35); c['mouth'] = mp
    M = {}
    M['smile'] = torus(name + '_m_smile', 0.17, 0.035, (0, 0, 0.05), BLACK, mp, rot=(math.pi / 2, 0, 0), arc=2.2)
    M['frown'] = torus(name + '_m_frown', 0.15, 0.035, (0, 0, -0.08), BLACK, mp, rot=(-math.pi / 2, 0, 0), arc=2.0)
    M['flat'] = capsule(name + '_m_flat', 0.032, 0.22, (-0.11, 0, 0), BLACK, mp, rot=(0, math.pi / 2, 0))
    M['smirk'] = torus(name + '_m_smirk', 0.15, 0.033, (0.04, 0, 0.04), BLACK, mp, rot=(math.pi / 2, 0.3, 0), arc=1.6)
    g = empty(name + '_m_grin', (0, 0, 0), mp); M['grin'] = g
    sphere(name + '_m_grinb', 0.18, (0, 0, 0), MO, g, scale=(1.15, 0.35, 0.55))
    box(name + '_m_grint', (0.3, 0.06, 0.06), (0, -0.05, 0.05), TE, g, bevel=0.02)
    o_ = empty(name + '_m_open', (0, 0, 0), mp); M['open'] = o_
    sphere(name + '_m_openb', 0.17, (0, 0, -0.02), MO, o_, scale=(1.05, 0.35, 0.95))
    box(name + '_m_opent', (0.26, 0.06, 0.06), (0, -0.04, 0.1), TE, o_, bevel=0.02)
    sphere(name + '_m_openg', 0.09, (0, -0.03, -0.1), TG, o_, scale=(1.2, 0.5, 0.6))
    oo = empty(name + '_m_o', (0, 0, 0), mp); M['o'] = oo
    sphere(name + '_m_ob', 0.09, (0, 0, 0), MO, oo, scale=(0.9, 0.35, 1.2))
    c['mouths'] = M
    for k_, o in M.items(): o.scale = (1, 1, 1) if k_ == 'smile' else (0, 0, 0)
    c['expr'] = 'smile'; c['talking'] = False
    # cheveux
    hair_(c, H, HA, hairstyle)
    for fn in extras: fn(c)
    return c

def hair_(c, H, HA, style):
    n = c['name']
    if style == 'bald': return
    if style in ('short', 'spiky', 'curly', 'afro', 'ponytail', 'pigtails', 'bob', 'long', 'mohawk', 'swoop', 'bun', 'cap'):
        def build(bm):
            bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=20, radius=0.82, matrix=Matrix.Diagonal((1.02, 1.0, 0.92, 1)))
            kill = [v for v in bm.verts if (v.co.y < -0.2 * 0.82 and v.co.z < 0.3 * 0.75) or (v.co.z < -0.3 * 0.75 and v.co.y < 0.3 * 0.82) or v.co.z < -0.62 * 0.75]
            bmesh.ops.delete(bm, geom=kill, context='VERTS')
        cap = _obj(n + '_hcap', _mesh(('hcap',), build), HA, H, (0, 0.05, 0.12), (0, 0, 0), (1, 1, 1))
        md = cap.modifiers.new('solid', 'SOLIDIFY'); md.thickness = 0.06
    rnd = random.Random(hash(n) % 1000)
    if style == 'spiky':
        for k in range(9):
            a = -1.0 + 2.0 * k / 8
            sp = sphere(n + '_hsp', 0.22, (0.55 * math.sin(a), -0.15 + 0.5 * abs(math.sin(a * 0.5)), 0.72 - 0.15 * abs(a)), HA, H, scale=(0.7, 0.7, 1.5), rot=(-0.5, a * 0.5, 0))
    elif style == 'curly' or style == 'afro':
        R = 0.95 if style == 'afro' else 0.82
        for k in range(46 if style == 'afro' else 30):
            th = rnd.uniform(0, 2 * math.pi); ph = rnd.uniform(0.0, 1.25)
            p = Vector((math.cos(th) * math.sin(ph), math.sin(th) * math.sin(ph), math.cos(ph))) * R
            if p.y < -0.45 and p.z < 0.55: continue
            sphere(n + '_hcu', rnd.uniform(0.2, 0.28) * (1.2 if style == 'afro' else 1.0), (p.x, p.y + 0.05, p.z + 0.05), HA, H, seg=16, ring=8)
    elif style == 'mohawk':
        for k in range(7): sphere(n + '_hmo', 0.2, (0, -0.55 + 0.2 * k, 0.78 - 0.04 * abs(k - 3)), HA, H, scale=(0.6, 1.0, 1.4), seg=16, ring=8)
    elif style == 'swoop':
        sphere(n + '_hsw', 0.5, (-0.15, -0.45, 0.6), HA, H, scale=(1.3, 0.8, 0.55), rot=(0.3, 0.2, 0.3))
    elif style == 'ponytail':
        capsule(n + '_hpt', 0.2, 0.9, (0, 0.75, 0.35), HA, H, rot=(-0.5, 0, 0), r2=0.12)
        sphere(n + '_hptb', 0.1, (0, 0.78, 0.42), mat('toon_band', (0.95, 0.2, 0.4), 0.5), H)
    elif style == 'pigtails':
        for s_ in (-1, 1):
            capsule(n + '_hpg', 0.2, 0.75, (s_ * 0.85, 0.2, 0.45), HA, H, rot=(0, s_ * 0.9, 0), r2=0.14)
            sphere(n + '_hpgb', 0.11, (s_ * 0.86, 0.2, 0.46), mat('toon_band2', (1, 0.8, 0.2), 0.5), H)
    elif style == 'bob' or style == 'long':
        L = 0.75 if style == 'bob' else 1.35
        for s_ in (-1, 1): capsule(n + '_hlg', 0.3, L, (s_ * 0.62, 0.1, 0.25), HA, H, r2=0.26)
        capsule(n + '_hlb', 0.45, L, (0, 0.38, 0.25), HA, H, r2=0.4)
        sphere(n + '_hfr', 0.45, (0, -0.5, 0.55), HA, H, scale=(1.4, 0.55, 0.45))
    elif style == 'bun':
        sphere(n + '_hbun', 0.32, (0, 0.35, 0.82), HA, H)
    elif style == 'cap':
        CM = mat(n + '_capm', (0.9, 0.15, 0.15), 0.5)
        sphere(n + '_capd', 0.84, (0, 0.05, 0.18), CM, H, scale=(1.03, 1.03, 0.8))
        sphere(n + '_capv', 0.45, (0, -0.82, 0.32), CM, H, scale=(1.1, 0.9, 0.12))

# ------------------------------------------------------------------ animation du visage
def _vis(o, f, on):
    interp('CONSTANT'); key(o, f, scale=(1, 1, 1) if on else (0, 0, 0)); interp('BEZIER')

def set_expr(c, f, e, d=4):
    E = EXPRS[e]; c['expr'] = e
    for i, b in enumerate(c['brows']):
        s_ = -1 if i == 0 else 1
        interp('BEZIER'); key(b, f, loc=(s_ * 0.28, -0.7, 0.4 + E['bz']), rot=(0, -s_ * E['ba'] * -1, 0))
    for o in c['mouths'].values(): _vis(o, f, False)
    _vis(c['mouths'][E['mouth']], f, True)
    for ey in c['eyes']:
        interp('BEZIER'); key(ey, f, scale=(1, 1, E['eye']))

def talk(c, t0, t1, syll=0.12):
    """Bouche qui s'ouvre/se ferme (alternance avec la bouche de l'expression)."""
    e = c['expr']; base = c['mouths'][EXPRS[e]['mouth']]; op = c['mouths']['open']
    t = t0; i = 0
    while t < t1:
        f = F(t)
        for o in c['mouths'].values(): _vis(o, f, False)
        _vis(op if i % 2 == 0 else base, f, True)
        if i % 2 == 0:
            interp('CONSTANT'); key(op, f, scale=(1, 1, random.choice((0.5, 0.75, 1.0)))); interp('BEZIER')
        t += syll; i += 1
    for o in c['mouths'].values(): _vis(o, F(t1), False)
    _vis(base, F(t1), True)

def blink(c, t0, t1, every=(2.0, 4.0), seed=0):
    rnd = random.Random(seed + hash(c['name']) % 100)
    t = t0 + rnd.uniform(0.3, 1.5)
    for lid in c['lids']:
        interp('CONSTANT'); key(lid, 1, scale=(1, 1, 0.0), loc=(0, 0, 0.22)); interp('BEZIER')
    while t < t1:
        f = F(t)
        for lid in c['lids']:
            interp('BEZIER')
            key(lid, f, scale=(1, 1, 0.0), loc=(0, 0, 0.22)); key(lid, f + 2, scale=(1, 1, 1.0), loc=(0, 0, 0.0)); key(lid, f + 5, scale=(1, 1, 0.0), loc=(0, 0, 0.22))
        t += rnd.uniform(*every)

def limbs(c, f, **kw):
    for k, v in kw.items():
        if v is not None: key(c[k], f, rot=v)

def marche(c, t0, t1, p0, p1, amp=0.6, period=0.5):
    """Marche : déplacement + jambes/bras qui alternent + petit rebond."""
    r = c['root']; f0, f1 = F(t0), F(t1)
    rz = math.atan2(p1[0] - p0[0], -(p1[1] - p0[1]))
    interp('LINEAR')
    for f in range(f0, f1 + 1, 2):
        u = (f - f0) / max(1, f1 - f0); w = 2 * math.pi * (f - f0) / (period * FPS)
        p = Vector(p0).lerp(Vector(p1), u)
        key(r, f, loc=(p.x, p.y, p.z), rot=(0, 0, rz))
        key(c['hips'], f, loc=(0, 0, 1.25 + 0.05 * abs(math.sin(w))))
        key(c['legL'], f, rot=(amp * math.sin(w), 0, 0)); key(c['legR'], f, rot=(-amp * math.sin(w), 0, 0))
        key(c['armL'], f, rot=(-amp * 0.8 * math.sin(w), 0, 0.08)); key(c['armR'], f, rot=(amp * 0.8 * math.sin(w), 0, -0.08))
    interp('BEZIER')
    for n in ('legL', 'legR', 'armL', 'armR'): key(c[n], f1 + 3, rot=(0, 0, 0))
    key(c['hips'], f1 + 3, loc=(0, 0, 1.25))

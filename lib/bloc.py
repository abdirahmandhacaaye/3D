# Personnages « en blocs » (avatars cubiques originaux), compatibles avec toon.py :
# mêmes clés (root, hips, legL/R, torso, armL/R, head, hd, eyes, lids, brows, mouths),
# donc marche(), set_expr(), blink(), talk(), limbs() marchent tels quels.
import bpy, math, random
import toon
from toon import mat, box, sphere, capsule, torus, empty, cone, _base_mats

def bloc(name, skin, shirt, pants, hair=(0.55, 0.28, 0.1), hairstyle='swoop', shoes=(0.95, 0.95, 0.95),
         loc=(0, 0, 0), rotz=0.0, scale=1.0, jacket=None, logo=None, extras=(), capcol=(0.9, 0.15, 0.15)):
    """Avatar en blocs, ~4.1 unités de haut, face vers -Y. jacket = couleur d'une veste ouverte par-dessus le t-shirt."""
    _base_mats(); BLACK, SHINE = toon.BLACK, toon.SHINE
    SK = mat(name + '_skin', skin, 0.6); SH = mat(name + '_shirt', shirt, 0.75)
    PA = mat(name + '_pants', pants, 0.8); HA = mat(name + '_hair', hair, 0.6); SO = mat(name + '_shoe', shoes, 0.6)
    JK = mat(name + '_jk', jacket, 0.75) if jacket else SH
    c = {'name': name, 'capcol': capcol}
    root = empty(name, loc, rot=(0, 0, rotz)); root.scale = (scale,) * 3; c['root'] = root
    hips = empty(name + '_hips', (0, 0, 1.25), root); c['hips'] = hips
    # jambes : blocs droits + chaussure
    for s_, n in ((-1, 'legL'), (1, 'legR')):
        lg = empty(name + '_' + n, (s_ * 0.29, 0, 0), hips); c[n] = lg
        box(name + '_' + n + 'm', (0.56, 0.56, 1.05), (0, 0, -0.5), PA, lg, bevel=0.06)
        box(name + '_' + n + 's', (0.58, 0.64, 0.24), (0, -0.03, -1.13), SO, lg, bevel=0.07)
    # torse
    to = empty(name + '_torso', (0, 0, 0), hips); c['torso'] = to
    box(name + '_body', (1.14, 0.58, 1.22), (0, 0, 0.63), SH, to, bevel=0.07)
    if jacket:
        for s_ in (-1, 1):
            box(name + '_jk%d' % s_, (0.38, 0.62, 1.24), (s_ * 0.39, 0, 0.63), JK, to, bevel=0.06)
        box(name + '_jkb', (1.16, 0.3, 1.24), (0, 0.17, 0.63), JK, to, bevel=0.06)
    if logo:
        sphere(name + '_logo', 0.2, (0, -0.3, 0.75), mat(name + '_lg', logo, 0.6), to, scale=(1.3, 0.12, 1.0), seg=24, ring=12)
    # bras : blocs, mains = bout du bloc couleur peau
    for s_, n in ((-1, 'armL'), (1, 'armR')):
        ar = empty(name + '_' + n, (s_ * 0.86, 0, 1.12), to); c[n] = ar
        box(name + '_' + n + 'm', (0.54, 0.56, 0.78), (0, 0, -0.33), JK if jacket else SH, ar, bevel=0.06)
        box(name + '_' + n + 'f', (0.52, 0.54, 0.46), (0, 0, -0.95), SK, ar, bevel=0.08)
        hand = empty(name + '_' + n + '_hand', (0, 0, -1.08), ar); c[n + '_hand'] = hand
    # tête : bloc arrondi (cylindre aplati facon « tête d'avatar »)
    hd0 = empty(name + '_head', (0, 0, 1.24), to); c['head'] = hd0
    box(name + '_neck', (0.34, 0.34, 0.18), (0, 0, 0.06), SK, hd0, bevel=0.04)
    H = empty(name + '_hd', (0, 0, 0.54), hd0); c['hd'] = H; H.scale = (1.12, 1.12, 1.12)
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.42, depth=0.72, location=(0, 0, 0))
    hk = bpy.context.object; hk.name = name + '_skull'; hk.data.materials.append(SK); hk.parent = H
    hk.scale = (1.0, 0.95, 1.0)
    bv = hk.modifiers.new('bv', 'BEVEL'); bv.width = 0.16; bv.segments = 6
    bpy.ops.object.shade_smooth()
    FZ = -0.405  # devant du visage (y)
    # yeux : ovales noirs « dessinés » + petit reflet ; paupières couleur peau
    c['eyes'] = []; c['lids'] = []
    for s_ in (-1, 1):
        ey = empty(name + '_eye%d' % s_, (s_ * 0.13, FZ, 0.07), H); c['eyes'].append(ey)
        sphere(name + '_ep', 0.06, (0, 0, 0), BLACK, ey, scale=(0.75, 0.25, 1.25), seg=20, ring=10)
        sphere(name + '_es', 0.018, (0.012, -0.012, 0.03), SHINE, ey, seg=10, ring=6)
        lid = empty(name + '_lid%d' % s_, (0, 0, 0), ey); c['lids'].append(lid)
        sphere(name + '_lidm', 0.07, (0, -0.005, 0), SK, lid, scale=(0.8, 0.3, 1.25), seg=20, ring=10)
        lid.scale = (1, 1, 0.0); lid.location = (0, 0, 0.22)
    # sourcils fins
    c['brows'] = []
    for s_ in (-1, 1):
        b = empty(name + '_brow%d' % s_, (s_ * 0.28, -0.7, 0.4), H); c['brows'].append(b)
        br = capsule(name + '_browm', 0.014, 0.09, (0, 0, 0), BLACK, b, rot=(0, math.pi / 2 * s_, 0))
        # set_expr place les sourcils en (±0.28,-0.7,0.4+bz) : on recentre via un enfant décalé
        br.location = (-s_ * 0.15, 0.3, -0.24)
    # bouches (même jeu de clés que toon.py)
    MO = mat('bloc_mouth', (0.12, 0.02, 0.03), 0.6); TE = mat('toon_teeth', (0.98, 0.98, 0.95), 0.4)
    mp = empty(name + '_mouth', (0, FZ, -0.12), H); c['mouth'] = mp
    M = {}
    M['smile'] = torus(name + '_m_smile', 0.11, 0.016, (0, 0, 0.04), BLACK, mp, rot=(math.pi / 2, 0, 0), arc=2.3, scale=(1, 1, 0.3))
    M['frown'] = torus(name + '_m_frown', 0.09, 0.016, (0, 0, -0.08), BLACK, mp, rot=(-math.pi / 2, 0, 0), arc=2.0, scale=(1, 1, 0.3))
    M['flat'] = capsule(name + '_m_flat', 0.015, 0.12, (-0.06, 0, 0), BLACK, mp, rot=(0, math.pi / 2, 0))
    M['smirk'] = torus(name + '_m_smirk', 0.1, 0.016, (0.03, 0, 0.03), BLACK, mp, rot=(math.pi / 2, 0.3, 0), arc=1.6, scale=(1, 1, 0.3))
    g = empty(name + '_m_grin', (0, 0, 0), mp); M['grin'] = g
    sphere(name + '_m_grinb', 0.1, (0, 0, -0.01), MO, g, scale=(1.25, 0.12, 0.6), seg=24, ring=12)
    box(name + '_m_grint', (0.18, 0.02, 0.035), (0, -0.012, 0.035), TE, g, bevel=0.01)
    o_ = empty(name + '_m_open', (0, 0, 0), mp); M['open'] = o_
    sphere(name + '_m_openb', 0.09, (0, 0, -0.02), MO, o_, scale=(1.1, 0.12, 0.95), seg=24, ring=12)
    oo = empty(name + '_m_o', (0, 0, 0), mp); M['o'] = oo
    sphere(name + '_m_ob', 0.05, (0, 0, 0), MO, oo, scale=(0.9, 0.12, 1.2), seg=20, ring=10)
    c['mouths'] = M
    for k_, o in M.items(): o.scale = (1, 1, 1) if k_ == 'smile' else (0, 0, 0)
    c['expr'] = 'smile'; c['talking'] = False
    cheveux(c, H, HA, hairstyle)
    for fn in extras: fn(c)
    return c

def cheveux(c, H, HA, style):
    n = c['name']
    if style == 'bald': return
    if style == 'swoop':   # grosse mèche en bloc, frange sur le côté (style « cheveux du starter »)
        sphere(n + '_hs1', 0.5, (0, 0.04, 0.3), HA, H, scale=(1.04, 1.02, 0.62), seg=32, ring=16)
        sphere(n + '_hs2', 0.3, (-0.18, -0.32, 0.25), HA, H, scale=(1.2, 0.55, 0.6), rot=(0, 0.25, 0.2))
        sphere(n + '_hs3', 0.2, (0.22, -0.3, 0.3), HA, H, scale=(1.0, 0.55, 0.5), rot=(0, -0.3, 0))
        for s_ in (-1, 1): box(n + '_hsd', (0.12, 0.5, 0.42), (s_ * 0.42, 0.05, 0.08), HA, H, bevel=0.05)
        box(n + '_hsb', (0.8, 0.2, 0.55), (0, 0.38, 0.05), HA, H, bevel=0.08)
    elif style == 'cap':
        CM = mat(n + '_capm', c['capcol'], 0.6)
        sphere(n + '_capd', 0.47, (0, 0.02, 0.27), CM, H, scale=(1.02, 1.02, 0.6), seg=32, ring=16)
        box(n + '_capv', (0.55, 0.38, 0.05), (0, -0.52, 0.2), CM, H, bevel=0.03)
        for s_ in (-1, 1): sphere(n + '_capc', 0.11, (s_ * 0.43, 0.0, 0.0), HA, H)
    elif style == 'spiky':
        sphere(n + '_hk0', 0.46, (0, 0.03, 0.27), HA, H, scale=(1.0, 1.0, 0.5))
        for k in range(7):
            a = -0.9 + 1.8 * k / 6
            cone(n + '_hk', 0.12, 0.35, (0.36 * math.sin(a), -0.15 + 0.3 * abs(a), 0.48), HA, H, rot=(-0.4, a * 0.6, 0))
    elif style == 'afro':
        sphere(n + '_haf', 0.62, (0, 0.08, 0.38), HA, H, scale=(1.05, 1.0, 0.8), seg=32, ring=16)
    elif style == 'buzz':
        sphere(n + '_hbz', 0.445, (0, 0.02, 0.22), HA, H, scale=(1.0, 1.0, 0.55))
    elif style in ('long', 'pigtails', 'bun'):
        sphere(n + '_hl0', 0.47, (0, 0.04, 0.28), HA, H, scale=(1.02, 1.0, 0.58))
        sphere(n + '_hlf', 0.3, (0, -0.32, 0.3), HA, H, scale=(1.3, 0.5, 0.45))
        if style == 'long':
            box(n + '_hlb', (0.9, 0.3, 1.0), (0, 0.32, -0.25), HA, H, bevel=0.1)
            for s_ in (-1, 1): box(n + '_hls', (0.15, 0.4, 0.95), (s_ * 0.44, 0.0, -0.2), HA, H, bevel=0.06)
        elif style == 'pigtails':
            for s_ in (-1, 1): capsule(n + '_hpg', 0.15, 0.5, (s_ * 0.5, 0.15, 0.2), HA, H, rot=(0, s_ * 0.9, 0), r2=0.1)
        else:
            sphere(n + '_hbun', 0.22, (0, 0.3, 0.62), HA, H)

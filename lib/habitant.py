# Habitants du nouvel outil (6 modèles), avec des couleurs tirées au hasard à chaque vidéo.
# Le visage (dessiné par le moteur) est refait ici : deux yeux noirs, sourcils, petite bouche.
import bpy, os, math, random
from mathutils import Vector
from aura_import import importe
from abdi import _m, _piece

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PULL = [(0.55, 0.12, 0.1), (0.12, 0.3, 0.5), (0.2, 0.42, 0.25), (0.75, 0.55, 0.15), (0.4, 0.22, 0.45), (0.85, 0.8, 0.7), (0.12, 0.12, 0.14), (0.6, 0.35, 0.25), (0.25, 0.5, 0.55)]
PANT = [(0.08, 0.08, 0.1), (0.22, 0.16, 0.1), (0.15, 0.2, 0.3), (0.35, 0.32, 0.28), (0.1, 0.14, 0.1)]
CHEV = [(0.03, 0.02, 0.02), (0.2, 0.1, 0.04), (0.5, 0.25, 0.08), (0.75, 0.6, 0.3), (0.6, 0.58, 0.55)]
PEAU = [(0.85, 0.62, 0.48), (0.62, 0.42, 0.3), (0.42, 0.27, 0.18), (0.28, 0.17, 0.11), (0.9, 0.72, 0.58)]

def habitant(num, name, loc, rotz, scale=0.25, seed=0, humeur=None):
    rnd = random.Random(seed)
    part = 'kid' if num == 5 else 'folk%d' % num
    pe = rnd.choice(PEAU)
    rec = {23: ('laine', rnd.choice(PULL)), 6: ('cheveux', rnd.choice(CHEV)), 5: ('peau', pe), 15: ('peau', pe), 22: ('peau', pe)}
    for i in (11, 13, 18, 20): rec[i] = ('tissu', rec[23][1])
    p = rnd.choice(PANT)
    for i in (26, 28, 33, 35): rec[i] = ('tissu', p)
    A = importe(os.path.join(R, 'assets_aura', 'raw', part + '.json'), name, (0, 0, 0), 0.0, scale, rec)
    for i in (38, 39, 40, 41, 42):
        if i in A: A[i].hide_render = True; A[i].hide_viewport = True
    bpy.context.view_layer.update()
    hd = A[5]; P = [hd.matrix_world @ Vector(c) for c in hd.bound_box]
    x0 = sum(p.x for p in P) / 8; fy = min(p.y for p in P) - 0.004; z0 = min(p.z for p in P); h = max(p.z for p in P) - z0
    k = h / 1.0
    BK = _m(name + '_trait', (0.03, 0.025, 0.03), 0.4); SH = _m(name + '_reflet', (1, 1, 1), 0.2, 3.0)
    humeur = humeur or rnd.choice(['content', 'surpris', 'neutre'])
    ez = z0 + 0.56 * h
    for s_ in (-1, 1):
        x = x0 + s_ * 0.11 * k
        ey = 0.05 if humeur == 'surpris' else 0.04
        _piece(name + '_oeil%d' % s_, 'sphere', (0.03 * k, 0.01 * k, ey * k), (x, fy, ez), BK, hd)
        _piece(name + '_ref%d' % s_, 'sphere', (0.008 * k, 0.004 * k, 0.008 * k), (x + 0.01 * k, fy - 0.008 * k, ez + 0.014 * k), SH, hd)
        bz = ez + (0.13 if humeur == 'surpris' else 0.1) * k
        _piece(name + '_sourcil%d' % s_, 'cube', (0.045 * k, 0.007 * k, 0.009 * k), (x, fy, bz), BK, hd, rot=(0, s_ * (0.15 if humeur == 'surpris' else -0.05), 0))
    mz = z0 + 0.33 * h
    if humeur == 'surpris': _piece(name + '_bouche', 'sphere', (0.035 * k, 0.008 * k, 0.045 * k), (x0, fy, mz), BK, hd)
    elif humeur == 'content':
        for s_ in (-1, 0, 1):
            _piece(name + '_bouche%d' % s_, 'cube', (0.03 * k, 0.006 * k, 0.007 * k), (x0 + s_ * 0.045 * k, fy, mz + abs(s_) * 0.012 * k), BK, hd, rot=(0, -s_ * 0.45, 0))
    else: _piece(name + '_bouche', 'cube', (0.045 * k, 0.006 * k, 0.007 * k), (x0, fy, mz), BK, hd)
    root = A['root']; root.location = loc; root.rotation_euler = (math.pi / 2, 0, rotz)
    return A

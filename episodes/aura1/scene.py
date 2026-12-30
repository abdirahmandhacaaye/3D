# REEL AURA 1 — « On ne réveille jamais Sami »  (15 s, 30 i/s, méthode aura-reel faite dans Blender)
import bpy, sys, os, math, random
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '..', '..', 'lib'))
bpy.ops.wm.read_factory_settings(use_empty=True)
from toon import *
from ville import *
from bloc import bloc
from cine import shot, render, ENVFN
from mathutils import Vector
PI = math.pi
sc = bpy.context.scene
END = 15.0; LASTF = F(END) - 1
HIT = 7.9
FAR = (400.0, 400.0, -80.0)
def fk(o, t, **kw): key(o, F(t), **kw)
def SE(c, t, e): set_expr(c, F(t), e)

# ------------------------------------------------------------------ lumière : soleil bas, doré, de côté
W_GOLD = ciel(sc, (0.30, 0.42, 0.78), (1.0, 0.70, 0.42), 1.0, 'or')
sun = bpy.data.lights.new('sun', 'SUN'); sun.angle = 0.06
SUN = bpy.data.objects.new('sun', sun); sc.collection.objects.link(SUN); SUN.rotation_euler = (math.radians(74), 0, math.radians(-62))
def env_gold(): sc.world = W_GOLD; sun.energy = 4.2; sun.color = (1.0, 0.74, 0.48)
ENVFN['day'] = env_gold; env_gold()
ville(seed=21, ymin=-60, ymax=60, skip=[(12, 5), (-12, 5)])

# ------------------------------------------------------------------ matériaux
WOOD = mat('bois', (0.45, 0.26, 0.12), 0.8); IRON = mat('fer', (0.08, 0.08, 0.09), 0.6)
GOLD = mat('or_m', (1.0, 0.68, 0.16), 0.35, metal=0.7); BLK = mat('noir', (0.03, 0.03, 0.035), 0.5)
STONE = mat('pierre', (0.72, 0.62, 0.5), 0.9); STONE2 = mat('pierre2', (0.55, 0.45, 0.36), 0.9)
CLK = mat('cadran', (0.97, 0.94, 0.86), 0.5, (1, 0.95, 0.8), 0.4); ROOFM = mat('toitT', (0.35, 0.12, 0.1), 0.8)
PINK = mat('rose', (1.0, 0.35, 0.6), 0.4); WHITE = mat('blanc', (0.96, 0.95, 0.92), 0.7)
CROI = mat('croissant', (0.85, 0.55, 0.18), 0.6); SIGN = mat('panneau', (0.95, 0.9, 0.78), 0.7)
TXT = mat('txtk', (0.1, 0.06, 0.04), 0.6); RINGM = mat('anneau', (1, 0.9, 0.7), 0.3, (1.0, 0.85, 0.55), 18.0)
SPK = mat('etincelle', (1, 0.8, 0.4), 0.3, (1.0, 0.7, 0.3), 30.0); DUST = mat('poussiere', (0.85, 0.76, 0.62), 1.0)
LEAFM = [mat('feuille%d' % i, c, 0.7) for i, c in enumerate(((0.9, 0.35, 0.05), (0.95, 0.6, 0.08), (0.75, 0.15, 0.05), (0.98, 0.78, 0.2)))]

# ------------------------------------------------------------------ la place : banc, panneau, stand de la boulangère
BX, BY = 0.0, 8.0
for i in range(3): box('banc_s%d' % i, (3.4, 0.28, 0.1), (BX, BY + 0.1 - i * 0.32, 1.0), WOOD, bevel=0.03)
for i in range(3): box('banc_d%d' % i, (3.4, 0.08, 0.26), (BX, BY + 0.42, 1.35 + i * 0.32), WOOD, bevel=0.02)
for s_ in (-1, 1):
    box('banc_p%d' % s_, (0.12, 0.9, 1.0), (BX + s_ * 1.5, BY, 0.5), IRON, bevel=0.03)
    box('banc_a%d' % s_, (0.12, 0.12, 1.2), (BX + s_ * 1.5, BY + 0.42, 1.6), IRON, bevel=0.03)
cyl('pan_p', 0.06, 2.4, (2.3, BY + 0.3, 1.2), WOOD, segs=10)
box('pan', (1.6, 0.08, 0.7), (2.3, BY + 0.26, 2.3), SIGN, bevel=0.04)
text('pan_t', 'CHUT !\nSAMI DORT', (2.3, BY + 0.2, 2.3), TXT, 0.24)
# stand de la boulangère (à droite)
SX, SY = 4.6, 6.0
box('st_cpt', (1.4, 3.0, 1.2), (SX, SY, 0.6), mat('stand', (0.85, 0.3, 0.28), 0.7), bevel=0.05)
for dy in (-1.3, 1.3): cyl('st_p', 0.06, 2.4, (SX, SY + dy, 2.4), WOOD, segs=10)
AWN = box('st_awn', (1.8, 3.4, 0.12), (SX - 0.15, SY, 3.6), mat('auvent', (0.98, 0.92, 0.8), 0.7), rot=(0, -0.2, 0), bevel=0.03)
for i in range(4): cyl('st_pain%d' % i, 0.12, 0.8, (SX - 0.2, SY - 1.0 + i * 0.6, 1.32), CROI, rot=(PI / 2, 0, 0.3), segs=12)
CRATES = [box('caisse%d' % i, (0.7, 0.7, 0.7), (SX + 0.6, SY + 2.0 + 0.1 * i, 0.35 + 0.7 * i), WOOD, bevel=0.04) for i in range(2)]
# tour de l'horloge au bout de la rue
TY = -48.0
box('tour', (6, 6, 22), (0, TY, 11), STONE, bevel=0.1)
for z in range(2, 22, 3): box('tour_b', (6.2, 6.2, 0.25), (0, TY, z), STONE2, bevel=0.03)
cone('tour_toit', 4.8, 6, (0, TY, 25), ROOFM, segs=4, rot=(0, 0, PI / 4))
cyl('cadran', 2.2, 0.3, (0, TY + 3.05, 17), CLK, rot=(PI / 2, 0, 0), segs=48)
for k in range(12):
    a = k / 12 * 2 * PI; box('cad_t', (0.12, 0.05, 0.35), (1.85 * math.sin(a), TY + 3.25, 17 + 1.85 * math.cos(a)), BLK, rot=(0, a, 0), bevel=0)
HANDS = []
for L_, w_ in ((1.5, 0.12), (1.0, 0.16)):
    pv = empty('aig', (0, TY + 3.3, 17)); box('aigm', (w_, 0.05, L_), (0, 0, L_ / 2), BLK, pv, bevel=0); HANDS.append(pv)
for i, hp in enumerate(HANDS):
    interp('LINEAR'); fk(hp, 0, rot=(0, 0.6 + i * 2, 0)); fk(hp, 10.45, rot=(0, 0.6 + i * 2 + 0.05, 0)); fk(hp, 15, rot=(0, 0.6 + i * 2 + (40 if i == 0 else 14), 0))
for i, (x_, z_) in enumerate(((-2.6, 5), (2.6, 9), (-2.4, 13))):
    cyl('drap_p', 0.05, 3, (x_ + (0.4 if x_ > 0 else -0.4), TY + 3.1, z_ + 9), IRON, rot=(0, (0.9 if x_ > 0 else -0.9), 0), segs=8)

# ------------------------------------------------------------------ personnages
def ext_sami(c):
    torus(c['name'] + '_echarpe', 0.42, 0.13, (0, 0, 1.2), mat('echarpe', (0.98, 0.72, 0.1), 0.85), c['torso'], scale=(1.0, 0.75, 0.6))
    box(c['name'] + '_echb', (0.28, 0.1, 0.6), (0.25, -0.33, 0.9), mat('echarpe', (0.98, 0.72, 0.1), 0.85), c['torso'], bevel=0.04)
    box(c['name'] + '_poche', (0.7, 0.06, 0.3), (0, -0.31, 0.35), mat('sweat2', (0.06, 0.38, 0.42), 0.8), c['torso'], bevel=0.03)
    for s_ in (-1, 1): cyl(c['name'] + '_cord', 0.025, 0.4, (s_ * 0.12, -0.31, 0.95), WHITE, c['torso'], segs=8)
    lp = empty(c['name'] + '_sucette', (0.2, -0.44, -0.16), c['hd'], rot=(0, 0, 0.9)); c['sucette'] = lp
    cyl(c['name'] + '_bat', 0.022, 0.42, (0, -0.2, 0), WHITE, lp, rot=(PI / 2, 0, 0), segs=8)
    cyl(c['name'] + '_bon', 0.1, 0.06, (0, -0.42, 0.0), PINK, lp, rot=(PI / 2, 0, 0), segs=24)
SA = bloc('SA', (0.42, 0.26, 0.16), (0.1, 0.55, 0.6), (0.25, 0.25, 0.3), hair=(0.07, 0.045, 0.035), hairstyle='afro',
          shoes=(0.98, 0.98, 0.98), loc=(BX - 0.2, BY - 0.05, -0.2), extras=(ext_sami,))
def ext_bling(c):
    n = c['name']; hd = c['hd']
    cyl(n + '_hat', 0.36, 0.7, (0, 0, 0.72), BLK, hd, segs=28); cyl(n + '_hatb', 0.55, 0.05, (0, 0, 0.38), BLK, hd, segs=28)
    cyl(n + '_hatr', 0.37, 0.12, (0, 0, 0.45), GOLD, hd, segs=28)
    box(n + '_lun', (0.62, 0.06, 0.16), (0, -0.44, 0.08), BLK, hd, bevel=0.03)
    torus(n + '_chaine', 0.4, 0.05, (0, -0.1, 1.0), GOLD, c['torso'], rot=(0.5, 0, 0), scale=(1, 0.8, 1))
    cyl(n + '_med', 0.14, 0.04, (0, -0.42, 0.62), GOLD, c['torso'], rot=(PI / 2, 0, 0), segs=24)
    for z in (0.35, 0.65, 0.95): sphere(n + '_bt', 0.05, (0.0, -0.3, z), GOLD, c['torso'], seg=12, ring=8)
    mg = empty(n + '_mega', (0, -0.15, 0), c['armR_hand'], rot=(PI / 2, 0, 0)); c['mega'] = mg
    cone(n + '_megc', 0.13, 1.0, (0, 0, 0.5), GOLD, mg, r2=0.42, segs=24)
BL = bloc('BL', (0.95, 0.78, 0.62), (0.98, 0.98, 0.96), (0.35, 0.1, 0.45), hair=(0.5, 0.35, 0.2), hairstyle='bald',
          shoes=(1.0, 0.7, 0.15), jacket=(0.45, 0.12, 0.55), loc=FAR, rotz=PI, extras=(ext_bling,))
def ext_lina(c):
    n = c['name']
    box(n + '_tab', (1.0, 0.06, 1.0), (0, -0.31, 0.45), WHITE, c['torso'], bevel=0.04)
    box(n + '_tabp', (0.4, 0.04, 0.22), (0, -0.35, 0.35), mat('poche', (1, 0.6, 0.7), 0.7), c['torso'], bevel=0.02)
    cyl(n + '_bag', 0.1, 1.1, (0, -0.1, 0.0), CROI, c['armL_hand'], rot=(0.4, 0, 0), segs=12)
    box(n + '_toque', (0.8, 0.8, 0.12), (0, 0, 0.42), WHITE, c['hd'], bevel=0.04)
LI = bloc('LI', (0.98, 0.82, 0.7), (1.0, 0.55, 0.7), (0.3, 0.32, 0.6), hair=(0.85, 0.32, 0.08), hairstyle='pigtails',
          shoes=(0.9, 0.2, 0.3), loc=(SX - 1.5, SY - 0.4, 0), rotz=-1.9, extras=(ext_lina,))
# passants (chapeaux qui s'envolent au coup)
GENS = []; HATS = []
for i, (x_, y_, r_, sk, sh, pa, hs) in enumerate((
        (-6.2, 3.0, -0.4, (0.6, 0.4, 0.25), (0.2, 0.45, 0.85), (0.2, 0.2, 0.25), 'spiky'),
        (-6.6, 12.0, -1.2, (0.95, 0.8, 0.65), (0.9, 0.6, 0.1), (0.3, 0.2, 0.15), 'long'),
        (6.4, 14.0, 1.3, (0.35, 0.22, 0.14), (0.3, 0.7, 0.3), (0.15, 0.15, 0.2), 'buzz'),
        (-5.8, -6.0, -0.2, (0.9, 0.7, 0.55), (0.75, 0.2, 0.2), (0.25, 0.25, 0.3), 'bun'))):
    g = bloc('G%d' % i, sk, sh, pa, hair=(0.1 + 0.2 * (i % 2), 0.07, 0.05), hairstyle=hs, loc=(x_, y_, 0), rotz=r_)
    GENS.append(g)
    h = cyl('G%d_chap' % i, 0.48, 0.25, (x_, y_, 4.55), mat('chap%d' % i, ((0.2, 0.3, 0.6), (0.8, 0.7, 0.4), (0.5, 0.2, 0.2), (0.2, 0.5, 0.3))[i], 0.8), segs=20)
    HATS.append(h)

# ------------------------------------------------------------------ jeu des personnages
# Sami : assis, dort (yeux fermés), respire, sucette
interp('CONSTANT')
for lid in SA['lids']: key(lid, 1, scale=(1, 1, 1), loc=(0, 0, 0))
interp('BEZIER')
for lg in ('legL', 'legR'): fk(SA[lg], 0, rot=(-PI / 2 + 0.05, 0, 0))
fk(SA['torso'], 0, rot=(-0.22, 0, 0)); fk(SA['head'], 0, rot=(-0.12, 0.22, 0))
fk(SA['armL'], 0, rot=(0.15, 0, -0.25)); fk(SA['armR'], 0, rot=(0.15, 0, 0.25))
SE(SA, 0, 'smug')
for i, f_ in enumerate(range(1, LASTF + 1, 22)):
    if F(6.1) <= f_ < F(HIT): continue
    key(SA['hips'], f_, loc=(0, 0, 1.25 + 0.035 * (i % 2)))
    key(SA['torso'], f_, rot=(-0.22 - 0.03 * (i % 2), 0, 0))
# ralenti : un œil s'ouvre (6.4 -> 7.4), la sucette tourne doucement, « Chut » à 7.35
lid = SA['lids'][1]
interp('BEZIER'); fk(lid, 6.4, scale=(1, 1, 1), loc=(0, 0, 0)); fk(lid, 7.3, scale=(1, 1, 0.45), loc=(0, 0, 0.12)); fk(lid, 12.0, scale=(1, 1, 0.45), loc=(0, 0, 0.12)); fk(lid, 12.4, scale=(1, 1, 1), loc=(0, 0, 0))
for i, b in enumerate(SA['brows']): fk(b, 6.4, rot=(0, 0, 0)); fk(b, 7.3, rot=(0, (0.25 if i == 1 else -0.1), 0)); fk(b, 12.0, rot=(0, (0.25 if i == 1 else -0.1), 0)); fk(b, 12.4, rot=(0, 0, 0))
fk(SA['sucette'], 6.2, rot=(0, 0, 0.9)); fk(SA['sucette'], 7.8, rot=(0, 0, 1.4)); fk(SA['sucette'], 8.1, rot=(0, 0, 0.9))
fk(SA['head'], 6.2, rot=(-0.12, 0.22, 0)); fk(SA['head'], 7.7, rot=(-0.02, 0.05, 0)); fk(SA['head'], 11.9, rot=(-0.02, 0.05, 0)); fk(SA['head'], 12.5, rot=(-0.12, 0.22, 0))
SE(SA, 7.3, 'neutral'); SE(SA, 7.32, 'surprised'); SE(SA, 7.7, 'neutral'); SE(SA, 12.2, 'smug')

# Bling : arrive à 2.3, crie dans le mégaphone, s'envole au coup et finit dans l'horloge
BP = (0.0, 4.4, 0)
interp('CONSTANT'); fk(BL['root'], 0, loc=FAR, rot=(0, 0, PI)); fk(BL['root'], 2.25, loc=BP, rot=(0, 0, PI)); interp('BEZIER')
blink(BL, 2.3, 8, seed=3); SE(BL, 2.3, 'angry')
fk(BL['armR'], 2.3, rot=(-0.4, 0, -0.2)); fk(BL['armR'], 2.5, rot=(-1.45, 0, -0.35))
fk(BL['torso'], 2.3, rot=(0, 0, 0)); fk(BL['torso'], 2.6, rot=(0.22, 0, 0)); fk(BL['torso'], 3.9, rot=(0.25, 0, 0)); fk(BL['torso'], 4.3, rot=(0.05, 0, 0))
fk(BL['armL'], 2.4, rot=(0, 0, 0)); fk(BL['armL'], 2.7, rot=(-0.3, 0, 0.9))
talk(BL, 2.55, 3.8, 0.1)
fk(BL['armR'], 6.0, rot=(-1.45, 0, -0.35)); fk(BL['armR'], 7.0, rot=(-0.6, 0, -0.2))
SE(BL, 6.6, 'worried')
# envol (le corps tourne sur lui-même)
interp('BEZIER')
path = [(HIT, BP, 0), (HIT + 0.35, (0.2, -2.0, 3.0), 1.4), (HIT + 1.2, (0.6, -18, 12.5), 5.5), (HIT + 2.2, (0.3, -38, 17.0), 10), (10.45, (0.0, -44.75, 13.4), 12.57)]
for t_, p_, r_ in path: fk(BL['root'], t_, loc=p_, rot=(r_, 0, PI))
fk(BL['root'], 15, loc=(0.0, -44.75, 13.4), rot=(12.57, 0, PI))
for n_, r_ in (('armL', (-2.8, 0, 0.6)), ('armR', (-2.8, 0, -0.6)), ('legL', (0.5, 0, -0.4)), ('legR', (-0.4, 0, 0.4))):
    fk(BL[n_], HIT + 0.05, rot=r_)
SE(BL, HIT, 'scared')
SE(BL, 10.5, 'sad'); talk(BL, 11.1, 11.4, 0.1)
for i, f_ in enumerate(range(F(10.5), LASTF, 8)): key(BL['head'], f_, rot=(0, 0, 0.25 * math.sin(i * 1.3)))
# le mégaphone s'envole tout seul et tourne
MG = BL['mega']
# Lina : regarde, prévient, puis pose un croissant à côté de Sami
blink(LI, 0, 15, seed=1); SE(LI, 0, 'smile')
fk(LI['root'], 3.9, loc=(SX - 1.5, SY - 0.4, 0), rot=(0, 0, -1.9))
fk(LI['root'], 4.2, loc=(2.3, 5.2, 0), rot=(0, 0, -1.23))
SE(LI, 4.2, 'worried'); talk(LI, 4.25, 5.9, 0.11)
fk(LI['armR'], 4.3, rot=(0, 0, 0)); fk(LI['armR'], 4.6, rot=(-1.2, 0, -0.3)); fk(LI['armR'], 5.9, rot=(-1.1, 0, -0.3)); fk(LI['armR'], 6.1, rot=(0, 0, 0))
SE(LI, HIT, 'surprised')
fk(LI['root'], 11.9, loc=(2.3, 5.2, 0), rot=(0, 0, -1.23)); fk(LI['root'], 12.05, loc=(1.6, 7.2, 0), rot=(0, 0, -PI / 2 - 0.2))
SE(LI, 12.1, 'happy')
fk(LI['armR'], 12.1, rot=(0, 0, 0)); fk(LI['armR'], 12.5, rot=(-1.3, 0, -0.2)); fk(LI['armR'], 13.0, rot=(-0.2, 0, 0))
CR = torus('croissant', 0.22, 0.1, FAR, CROI, rot=(0, 0, 0), arc=4.0)
interp('CONSTANT'); fk(CR, 0, loc=FAR); fk(CR, 12.5, loc=(1.05, BY - 0.1, 1.13)); interp('BEZIER')
for g in GENS:
    blink(g, 0, 15, seed=7); SE(g, 0, 'smile'); SE(g, HIT, 'surprised')
    for i, f_ in enumerate(range(1, LASTF, 20)): key(g['hips'], f_, loc=(0, 0, 1.25 + 0.02 * (i % 2)))

# ------------------------------------------------------------------ effets : feuilles, anneaux, étincelles, poussière, objets qui volent
rnd = random.Random(4)
def speed(t):   # vitesse du monde : normale, ralenti dans le plan 4
    if 6.3 <= t < 7.85: return 0.14
    return 1.0
NL = 150
for i in range(NL):
    o = box('feuille%d' % i, (0.28, 0.04, 0.19), FAR, LEAFM[i % 4], bevel=0.0)
    p0 = Vector((rnd.uniform(-9, 9), rnd.uniform(-4, 22), rnd.uniform(0.4, 7.5)))
    v = Vector((rnd.uniform(0.6, 1.4), rnd.uniform(-0.6, 0.3), rnd.uniform(-0.35, -0.1))); ph = rnd.uniform(0, 6); w_ = rnd.uniform(2, 4)
    te = 0.0; pos = p0.copy(); bl_ = Vector((0, 0, 0)); bv = Vector((rnd.uniform(-4, 4), rnd.uniform(-34, -18), rnd.uniform(2, 9)))
    interp('LINEAR')
    for f_ in range(1, LASTF + 2, 2):
        t = (f_ - 1) / 30.0; dt = 2 / 30.0
        if t >= 10.6 and t - dt < 10.6: pos = p0.copy(); bl_ = Vector((0, 0, 0))
        s_ = speed(t); te += dt * s_
        pos += v * dt * s_
        q = pos + Vector((0.4 * math.sin(te * 1.3 + ph), 0.3 * math.cos(te + ph), 0.25 * math.sin(te * 2 + ph)))
        if HIT <= t < 10.6:
            u = t - HIT; bl_ = bv * (1 - math.exp(-u * 1.6)) / 1.6 * 1.6
        q = q + bl_
        if q.z < 0.05: q.z = 0.05
        if q.x > 10: pos.x -= 20
        key(o, f_, loc=tuple(q), rot=(te * w_ + ph, te * 1.7, ph))
interp('BEZIER')
# anneaux d'onde de choc depuis le visage de Sami, vers -Y
HP = Vector((BX - 0.2, BY - 0.6, 3.1))
for i in range(4):
    r = torus('anneau%d' % i, 1.0, 0.025 + 0.01 * (i % 2), FAR, RINGM, rot=(PI / 2, 0, 0))
    t0 = HIT + 0.06 * i
    interp('CONSTANT'); fk(r, 0, loc=FAR, scale=(0.01,) * 3); fk(r, t0, loc=tuple(HP), scale=(0.3,) * 3); interp('BEZIER')
    fk(r, t0 + 0.9, loc=tuple(HP + Vector((0, -16 - 3 * i, 0.5))), scale=(7 + 2 * i,) * 3)
    interp('CONSTANT'); fk(r, t0 + 0.95, loc=FAR, scale=(0.01,) * 3); interp('BEZIER')
# étincelles
for i in range(70):
    o = box('spk%d' % i, (0.05, 0.05, 0.22), FAR, SPK, bevel=0)
    d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1.6, 0.2), rnd.uniform(-0.2, 1))).normalized() * rnd.uniform(6, 16)
    interp('CONSTANT'); fk(o, 0, loc=FAR); interp('LINEAR')
    for k in range(0, 26, 2):
        u = k / 30.0; p = HP + Vector((0, -0.6, 0)) + d * u + Vector((0, 0, -9 * u * u))
        fk(o, HIT + u, loc=tuple(p), rot=(d.y, 0, math.atan2(d.x, d.y)))
    interp('CONSTANT'); fk(o, HIT + 0.9, loc=FAR); interp('BEZIER')
# poussière au sol (anneau de bouffées)
for i in range(22):
    a = i / 22 * 2 * PI; o = sphere('dust%d' % i, 0.5, FAR, DUST, scale=(1, 1, 0.6), seg=12, ring=8)
    p0 = Vector((BX + 0.9 * math.cos(a), BY - 1.4 + 0.9 * math.sin(a), 0.3))
    interp('CONSTANT'); fk(o, 0, loc=FAR); fk(o, HIT, loc=tuple(p0), scale=(0.3, 0.3, 0.2)); interp('BEZIER')
    fk(o, HIT + 1.2, loc=tuple(p0 + Vector((5 * math.cos(a), 5 * math.sin(a) - 4, 0.6))), scale=(2.2, 2.2, 1.2))
    interp('CONSTANT'); fk(o, 10.6, loc=FAR); interp('BEZIER')
# objets qui s'envolent : auvent, caisses, chapeaux, mégaphone
def fly(o, p0, v, spin, t1=10.6):
    interp('BEZIER'); fk(o, HIT, loc=p0, rot=tuple(o.rotation_euler))
    fk(o, HIT + 1.6, loc=tuple(Vector(p0) + Vector(v)), rot=spin)
    interp('CONSTANT'); fk(o, t1, loc=tuple(Vector(p0) + Vector(v))); interp('BEZIER')
fly(AWN, tuple(AWN.location), (-2, -22, 9), (2.5, 1.2, 4))
for i, c_ in enumerate(CRATES): fly(c_, tuple(c_.location), (-1 - i, -12 - 4 * i, 3 + i), (3 + i, 2, 1))
for i, h in enumerate(HATS): fly(h, tuple(h.location), (0.5 * (i - 1.5), -18 - 3 * i, 6), (3, 1 + i, 2))
for i, g in enumerate(GENS):
    fk(g['torso'], HIT, rot=(0, 0, 0)); fk(g['torso'], HIT + 0.2, rot=(-0.25, 0, 0)); fk(g['torso'], HIT + 1.5, rot=(-0.2, 0, 0)); fk(g['torso'], 10.6, rot=(0, 0, 0))
    fk(g['armL'], HIT, rot=(0, 0, 0)); fk(g['armL'], HIT + 0.2, rot=(-2.2, 0, 0.3)); fk(g['armL'], 10.6, rot=(0, 0, 0))
# Bling lâche le mégaphone au coup : on cache celui de la main et on fait voler une copie
MG2 = empty('mega2', FAR); cone('mega2c', 0.13, 1.0, (0, 0, 0.5), GOLD, MG2, r2=0.42, segs=24)
interp('CONSTANT'); fk(MG, 0, scale=(1, 1, 1)); fk(MG, HIT, scale=(0, 0, 0)); fk(MG2, 0, loc=FAR); fk(MG2, HIT, loc=(0.8, 3.4, 3.2)); interp('BEZIER')
fk(MG2, HIT + 2.0, loc=(3, -30, 14), rot=(9, 4, 2))

# ------------------------------------------------------------------ plans (la caméra bouge toujours)
S1A = ((0.55, 0.6, 2.75), (0.0, 8.0, 2.55)); S1B = ((0.35, 2.3, 2.6), (0.0, 8.0, 2.55))
shot('c1', 0.0, 2.3, 42, S1A, S1B, ease=True)
shot('c2', 2.3, 4.1, 26, ((1.4, 6.7, 0.8), (0.0, 4.4, 3.7)), ((1.1, 6.1, 0.9), (0.0, 4.4, 3.8)), crash=1.6, shake=0.08)
shot('c3', 4.1, 6.1, 34, ((-2.2, 2.2, 3.7), (2.3, 5.2, 3.0)), ((-1.8, 2.7, 3.6), (2.3, 5.2, 3.0)))
shot('c4', 6.1, HIT, 40, ((0.5, 4.7, 3.0), (-0.2, 8.0, 3.0)), ((0.4, 5.3, 3.0), (-0.2, 8.0, 3.05)))
shot('c5', HIT, 10.6, 24, ((-4.5, 15.5, 4.2), (0.0, -8.0, 4.0)), ((-6.0, 18.5, 6.0), (0.0, -14.0, 7.0)), shake=0.45)
shot('c6', 10.6, 12.0, 38, ((2.6, -34.0, 13.5), (0.0, -44.8, 16.2)), ((2.0, -36.5, 14.5), (0.0, -44.8, 16.2)))
shot('c7', 12.0, 13.3, 40, ((-3.0, 3.0, 3.1), (0.6, 8.0, 2.2)), ((-2.6, 3.6, 3.0), (0.6, 8.0, 2.2)))
shot('c8', 13.3, END, 42, (S1B[0], S1B[1]), S1A, ease=True)

if __name__ == '__main__':
    render(D, LASTF)

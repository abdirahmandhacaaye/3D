# « PARLER AUX PIGEONS » — version dessin animé 3D
import bpy, sys, os, math, json, random
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '..', '..', 'lib'))
bpy.ops.wm.read_factory_settings(use_empty=True)
from toon import *
from ville import *
from cine import shot, render, ENVFN
from mathutils import Vector, Matrix
PI = math.pi
random.seed(7)
sc = bpy.context.scene

# ------------------------------------------------------------------ minutage
TM = json.load(open(os.path.join(D, 'voice', 'timing.json'), encoding='utf-8'))
SEG = [x['start'] for x in TM['segs']]; WORDS = TM['words']
END = TM['total'] + 1.0; LASTF = F(END) - 1
def s(i): return SEG[i] if i < len(SEG) else END
def wt(w, after=0.0):
    import unicodedata
    n = lambda x: ''.join(ch for ch in unicodedata.normalize('NFD', x.lower()) if ch.isalnum())
    for x in WORDS:
        if x['start'] >= after - 0.05 and n(w) in n(x['w']): return x['start']
    return after + 0.5
def fk(o, t, **kw): key(o, F(t), **kw)
def SE(c, t, e): set_expr(c, F(t), e)
def face_to(p, q): return math.atan2(q[0] - p[0], -(q[1] - p[1]))
FAR = (400.0, 400.0, -80.0)
ALLC = []
FXT = []
def reg(c): ALLC.append(c); return c
def tp(c, t, p, rz, rx=0.0):
    r = c['root']; f = F(t)
    interp('CONSTANT'); key(r, max(1, f - 1), loc=tuple(r.location) if f <= 1 else ev(r, 'location', f - 1), rot=tuple(r.rotation_euler) if f <= 1 else ev(r, 'rotation_euler', f - 1))
    key(r, f, loc=p, rot=(rx, 0, rz)); interp('BEZIER')
def ev(o, path, f):
    vals = list(getattr(o, path))
    from toon import _fcurves
    for fc in _fcurves(o):
        if fc.data_path == path: vals[fc.array_index] = fc.evaluate(f)
    return tuple(vals)
def pose(c, t0, t1, ease=0.2, back=True, **kw):
    """Bras/jambes/tête vers une pose de t0 à t1 (puis retour)."""
    interp('BEZIER')
    for n, v in kw.items():
        fk(c[n], t0, rot=ev(c[n], 'rotation_euler', F(t0))); fk(c[n], t0 + ease, rot=v); fk(c[n], t1, rot=v)
        if back: fk(c[n], t1 + ease, rot=(0, 0, 0))
def hold_pose(c, t, **kw):
    interp('CONSTANT')
    for n, v in kw.items(): fk(c[n], t, rot=v)
    interp('BEZIER')
def hide_at(o, spans):
    s0 = o.get('s0') or tuple(o.scale); o['s0'] = s0
    if max(abs(x - 1) for x in s0) > 1e-3: FXT.extend((a_, min(b_, END)) for a_, b_ in spans)
    interp('CONSTANT'); key(o, 1, scale=s0 if any(a <= 0.001 for a, b in spans) else (0, 0, 0))
    for a, b in spans:
        if a > 0.001: fk(o, a, scale=s0)
        if b < END: fk(o, b, scale=(0, 0, 0))
    interp('BEZIER')
def rire(c, t0, t1):
    SE(c, t0, 'laugh'); interp('BEZIER')
    for i, f_ in enumerate(range(F(t0), F(t1), 5)):
        key(c['torso'], f_, rot=(0.12 * (i % 2) - 0.05, 0, 0)); key(c['head'], f_, rot=(-0.25 + 0.12 * (i % 2), 0, 0))
        key(c['armL'], f_, rot=(-0.7, 0, 0.3)); key(c['armR'], f_, rot=(-0.7, 0, -0.3))
    for n in ('torso', 'head', 'armL', 'armR'): key(c[n], F(t1) + 4, rot=(0, 0, 0))
def applaudit(c, t0, t1):
    interp('BEZIER')
    for i, f_ in enumerate(range(F(t0), F(t1), 4)):
        u = i % 2; key(c['armL'], f_, rot=(-1.3, 0, -0.45 if u else 0.0)); key(c['armR'], f_, rot=(-1.3, 0, 0.45 if u else 0.0))
    key(c['armL'], F(t1) + 4, rot=(0, 0, 0)); key(c['armR'], F(t1) + 4, rot=(0, 0, 0))
def doigt(c, t0, t1, arm='armR'):
    sg = -1 if arm == 'armR' else 1; interp('BEZIER')
    for i, f_ in enumerate(range(F(t0), F(t1), 5)): key(c[arm], f_, rot=(-2.4, 0, sg * (0.1 + 0.25 * (i % 2))))
    key(c[arm], F(t1) + 5, rot=(0, 0, 0))
def parle(c, t0, t1): talk(c, t0, t1)
def regarde(c, t, up=0.0, side=0.0, d=0.25):
    interp('BEZIER'); fk(c['head'], t, rot=ev(c['head'], 'rotation_euler', F(t))); fk(c['head'], t + d, rot=(-up, 0, side))
def vivant(c, t0, t1, k=0):
    """Respiration légère + balancement (le corps n'est jamais figé)."""
    interp('BEZIER'); ph = k * 1.3
    for i, f_ in enumerate(range(F(t0), F(t1), 20)):
        key(c['hips'], f_, loc=(0, 0, 1.25 + 0.025 * math.sin(i * 1.9 + ph)))

# ------------------------------------------------------------------ monde
W_DAY = ciel(sc); W_GRIS = ciel(sc, (0.42, 0.45, 0.52), (0.68, 0.7, 0.74), 0.9, 'gris')
sun = bpy.data.lights.new('sun', 'SUN'); sun.angle = 0.15
SUN = bpy.data.objects.new('sun', sun); sc.collection.objects.link(SUN); SUN.rotation_euler = (math.radians(50), 0, math.radians(-35))
def env_day(): sc.world = W_DAY; sun.energy = 3.3; sun.color = (1, 0.96, 0.9)
def env_gris(): sc.world = W_GRIS; sun.energy = 1.4; sun.color = (0.9, 0.93, 1.0)
ENVFN['day'] = env_day; ENVFN['gris'] = env_gris; env_day()
ville(seed=5, skip=[(-12, -10), (-12, 20), (-12, 35), (12, -10), (12, 5), (12, 20)])
ZW = 0.2
TXT_W = mat('txtw', (1, 1, 1), 0.4, (1, 1, 1), 2.0); TXT_K = mat('txtk', (0.05, 0.05, 0.08), 0.6)
TXT_R = mat('txtr', (0.85, 0.08, 0.1), 0.5); TXT_G = mat('txtg', (1, 0.82, 0.2), 0.4, (1, 0.75, 0.15), 3.0)
RED = mat('rouge', (0.9, 0.15, 0.15), 0.5); GOLD = mat('or', (1.0, 0.75, 0.15), 0.3, metal=0.5); WHITE = mat('blanc', (0.97, 0.97, 0.97), 0.5)
def panneau(name, body, loc, size, color, tsize, tm=TXT_K, rotz=0.0, pole=True):
    e = empty(name, loc, rot=(0, 0, rotz))
    box(name + '_b', size, (0, 0, 0), mat(name + '_c', color, 0.6), e, bevel=0.06)
    text(name + '_t', body, (0, -size[1] / 2 - 0.03, 0), tm, tsize, e)
    if pole: cyl(name + '_p', 0.09, loc[2], (0, size[1] * 0.6, -loc[2] / 2), mat('poteau', (0.2, 0.25, 0.3), 0.5), e, segs=12)
    return e

# --- la place + la tour de l'horloge
PAV = mat('paves', (0.85, 0.72, 0.58), 0.85)
box('P_place', (13, 17, 0.14), (-8.5, 26, 0.07), PAV, bevel=0)
TX, TY, TH = -13.0, 26.0, 16.0
box('P_tour', (4.5, 4.5, TH), (TX, TY, TH / 2), mat('tour', (0.95, 0.68, 0.5), 0.8), bevel=0.15)
roof('P_tourt', 5.4, 5.4, 3.5, (TX, TY, TH), mat('tourt', (0.25, 0.4, 0.8), 0.6))
CLK = empty('P_clk', (TX + 2.3, TY, 12.5))
cyl('P_clkf', 1.6, 0.2, (0, 0, 0), mat('cadran', (0.99, 0.98, 0.92), 0.5), CLK, rot=(0, PI / 2, 0), segs=40)
torus('P_clkr', 1.6, 0.14, (0.05, 0, 0), GOLD, CLK, rot=(0, PI / 2, 0))
box('P_clkh', (0.08, 0.14, 0.9), (0.15, 0, 0.35), TXT_K, CLK, bevel=0.02); box('P_clkm', (0.08, 0.1, 1.3), (0.17, 0.35, 0.3), TXT_K, CLK, rot=(-0.9, 0, 0), bevel=0.02)
box('P_tdoor', (0.2, 1.8, 3.0), (TX + 2.3, TY, 1.5), mat('tporte', (0.45, 0.25, 0.12), 0.6), bevel=0.06)
box('P_mairie', (8, 8, 8), (-14, 39, 4), mat('mairie', (0.98, 0.93, 0.8), 0.7), bevel=0.15)
roof('P_mairiet', 8.8, 8.8, 3, (-14, 39, 8), mat('mairiet', (0.3, 0.35, 0.55), 0.6))
text('P_mairieT', 'MAIRIE', (-9.9, 39, 6.6), TXT_G, 1.0, rot=(PI / 2, 0, PI / 2))
for k in range(6): arbre('P_parb', (-3.0, 18.5 + 3.2 * k if k < 3 else 25 + 3.2 * k, 0.1), 0.8, k) if k in (0, 5) else None
# l'estrade
STX, STY, STH = -7.0, 26.0, 1.2
box('P_est', (4.0, 7.0, STH), (STX, STY, STH / 2), mat('estrade', (0.75, 0.15, 0.2), 0.7), bevel=0.1)
box('P_estm', (1.4, 2.0, 0.6), (STX + 2.6, STY - 2.5, 0.3), mat('estrade', (0.75, 0.15, 0.2), 0.7), bevel=0.08)
text('P_estT', '10 ANS = 1 POUVOIR', (STX + 2.03, STY, STH / 2), TXT_G, 0.38, rot=(PI / 2, 0, PI / 2))
for sy in (-1, 1):
    cyl('P_archp', 0.18, 7.0, (STX - 1.3, STY + sy * 3.3, 3.5 + STH / 2), GOLD, segs=16)
    sphere('P_archb', 0.32, (STX - 1.3, STY + sy * 3.3, 7.3), GOLD)
box('P_ban', (0.2, 7.0, 1.4), (STX - 1.3, STY, 6.6), mat('banniere', (0.15, 0.35, 0.85), 0.6), bevel=0.05)
text('P_banT', 'SUPER-POUVOIRS', (STX - 1.18, STY, 6.6), TXT_G, 0.7, rot=(PI / 2, 0, PI / 2))
cyl('P_ped', 0.5, 1.2, (STX + 0.5, STY, STH + 0.6), WHITE, segs=24)
REGLE = panneau('P_regle', "RÈGLE N°1\nTON POUVOIR,\nC'EST POUR LA VIE !\nPAS D'ÉCHANGE\nPAS DE RETOUR", (-2.6, 33.2, 6.2), (5.0, 0.18, 3.6), (1, 0.97, 0.85), 0.42, TXT_R, rotz=PI / 2 - 0.5)

# --- l'école (façade x = -9.5) et la banderole de la fête
box('P_ecole', (9, 14, 8.5), (-14, -10, 4.25), mat('ecole', (1.0, 0.88, 0.62), 0.75), bevel=0.15)
roof('P_ecolet', 9.8, 14.8, 3.0, (-14, -10, 8.5), mat('ecolet', (0.8, 0.25, 0.2), 0.6))
box('P_ecoleb', (0.25, 8, 1.4), (-9.4, -10, 7.2), mat('ecoleb', (0.15, 0.4, 0.8), 0.6), bevel=0.05)
text('P_ecoleT', 'ÉCOLE', (-9.25, -10, 7.2), TXT_W, 1.0, rot=(PI / 2, 0, PI / 2))
for yy in (-15, -12.5, -7.5, -5): box('P_ew', (0.25, 1.6, 1.8), (-9.45, yy, 3.0), mat('vitre', (0.65, 0.85, 1.0), 0.15, (0.5, 0.7, 0.9), 0.3), bevel=0.04)
box('P_edoor', (0.25, 2.0, 3.0), (-9.45, -10, 1.5), mat('eporte', (0.2, 0.5, 0.8), 0.5), bevel=0.06)
FB = -18.0
for sx in (-1, 1): cyl('P_fetep', 0.15, 8.0, (sx * 7.4, FB, 4.0), WHITE, segs=12)
box('P_feteb', (14.6, 0.2, 1.6), (0, FB, 7.2), mat('feteb', (0.95, 0.25, 0.45), 0.6), bevel=0.05)
for dy, rz in ((-0.12, 0.0), (0.12, PI)): text('P_feteT', "FÊTE DE L'ÉCOLE", (0, FB + dy, 7.2), TXT_W, 0.95, rot=(PI / 2, 0, rz))
BAL = [mat('ballon%d' % k, cc, 0.3) for k, cc in enumerate(((1, 0.25, 0.3), (0.25, 0.6, 1), (1, 0.85, 0.2), (0.4, 0.9, 0.4)))]
for k in range(8): sphere('P_fbal', 0.55, (-7.4 + (k % 2) * 14.8, FB - 0.5 + 0.35 * k, 8.4 + 0.4 * (k % 3)), BAL[k % 4], scale=(1, 1, 1.2))

# --- la boulangerie (façade x = 9.5, y -14..-6) : comptoir dehors
box('P_boul', (8, 9, 8), (13.5, -10, 4), mat('boul', (1.0, 0.82, 0.55), 0.75), bevel=0.15)
roof('P_boult', 8.8, 9.8, 2.6, (13.5, -10, 8), mat('boult', (0.6, 0.25, 0.15), 0.6))
box('P_boulb', (0.3, 7.5, 1.3), (9.4, -10, 6.4), mat('boulb', (0.45, 0.22, 0.1), 0.6), bevel=0.05)
text('P_boulT', 'BOULANGERIE', (9.22, -10, 6.4), TXT_G, 0.8, rot=(PI / 2, 0, -PI / 2))
for k in range(6): box('P_store', (1.8, 1.45, 0.15), (8.7, -13.6 + k * 1.45, 5.2), mat('store%d' % (k % 2), ((0.9, 0.2, 0.2), (0.98, 0.98, 0.98))[k % 2], 0.6), rot=(0, -0.35, 0), bevel=0.02)
CTX = 7.6; CTH = 1.9
box('P_ctr', (1.4, 5.0, CTH), (CTX, -10, CTH / 2 + ZW), mat('comptoir', (0.75, 0.5, 0.3), 0.6), bevel=0.08)
box('P_ctrt', (1.7, 5.4, 0.2), (CTX, -10, CTH + ZW + 0.1), WHITE, bevel=0.05)
BREAD = mat('pain', (0.9, 0.6, 0.25), 0.6)
def croissant(name, loc, rz=0.0):
    e = empty(name, loc, rot=(0, 0, rz))
    for k in range(5):
        a = -0.9 + 0.45 * k; sphere(name + '_c', 0.17 - 0.03 * abs(k - 2), (0.4 * math.sin(a), 0.4 * math.cos(a) - 0.3, 0), BREAD, e, scale=(1, 1, 0.8))
    return e
CRO = [croissant('P_cro%d' % k, (CTX, -11.5 + 1.5 * k, CTH + ZW + 0.35), PI / 2) for k in range(3)]

# --- la piscine (x 12..21, y 7..17) + pelouse
PX0, PX1, PY0, PY1 = 12.0, 21.0, 7.0, 17.0
for (sx_, sy_, cx, cy) in (((PX1 - PX0), 0.6, (PX0 + PX1) / 2, PY0), ((PX1 - PX0), 0.6, (PX0 + PX1) / 2, PY1), (0.6, (PY1 - PY0), PX0, (PY0 + PY1) / 2), (0.6, (PY1 - PY0), PX1, (PY0 + PY1) / 2)):
    box('P_pbord', (sx_, sy_, 1.0), (cx, cy, 0.5), WHITE, bevel=0.1)
box('P_eau', (PX1 - PX0 - 0.6, PY1 - PY0 - 0.6, 0.8), ((PX0 + PX1) / 2, (PY0 + PY1) / 2, 0.45), mat('eau', (0.15, 0.6, 0.95), 0.05, (0.1, 0.45, 0.8), 0.3), bevel=0)
for k in range(3): torus('P_bouee', 0.55, 0.2, (14.5 + 2.6 * k, 10 + 3 * (k % 2), 0.9), mat('bouee%d' % k, ((1, 0.3, 0.3), (1, 0.85, 0.2), (0.3, 0.8, 0.4))[k], 0.4))
PISC = panneau('P_pisc', 'PISCINE', (16.5, PY0 - 0.8, 3.0), (3.4, 0.15, 1.0), (0.2, 0.55, 0.95), 0.6, TXT_W)
box('P_parking', (6, 14, 0.08), (8.5, 12, 0.05), mat('parking', (0.32, 0.33, 0.36), 0.85), bevel=0)
LAWN = (16.5, 24.0)

# --- le banc
BNX, BNY = 6.4, 0.0
BENCH = empty('P_banc', (BNX, BNY, ZW))
WOOD = mat('bois', (0.75, 0.48, 0.25), 0.7)
box('P_bseat', (1.3, 4.0, 0.25), (0, 0, 1.05), WOOD, BENCH); box('P_bback', (0.2, 4.0, 1.0), (0.6, 0, 1.7), WOOD, BENCH)
for sy in (-1.6, 1.6): box('P_bleg', (1.0, 0.2, 1.0), (0, sy, 0.5), mat('fer', (0.2, 0.2, 0.22), 0.5), BENCH)

# ------------------------------------------------------------------ accessoires
def boite(name, loc, parent=None, sc_=1.0, rotz=0.0):
    e = empty(name, loc, parent, rot=(0, 0, rotz)); e.scale = (sc_,) * 3
    box(name + '_b', (1.2, 1.2, 0.9), (0, 0, 0.45), GOLD, e, bevel=0.08)
    box(name + '_r1', (0.25, 1.24, 0.92), (0, 0, 0.45), RED, e, bevel=0.03); box(name + '_r2', (1.24, 0.25, 0.92), (0, 0, 0.45), RED, e, bevel=0.03)
    lid = empty(name + '_lid', (0, 0.62, 0.9), e)
    box(name + '_l', (1.32, 1.32, 0.25), (0, -0.62, 0.12), GOLD, lid, bevel=0.08)
    sphere(name + '_bow', 0.22, (0, -0.62, 0.32), RED, lid, scale=(1.6, 0.8, 0.8))
    gl = empty(name + '_gle', (0, 0, 0.85), e); sphere(name + '_gl', 0.3, (0, 0, 0), mat('lueur', (1, 0.95, 0.6), 0.3, (1, 0.85, 0.4), 5.0), gl)
    interp('CONSTANT'); key(gl, 1, scale=(0, 0, 0)); key(lid, 1, rot=(0, 0, 0)); interp('BEZIER')
    return {'e': e, 'lid': lid, 'gl': gl}
def ouvre(bx, t, close=None):
    interp('BEZIER'); fk(bx['lid'], t, rot=(0, 0, 0)); fk(bx['lid'], t + 0.3, rot=(-1.95, 0, 0))
    interp('CONSTANT'); fk(bx['gl'], t + 0.08, scale=(1, 1, 1)); interp('BEZIER')
    if close: interp('CONSTANT'); fk(bx['lid'], close, rot=(0, 0, 0)); fk(bx['gl'], close, scale=(0, 0, 0)); interp('BEZIER')
STARM = mat('etoile', (1, 0.95, 0.4), 0.3, (1, 0.85, 0.3), 8.0)
def eclat(name, loc, t, n=16, r=1.8, m=None):
    rnd = random.Random(hash(name) % 997)
    for k in range(n):
        a = rnd.uniform(0, 2 * PI); b = rnd.uniform(0.2, 1.3)
        rr = rnd.uniform(0.07, 0.13); o = sphere(name, rr, loc, m or STARM, seg=8, ring=6); FXT.append((t, t + 1.0))
        p1 = (loc[0] + r * math.cos(a) * math.cos(b), loc[1] + r * math.sin(a) * math.cos(b), loc[2] + r * math.sin(b) + 0.4)
        interp('CONSTANT'); key(o, 1, scale=(0, 0, 0)); fk(o, t, scale=(rr,) * 3, loc=loc); interp('BEZIER')
        fk(o, t + 0.6, loc=p1); interp('CONSTANT'); fk(o, t + 0.65 + 0.3 * rnd.random(), scale=(0, 0, 0)); interp('BEZIER')
PUFF = mat('fumee', (0.97, 0.97, 1.0), 0.9, (1, 1, 1), 0.4)
def pouf(name, loc, t, r=1.0, m=None):
    rnd = random.Random(hash(name) % 991)
    for k in range(8):
        a = k * 2 * PI / 8
        rr = rnd.uniform(0.5, 0.8) * r; FXT.append((t, t + 0.7)); o = sphere(name, rr, (loc[0] + math.cos(a) * 0.8 * r, loc[1] + rnd.uniform(-0.4, 0.4) * r, loc[2] + math.sin(a) * 0.6 * r), m or PUFF, seg=14, ring=8)
        interp('CONSTANT'); key(o, 1, scale=(0, 0, 0)); interp('BEZIER'); fk(o, t, scale=(0.1 * rr,) * 3); fk(o, t + 0.25, scale=(1.2 * rr,) * 3)
        fk(o, t + 0.6, scale=(0.3 * rr,) * 3); interp('CONSTANT'); fk(o, t + 0.62, scale=(0, 0, 0)); interp('BEZIER')
PIGG = mat('pigeon', (0.62, 0.65, 0.72), 0.7); PIGD = mat('pigeond', (0.38, 0.42, 0.5), 0.7)
PIGN = mat('pigeonc', (0.35, 0.65, 0.6), 0.4); BEAK = mat('bec', (1.0, 0.65, 0.2), 0.5)
EYEW = mat('oeilb', (1, 1, 1), 0.3); EYEK = mat('oeiln', (0.02, 0.02, 0.02), 0.2)
def pigeon(name, loc, rotz=0.0, s_=1.0, parent=None):
    """Pigeon dessin animé (face -Y), ~1.2 de haut à s_=1. Renvoie (racine, [aile G, aile D], tête)."""
    e = empty(name, loc, parent, rot=(0, 0, rotz)); e.scale = (s_,) * 3
    sphere(name + '_b', 0.5, (0, 0.05, 0.55), PIGG, e, scale=(0.85, 1.15, 0.9))
    sphere(name + '_cou', 0.32, (0, -0.32, 0.85), PIGN, e, scale=(1, 0.9, 1))
    hd = empty(name + '_hd', (0, -0.42, 1.12), e)
    sphere(name + '_h', 0.3, (0, 0, 0), PIGG, hd)
    sphere(name + '_bec', 0.11, (0, -0.32, -0.05), BEAK, hd, scale=(0.8, 1.6, 0.7))
    for sx in (-1, 1):
        sphere(name + '_ew', 0.11, (sx * 0.15, -0.22, 0.08), EYEW, hd)
        sphere(name + '_ek', 0.06, (sx * 0.17, -0.3, 0.08), EYEK, hd)
    sphere(name + '_queue', 0.3, (0, 0.62, 0.55), PIGD, e, scale=(0.9, 1.2, 0.3), rot=(0.4, 0, 0))
    W = []
    for sx in (-1, 1):
        w = empty(name + '_aile%d' % sx, (sx * 0.38, 0.05, 0.75), e)
        sphere(name + '_ai', 0.42, (sx * 0.3, 0.05, 0), PIGD, w, scale=(1.0, 1.1, 0.2)); W.append(w)
    for sx in (-1, 1): capsule(name + '_patte', 0.05, 0.25, (sx * 0.18, 0, 0.25), BEAK, e)
    return e, W, hd
def flap(W, t0, t1, amp=1.0, step=2, ph=0):
    interp('LINEAR')
    for i, f_ in enumerate(range(F(t0), F(t1) + 1, step)):
        a = amp if (i + ph) % 2 else -0.5 * amp
        key(W[0], f_, rot=(0, -a, 0)); key(W[1], f_, rot=(0, a, 0))
    interp('BEZIER'); key(W[0], F(t1) + step + 1, rot=(0, 0, 0)); key(W[1], F(t1) + step + 1, rot=(0, 0, 0))
def hoche(hd, t0, t1, step=5, amp=0.3):
    interp('BEZIER')
    for i, f_ in enumerate(range(F(t0), F(t1), step)): key(hd, f_, rot=(amp * (i % 2), 0, 0))
    key(hd, F(t1), rot=(0, 0, 0))

# ------------------------------------------------------------------ personnages
def lunettes(c):
    G = mat('lunettes', (0.1, 0.1, 0.12), 0.4)
    for sx in (-1, 1): torus(c['name'] + '_lun', 0.24, 0.04, (sx * 0.31, -0.74, 0.1), G, c['hd'], rot=(PI / 2, 0, 0))
    box(c['name'] + '_pont', (0.18, 0.05, 0.05), (0, -0.78, 0.14), G, c['hd'], bevel=0.01)
def bandeau(c): torus(c['name'] + '_band', 0.8, 0.09, (0, 0.02, 0.38), WHITE, c['hd'], scale=(1, 0.97, 1))
def cape(c):
    cp = empty(c['name'] + '_capep', (0, 0.45, 1.05), c['torso']); c['cape'] = cp
    box(c['name'] + '_cape', (1.3, 0.06, 1.7), (0, 0.06, -0.8), mat('cape', (0.9, 0.12, 0.2), 0.6), cp, rot=(0.1, 0, 0), bevel=0.03)
def toque(c):
    cyl(c['name'] + '_toq', 0.55, 0.8, (0, 0, 0.95), WHITE, c['hd'], segs=24); sphere(c['name'] + '_toq2', 0.7, (0, 0, 1.45), WHITE, c['hd'], scale=(1, 1, 0.65))
def moustache(col):
    def f(c):
        M = mat(c['name'] + '_mous', col, 0.6)
        for sx in (-1, 1): sphere(c['name'] + '_mo', 0.16, (sx * 0.15, -0.8, -0.2), M, c['hd'], scale=(1.3, 0.6, 0.6), rot=(0, sx * 0.3, 0))
    return f
def echarpe(c):
    for k, cc in enumerate(((0.1, 0.25, 0.8), (0.97, 0.97, 0.97), (0.85, 0.1, 0.12))):
        box(c['name'] + '_ech%d' % k, (0.2, 0.08, 1.5), (-0.2 + k * 0.17, -0.55, 0.6), mat('ech%d' % k, cc, 0.6), c['torso'], rot=(0, 0.6, 0), bevel=0.02)

YA = reg(character('P_ya', (0.45, 0.28, 0.17), (0.98, 0.65, 0.12), (0.1, 0.45, 0.5), hairstyle='afro', shoes=(1, 0.5, 0.1), eyes=(0.3, 0.18, 0.08), loc=FAR, extras=(lunettes,)))
KA = reg(character('P_ka', (0.8, 0.58, 0.4), (0.9, 0.15, 0.15), (0.12, 0.15, 0.35), hairstyle='spiky', shoes=(0.1, 0.1, 0.12), loc=FAR, extras=(bandeau,)))
SA = reg(character('P_sa', (0.98, 0.8, 0.66), (1.0, 0.45, 0.7), (0.5, 0.3, 0.85), hair=(0.95, 0.75, 0.3), hairstyle='pigtails', eyes=(0.2, 0.5, 0.85), loc=FAR, extras=(cape,)))
BO = reg(character('P_bo', (0.95, 0.76, 0.6), (0.97, 0.97, 0.97), (0.3, 0.3, 0.4), hairstyle='short', hair=(0.35, 0.2, 0.1), loc=FAR, scale=1.25, extras=(toque, moustache((0.35, 0.2, 0.1)))))
MA = reg(character('P_ma', (0.95, 0.76, 0.6), (0.12, 0.15, 0.3), (0.12, 0.15, 0.3), hairstyle='short', hair=(0.6, 0.6, 0.63), loc=FAR, scale=1.25, extras=(moustache((0.55, 0.55, 0.58)), echarpe)))
for c in ALLC: interp('CONSTANT'); key(c['root'], 1, loc=FAR); interp('BEZIER')
SKINS = [(0.95, 0.72, 0.52), (0.55, 0.36, 0.22), (0.98, 0.82, 0.66), (0.36, 0.22, 0.13), (0.86, 0.64, 0.45)]
SHIRTS = [(0.2, 0.6, 0.95), (0.3, 0.75, 0.35), (0.95, 0.4, 0.6), (0.6, 0.4, 0.9), (0.95, 0.55, 0.15), (0.2, 0.75, 0.75)]
HAIRS = ['short', 'curly', 'ponytail', 'bob', 'spiky', 'bun', 'swoop', 'long']
HCOL = [(0.08, 0.05, 0.03), (0.4, 0.2, 0.08), (0.9, 0.7, 0.3), (0.15, 0.08, 0.04), (0.6, 0.25, 0.1)]
def gens(name, k, loc=FAR, rotz=0.0, scale=0.95):
    c = reg(character(name, SKINS[k % 5], SHIRTS[k % 6], ((0.2, 0.22, 0.35), (0.35, 0.25, 0.2), (0.9, 0.9, 0.92))[k % 3], hair=HCOL[k % 5],
                      hairstyle=HAIRS[k % 8], eyes=((0.35, 0.2, 0.08), (0.2, 0.45, 0.8), (0.25, 0.5, 0.3))[k % 3], loc=loc, rotz=rotz, scale=scale))
    return c

# --- Roger
ROG, ROGW, ROGH = pigeon('P_rog', FAR, 0.0, 1.0)
box('P_rognoeud', (0.42, 0.12, 0.2), (0, -0.52, 0.72), mat('noeud', (0.15, 0.35, 0.95), 0.4), ROG, bevel=0.05)
interp('CONSTANT'); key(ROG, 1, loc=FAR); interp('BEZIER')
def rog_at(t, p, rz): interp('CONSTANT'); fk(ROG, t, loc=p, rot=(0, 0, rz)); interp('BEZIER')

# ================================================================== l'histoire
# --- 0. accroche : Yanis tient la boîte dorée ouverte, Roger en sort (sur la place)
PY0 = (-1.0, 22.5, 0.14); RY0 = face_to(PY0[:2], (8.0, 21.0))
tp(YA, 0.0, PY0, RY0); SE(YA, 0, 'happy')
BXH = boite('P_bxh', (0, -0.8, 0.7), YA['torso'], 0.6)
hide_at(BXH['e'], [(0, s(1))])
hold_pose(YA, 0.0, armL=(-1.3, 0, -0.35), armR=(-1.3, 0, 0.35)); hold_pose(YA, s(1), armL=(0, 0, 0), armR=(0, 0, 0))
ouvre(BXH, 0.3)
eclat('P_ecl0', (PY0[0] + 0.6, PY0[1] - 0.2, 2.2), 0.35, 18, 1.6)
PB0 = (PY0[0] + 0.55, PY0[1] - 0.15, 1.9)
rog_at(0.0, PB0, RY0); interp('CONSTANT'); key(ROG, 1, scale=(0, 0, 0)); fk(ROG, 0.35, scale=(0.75,) * 3); interp('BEZIER')
PR0 = (PY0[0] + 1.6, PY0[1] - 1.6, 4.0)
fk(ROG, 0.4, loc=PB0); fk(ROG, 1.1, loc=(PB0[0] + 0.5, PB0[1] - 0.4, 3.6)); fk(ROG, 1.9, loc=PR0); fk(ROG, s(1) - 0.1, loc=(PR0[0], PR0[1], PR0[2] + 0.15))
flap(ROGW, 0.35, 2.0); hoche(ROGH, 2.0, s(1) - 0.1)
parle(YA, 0.05, s(1) - 0.15); regarde(YA, 1.3, 0.35, -0.5); regarde(YA, 2.4, 0.0, 0.0)
rog_at(s(1), FAR, 0.0)
tp(YA, s(1), FAR, 0.0)

# --- 1. le maire ouvre la boîte sur l'estrade, flash ; Sarah reçoit son pouvoir
PMA = (STX - 0.6, STY - 1.8, STH); tp(MA, s(1), PMA, PI / 2); SE(MA, s(1), 'smile')
parle(MA, s(1) + 0.1, wt('flash', s(1)) - 0.3); pose(MA, s(1) + 0.2, wt('flash', s(1)) - 0.3, armR=(-1.6, 0, 0.5))
BXE = boite('P_bxe', (STX + 0.5, STY, STH + 1.2), None, 1.0, PI / 2)
TFL = wt('flash', s(1)); ouvre(BXE, TFL - 0.45, close=s(2))
eclat('P_eclE', (STX + 0.5, STY, STH + 2.4), TFL - 0.3, 24, 2.4)
FLASH = bpy.data.lights.new('flash', 'POINT'); FLASH.shadow_soft_size = 1.0; FLASH.color = (1, 0.9, 0.6)
FLO = bpy.data.objects.new('flash', FLASH); sc.collection.objects.link(FLO); FLO.location = (STX + 2.5, STY, 5.0)
for tt, ee in ((0.0, 0), (TFL - 0.35, 0), (TFL - 0.2, 12000), (TFL + 0.45, 0)): FLASH.energy = ee; FLASH.keyframe_insert('energy', frame=F(tt))
PSE = (STX - 0.3, STY + 1.6, STH)
tp(SA, s(1), PSE, PI / 2); SE(SA, s(1), 'happy'); pose(SA, TFL + 0.1, s(2) - 0.05, armL=(-3.0, 0, 0.2), armR=(-3.0, 0, -0.2), back=False)
interp('BEZIER'); fk(SA['root'], TFL + 0.1, loc=PSE); fk(SA['root'], s(2) - 0.05, loc=(PSE[0], PSE[1], PSE[2] + 1.4))
CROWD = []
spots = [(-3.0, 21.0), (-3.2, 23.5), (-3.4, 28.5), (-3.0, 31.0), (-1.5, 25.0), (-1.4, 27.5), (-1.6, 30.0), (-2.0, 19.5), (-4.6, 32.6)]
for k, (x, y) in enumerate(spots):
    p_ = (x, y, 0.14); c_ = gens('P_cr%d' % k, k, FAR, 0.0, scale=random.choice((0.85, 0.95, 1.2))); CROWD.append(c_)
    tp(c_, s(1), p_, face_to(p_[:2], (STX, STY))); SE(c_, s(1), 'smile'); SE(c_, TFL, 'happy'); applaudit(c_, TFL + 0.1 + 0.04 * k, s(2) - 0.1)
    tp(c_, s(2), FAR, 0.0)

# --- 2-3. Karim : super-force, il soulève le bus avec un doigt (devant l'école)
PKA = (-4.0, -6.0, 0.06); RKA = face_to(PKA[:2], (6.0, -9.0))
tp(KA, s(2), PKA, RKA); SE(KA, s(2), 'smug'); parle(KA, s(2) + 0.1, s(3) - 0.2)
pose(KA, s(2) + 0.1, s(3) - 0.15, armL=(0, 1.4, 0.6), armR=(0, -1.4, -0.6))
interp('BEZIER')
for i, f_ in enumerate(range(F(s(2) + 0.5), F(s(3) - 0.2), 7)): key(KA['armL'], f_, rot=(0, 1.4, 0.6 + 0.35 * (i % 2))); key(KA['armR'], f_, rot=(0, -1.4, -0.6 - 0.35 * (i % 2)))
hold_pose(KA, s(3) - 0.04, armR=(-3.05, 0, 0.05)); hold_pose(KA, s(4), armR=(0, 0, 0))
SE(KA, s(3) + 0.6, 'happy'); regarde(KA, s(3) + 0.2, 0.5, 0.0)
tp(KA, s(4), FAR, 0.0)

# --- le bus scolaire (creux, la classe dedans)
BUSY = mat('busj', (1.0, 0.75, 0.1), 0.5); BUSK = mat('busn', (0.1, 0.1, 0.12), 0.5); WINB = mat('vitreb', (0.7, 0.88, 1.0), 0.1)
BUS = empty('P_bus', FAR)
box('P_busfl', (3.0, 9.6, 0.3), (0, 0, 0.9), BUSK, BUS, bevel=0.05)
box('P_busrf', (3.1, 9.8, 0.3), (0, 0, 3.6), BUSY, BUS, bevel=0.15)
for sx in (-1, 1):
    box('P_bussd', (0.14, 9.6, 1.5), (sx * 1.48, 0, 1.75), BUSY, BUS, bevel=0.05)
    for k in range(6): box('P_buspl', (0.14, 0.24, 1.1), (sx * 1.48, -4.3 + 1.72 * k, 3.0), BUSY, BUS, bevel=0.03)
    box('P_busst', (0.16, 9.6, 0.16), (sx * 1.5, 0, 2.45), BUSK, BUS, bevel=0.02)
    text('P_bust', 'ÉCOLE', (sx * 1.57, 0.5, 1.7), TXT_K, 0.6, BUS, rot=(PI / 2, 0, sx * PI / 2))
    for sy in (-3.2, 3.1):
        cyl('P_buswh', 0.68, 0.45, (sx * 1.35, sy, 0.68), BUSK, BUS, rot=(0, PI / 2, 0), segs=24)
        cyl('P_bushub', 0.3, 0.47, (sx * 1.36, sy, 0.68), mat('jante', (0.85, 0.85, 0.88), 0.4), BUS, rot=(0, PI / 2, 0), segs=16)
box('P_busfr', (3.0, 0.16, 1.5), (0, -4.82, 1.75), BUSY, BUS, bevel=0.05)
box('P_busfw', (2.6, 0.12, 1.0), (0, -4.83, 3.0), WINB, BUS, bevel=0.05)
box('P_busbk', (3.0, 0.16, 2.8), (0, 4.82, 2.2), BUSY, BUS, bevel=0.05)
for sx in (-1, 1):
    sphere('P_busph', 0.25, (sx * 1.0, -4.9, 1.6), mat('phare', (1, 1, 0.85), 0.3, (1, 1, 0.8), 3.0), BUS)
    sphere('P_buspr', 0.2, (sx * 1.0, 4.9, 1.6), mat('phr', (0.9, 0.1, 0.1), 0.3, (1, 0.1, 0.1), 2.0), BUS)
BUSKIDS = []
for k in range(8):
    side = -1 if k % 2 == 0 else 1; row = k // 2
    c_ = gens('P_bk%d' % k, k + 3, (0, 0, 0), 0.0, scale=0.55); c_['root'].parent = BUS
    interp('CONSTANT'); key(c_['root'], 1, loc=(side * 0.7, -3.0 + 2.0 * row, 1.05), rot=(0, 0, side * PI / 2)); interp('BEZIER')
    SE(c_, 0, 'happy'); BUSKIDS.append(c_)
# chemin du bus : (temps, x, y, z, rotz)
TK = s(3); FING = (PKA[0], PKA[1], 0.0)
HF = Vector(FING) + Vector((0, 0, 0))
# position du doigt de Karim levé : épaule (0.6, 0, 2.33) + bras 1.25 vers le haut
FX, FY = PKA[0] + 0.6 * math.cos(RKA), PKA[1] + 0.6 * math.sin(RKA); FZ = 2.33 + 1.3
TCRAC = wt('crac', s(14))
BP = [(0.0, *FAR, 0.0), (TK - 0.05, *FAR, 0.0), (TK - 0.03, FX, FY, FZ - 0.8, RKA + PI / 2), (TK + 0.7, FX, FY, FZ - 0.5, RKA + PI / 2),
      (s(4) - 0.03, FX, FY, FZ - 0.6, RKA + PI / 2), (s(4), *FAR, 0.0), (s(13) - 0.03, *FAR, 0.0),
      (s(13), 2.2, 75.0, 0.06, 0.0), (TCRAC, 2.2, 75.0, 0.06, 0.0), (s(16), 2.2, 74.6, 0.06, 0.0), (s(17), 2.2, 66.0, 0.06, 0.0),
      (s(18), 2.2, 54.0, 0.06, 0.0), (s(19), 2.2, 42.0, 0.06, 0.0), (s(21), 2.2, 26.0, 0.06, 0.0), (s(22), 2.6, 18.0, 0.06, 0.15),
      (s(23), 5.2, 12.6, 0.06, PI / 2 - 0.4), (s(24), 7.2, 12.0, 0.06, PI / 2), (s(26), 8.2, 12.0, 0.06, PI / 2)]
TSOUL = wt('soulevé', s(26))
BP += [(TSOUL - 0.6, 9.0, 12.0, 2.0, PI / 2), (TSOUL + 0.8, 16.5, 12.0, 6.5, PI / 2), (s(27), 16.6, 13.0, 7.0, PI / 2),
       (s(27) + 1.4, 16.5, 20.5, 3.5, PI / 2), (s(28) - 0.2, LAWN[0], LAWN[1], 0.06, PI / 2), (END, LAWN[0], LAWN[1], 0.06, PI / 2)]
def busp(t):
    for a_, b_ in zip(BP, BP[1:]):
        if a_[0] <= t <= b_[0]:
            u = 0 if b_[0] == a_[0] else (t - a_[0]) / (b_[0] - a_[0]); return tuple(a_[i] + (b_[i] - a_[i]) * u for i in range(1, 5))
    return BP[-1][1:]
prev = None
for (t, x, y, z, rz) in BP:
    if prev is not None and (abs(prev[1] - x) > 50 or abs(prev[2] - y) > 50):
        interp('CONSTANT'); fk(BUS, prev[0], loc=prev[1:4], rot=(0, 0, prev[4]))
    interp('LINEAR'); fk(BUS, t, loc=(x, y, z), rot=(0, 0, rz)); prev = (t, x, y, z, rz)
interp('BEZIER')
# le bus tremble sur le « crac », penche au bord de la piscine
interp('LINEAR'); fk(BUS, TCRAC + 0.1, rot=(0.05, 0.03, 0)); fk(BUS, TCRAC + 0.25, rot=(0, 0, 0)); interp('BEZIER')
for k, c_ in enumerate(BUSKIDS):
    interp('BEZIER')
    for i, f_ in enumerate(range(F(s(13)) + 2 * k, F(TCRAC), 6)): key(c_['armR'], f_, rot=(-2.6, 0, -0.3 + 0.5 * (i % 2)))
    key(c_['armR'], F(TCRAC) + 3, rot=(0, 0, 0))
    SE(c_, TCRAC, 'scared'); SE(c_, s(27), 'happy')
    pose(c_, s(27) + 0.05 * k, s(28) + 0.8, armL=(-3.0, 0, -0.3), armR=(-3.0, 0, 0.3))

# --- 4. Sarah vole plus haut que la tour
def vole(c, t0, t1, p0, p1, tilt=1.2):
    rz = face_to(p0[:2], p1[:2]); tp(c, t0, p0, rz, tilt); interp('LINEAR'); fk(c['root'], t1, loc=p1, rot=(tilt, 0, rz))
    hold_pose(c, t0, armL=(-3.0, 0, -0.15), armR=(-3.0, 0, 0.15)); hold_pose(c, t1 + 0.02, armL=(0, 0, 0), armR=(0, 0, 0))
    interp('BEZIER')
    for i, f_ in enumerate(range(F(t0), F(t1), 5)): key(c['cape'], f_, rot=(1.0 + 0.3 * (i % 2), 0, 0))
    interp('CONSTANT'); fk(c['cape'], t1 + 0.02, rot=(0, 0, 0)); interp('BEZIER')
    tp(c, t1 + 0.02, FAR, 0.0)
tp(SA, s(2), FAR, 0.0)
vole(SA, s(4), s(5) - 0.02, (-20.0, 22.0, 17.0), (-8.0, 27.0, 21.0)); SE(SA, s(4), 'happy')

# --- 5. le boulanger cuit ses croissants avec des yeux laser
PBO = (CTX + 1.4, -10.0, ZW); RBO = -PI / 2
tp(BO, s(5), PBO, RBO); SE(BO, s(5), 'determined')
LASER = mat('laser', (1, 0.15, 0.1), 0.3, (1, 0.1, 0.05), 40.0)
def rayon(name, p0, p1, spans, r=0.06):
    v = Vector(p1) - Vector(p0)
    o = cyl(name, r, v.length, tuple((Vector(p0) + Vector(p1)) / 2), LASER, segs=10)
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = v.to_track_quat('Z', 'Y'); hide_at(o, spans); return o
EYEZ = ZW + (1.25 + 1.38 + 0.82 + 0.08) * 1.25
EYES = [(PBO[0] - 0.75 * 1.25, PBO[1] + sx * 0.4, EYEZ) for sx in (-1, 1)]
TL5 = wt('laser', s(5))
for k, e_ in enumerate(EYES): rayon('P_las%d' % k, e_, (CTX, -10.0 + (k - 0.5) * 0.5, CTH + ZW + 0.4), [(TL5 - 0.9, s(6))])
pouf('P_crofum', (CTX, -10.0, CTH + ZW + 0.8), TL5 - 0.2, 0.5)
eclat('P_croecl', (CTX, -10.0, CTH + ZW + 0.5), TL5 - 0.5, 12, 1.0)
SE(BO, s(6) - 0.4, 'happy')
tp(BO, s(6), FAR, 0.0)

# --- 6-7. la règle : le maire montre le panneau, le doigt qui gronde
tp(MA, s(2), FAR, 0.0)
PMR = (-3.2, 29.5, 0.14); tp(MA, s(6), PMR, face_to(PMR[:2], (6.0, 27.0))); SE(MA, s(6), 'determined')
parle(MA, s(6) + 0.1, s(8) - 0.2); pose(MA, s(6) + 0.1, s(7) - 0.1, armL=(-1.9, 0, -0.8)); doigt(MA, s(7), s(8) - 0.15)
hide_at(REGLE, [(0, END + 1)])

# --- 8-10. le tour de Yanis : la carte « parler aux pigeons », les rires, la pancarte
PYE = (STX - 0.3, STY + 1.6, STH)
tp(YA, s(8), PYE, PI / 2); SE(YA, s(8), 'happy')
tp(MA, s(8), PMA, PI / 2); SE(MA, s(8), 'smile')
TOUV = wt('ouvert', s(8)); TLU = wt('lu', s(8))
pose(MA, s(8) + 0.2, TOUV - 0.05, armR=(-1.5, 0, 0.6))
ouvre(BXE, TOUV - 0.1, close=s(10))
CARD = empty('P_card', (0, -1.0, 1.4), MA['torso'])
box('P_cardb', (1.8, 0.05, 0.9), (0, 0, 0), WHITE, CARD, bevel=0.03)
text('P_cardt', 'PARLER AUX\nPIGEONS', (0, -0.04, 0), TXT_K, 0.27, CARD)
hide_at(CARD, [(TOUV + 0.35, s(10))])
pose(MA, TOUV + 0.35, s(10) - 0.1, armL=(-1.5, 0, -0.35), armR=(-1.5, 0, 0.35))
parle(MA, TLU - 0.2, s(9) - 0.1); SE(MA, s(9), 'laugh')
SE(YA, TLU + 0.3, 'worried'); SE(YA, s(9), 'sad'); regarde(YA, s(9), -0.3, 0.0)
rog_at(TLU - 0.05, (STX + 0.5, STY, STH + 1.6), PI / 2); interp('BEZIER'); fk(ROG, TLU + 0.4, loc=(STX + 0.5, STY, STH + 2.6)); flap(ROGW, TLU, TLU + 0.8); hoche(ROGH, TLU + 0.8, s(10))
interp('CONSTANT'); fk(ROG, TLU - 0.05, scale=(0.9,) * 3); interp('BEZIER')
rog_at(s(10), FAR, 0.0)
for k, c_ in enumerate(CROWD):
    p_ = spots[k]; tp(c_, s(8), (p_[0], p_[1], 0.14), face_to(p_, (STX, STY))); SE(c_, s(8), 'smile')
    rire(c_, s(9) + 0.05 * (k % 3), s(11) - 0.1)
    tp(c_, s(11), FAR, 0.0)
MOQ = []
for k, (x, y) in enumerate(((-2.6, 24.0), (-2.8, 28.0))):
    c_ = gens('P_mq%d' % k, k + 11, FAR, 0.0, 0.9); MOQ.append(c_)
    tp(c_, s(10), (x, y, 0.14), face_to((x, y), PYE[:2])); SE(c_, s(10), 'laugh'); doigt(c_, s(10) + 0.05, s(11) - 0.1, 'armL')
    tp(c_, s(11), FAR, 0.0)
PANC = empty('P_panc', (0, -0.3, 3.2), MOQ[0]['torso'])
box('P_pancb', (3.0, 0.1, 1.0), (0, 0, 0), WHITE, PANC, bevel=0.03)
text('P_panct', 'YANIS LE PIGEON', (0, -0.07, 0), TXT_R, 0.36, PANC)
pose(MOQ[0], s(10), s(11), armR=(-3.0, 0, 0.1), back=False)

# --- 11. sur le banc avec Roger ; Sarah vole au-dessus
PYB = (BNX - 0.2, BNY - 0.8, ZW + 1.15 - 1.25 * 0.1 - 0.05 - 1.05 + 0.15); RYB = -PI / 2
tp(YA, s(11), (BNX - 0.15, BNY - 0.8, ZW + 0.05), RYB); SE(YA, s(11), 'smile')
interp('CONSTANT'); fk(YA['hips'], s(11), loc=(0, 0, 1.25)); fk(YA['legL'], s(11), rot=(-1.5, 0, 0)); fk(YA['legR'], s(11), rot=(-1.5, 0, 0)); interp('BEZIER')
interp('CONSTANT'); fk(YA['root'], s(11), loc=(BNX - 0.15, BNY - 0.8, ZW + 1.2 - 1.25 + 0.05)); interp('BEZIER')
TMOI = wt('moi', s(11)); regarde(YA, TMOI - 0.1, 0.0, -0.8); parle(YA, TMOI + 0.1, s(12) - 0.2); SE(YA, wt('roger', s(11)), 'happy')
pose(YA, TMOI + 0.3, s(12) - 0.3, armR=(-1.2, 0, -0.5))
interp('CONSTANT'); fk(YA['legL'], s(12), rot=(0, 0, 0)); fk(YA['legR'], s(12), rot=(0, 0, 0)); fk(YA['head'], s(12), rot=(0, 0, 0)); interp('BEZIER')
tp(YA, s(12), FAR, 0.0)
rog_at(s(11), (BNX - 0.1, BNY + 0.9, ZW + 1.2), -PI / 2 - 0.5); hoche(ROGH, TMOI + 0.1, s(12) - 0.2, 4, 0.35)
rog_at(s(12), FAR, 0.0)
vole(SA, s(11), TMOI + 0.2, (-15.0, -8.0, 13.0), (18.0, 4.0, 15.0)); SE(SA, s(11), 'smug')

# --- 12. la fête de l'école (enfants avec ballons) ; 13. le bus en haut de la rue
for k in range(6):
    p_ = (-5.8 + (k % 2) * 11.6, -22.0 + 2.2 * k, ZW); c_ = gens('P_fe%d' % k, k + 20, FAR, 0.0, 0.85)
    tp(c_, s(12), p_, face_to(p_[:2], (0, p_[1] + 1))); SE(c_, s(12), 'happy')
    b_ = sphere('P_febal%d' % k, 0.5, (0, 0, 2.2), BAL[k % 4], c_['armR_hand'], scale=(1, 1, 1.2))
    pose(c_, s(12), s(13), armR=(-2.8, 0, 0.2), back=False)
    for i, f_ in enumerate(range(F(s(12)), F(s(13)), 8)): interp('BEZIER'); key(c_['hips'], f_, loc=(0, 0, 1.25 + 0.3 * (i % 2)))
    tp(c_, s(13), FAR, 0.0)
# --- 14-15. crac ! le frein lâche
pouf('P_crac', (3.8, 78.0, 0.9), TCRAC, 0.45)
eclat('P_cracb', (3.6, 78.0, 0.8), TCRAC, 10, 1.2, mat('boulon', (0.75, 0.75, 0.78), 0.4))

# --- 17. Karim veut l'arrêter : il glisse sur ses baskets
TK0, TK1 = s(17), s(18)
interp('CONSTANT'); fk(KA['root'], TK0 - 0.02, loc=FAR); interp('BEZIER')
for t in [TK0 + k * (TK1 - TK0) / 8 for k in range(9)]:
    bx_, by_, bz_, _ = busp(t); interp('LINEAR'); fk(KA['root'], t, loc=(bx_ - 0.3, by_ - 4.95 - 1.2, 0.06), rot=(-0.35, 0, PI))
interp('BEZIER'); tp(KA, TK1 + 0.02, FAR, 0.0)
hold_pose(KA, TK0, armL=(-1.5, 0, -0.1), armR=(-1.5, 0, 0.1), legL=(0.4, 0, 0), legR=(-0.3, 0, 0))
hold_pose(KA, TK1 + 0.02, armL=(0, 0, 0), armR=(0, 0, 0), legL=(0, 0, 0), legR=(0, 0, 0))
SE(KA, TK0, 'determined'); SE(KA, wt('glissait', TK0) - 0.2, 'scared')
for k in range(5):
    t = TK0 + 0.3 + k * 0.4; bx_, by_, bz_, _ = busp(t); pouf('P_kdust%d' % k, (bx_ - 0.3, by_ - 6.6, 0.4), t, 0.45)

# --- 18. Sarah veut l'attraper : le vertige
TS0, TS1 = s(18), s(19)
interp('CONSTANT'); fk(SA['root'], TS0 - 0.02, loc=FAR); interp('BEZIER')
for i, t in enumerate([TS0 + k * (TS1 - TS0) / 6 for k in range(7)]):
    bx_, by_, bz_, _ = busp(t)
    interp('BEZIER'); fk(SA['root'], t, loc=(bx_ + 0.8 * math.sin(i * 1.7), by_ - 2.0, 10.5 + 0.5 * math.cos(i * 1.3)), rot=(0.25 * math.sin(i * 2.1), 0.3 * math.cos(i * 1.9), PI + 0.4 * math.sin(i)))
SE(SA, TS0, 'determined'); TVE = wt('vertige', TS0); SE(SA, wt('mais', TS0) - 0.1, 'scared'); regarde(SA, wt('mais', TS0) - 0.1, -0.6, 0)
pose(SA, TVE - 0.1, TS1, armL=(-2.6, 0, 0.75), armR=(-2.6, 0, -0.75), ease=0.15)
tp(SA, TS1 + 0.02, FAR, 0.0)

# --- 19-20. les lasers du boulanger : la baguette grille
tp(BO, s(19), PBO, RBO); SE(BO, s(19), 'determined')
BAG = empty('P_bag', (0, 0, -0.1), BO['armR_hand'], rot=(PI / 2, 0, 0))
cyl('P_bagb', 0.18, 2.2, (0, 0, 0), BREAD, BAG, segs=16)
BAGB = empty('P_bagbr', (0, 0, -0.1), BO['armR_hand'], rot=(PI / 2, 0, 0))
cyl('P_bagbb', 0.19, 2.2, (0, 0, 0), mat('charbon', (0.06, 0.05, 0.04), 0.9), BAGB, segs=16)
hide_at(BAG, [(s(19), s(19) + 0.6)]); hide_at(BAGB, [(s(19) + 0.6, s(21))])
pose(BO, s(19), s(21), armR=(-1.5, 0, 0.4), ease=0.15)
HB = (PBO[0] - 2.0, PBO[1] + 0.9, ZW + 3.3)
for k, e_ in enumerate(EYES): rayon('P_lasb%d' % k, e_, HB, [(s(19) + 0.1, s(19) + 0.65)])
pouf('P_bagf', HB, s(19) + 0.55, 0.5, mat('fumeeg', (0.4, 0.4, 0.42), 0.9))
SE(BO, s(20), 'worried')
tp(BO, s(21), FAR, 0.0)

# --- 21-22. Yanis appelle Roger ; Roger s'envole
PYR = (10.5, 2.5, ZW); RYR = face_to(PYR[:2], (3.0, 9.0))
tp(YA, s(21), PYR, RYR); SE(YA, s(21), 'determined')
pose(YA, s(21) + 0.05, s(22) - 0.1, armR=(-3.0, 0, 0.2), ease=0.15); parle(YA, s(21) + 0.05, s(23) - 0.15)
SE(YA, s(22), 'happy'); regarde(YA, s(22) + 0.2, 0.5, 0.3)
SE(YA, s(23), 'scared'); regarde(YA, s(23) + 0.1, 0.6, 0.1); SE(YA, s(24), 'surprised'); SE(YA, s(26), 'happy')
pose(YA, s(27) + 0.2, s(28) - 0.2, armL=(-3.0, 0, -0.35), armR=(-3.0, 0, 0.35))
SHL = (PYR[0] + 0.65 * math.cos(RYR), PYR[1] + 0.65 * math.sin(RYR), ZW + 2.85)
rog_at(s(21), SHL, RYR); interp('CONSTANT'); fk(ROG, s(21), scale=(0.55,) * 3); interp('BEZIER'); hoche(ROGH, s(21) + 0.2, s(22) - 0.1, 4, 0.35)
fk(ROG, s(22) + 0.05, loc=SHL); fk(ROG, s(23), loc=(SHL[0] - 2.0, SHL[1] + 5.0, SHL[2] + 9.0)); flap(ROGW, s(22) + 0.05, s(23) + 0.1)
rog_at(s(23) + 0.12, FAR, 0.0)

# --- 23-27. le ciel devient gris : mille, dix mille pigeons ; ils soulèvent le bus
import bmesh
PIGL = mat('pigeonl', (0.45, 0.48, 0.55), 0.8)
def nuee(name, n, radii, seed=0):
    rnd = random.Random(seed); bm = bmesh.new()
    for k in range(n):
        while True:
            u = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
            if u.length <= 1: break
        p = Vector((u.x * radii[0], u.y * radii[1], u.z * radii[2])); M_ = Matrix.Translation(p) @ Matrix.Rotation(rnd.uniform(0, 2 * PI), 4, 'Z')
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.35, matrix=M_ @ Matrix.Diagonal((0.8, 1.3, 0.75, 1)))
        wa = rnd.uniform(-0.6, 0.6)
        bmesh.ops.create_cube(bm, size=1, matrix=M_ @ Matrix.Translation((0, 0, 0.1)) @ Matrix.Rotation(wa, 4, 'Y') @ Matrix.Diagonal((1.8, 0.4, 0.06, 1)))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.data.materials.append(PIGL)
    for p in o.data.polygons: p.use_smooth = True
    return o
TG0, TM1, TM2 = s(23), s(24), s(25)
NU = [nuee('P_nuee1', 1300, (30, 18, 7), 1), nuee('P_nuee2', 1500, (38, 22, 9), 2), nuee('P_nuee3', 1500, (38, 22, 9), 3)]
for o_, path, vis in ((NU[0], [(TG0 - 0.6, (30, 140, 60)), (TM1, (16, 60, 30)), (s(26), (12, 30, 22)), (TSOUL, (14, 18, 20)), (s(27) + 0.8, (30, -20, 40)), (s(28), (60, -90, 70))], [(TG0 - 0.6, s(28))]),
                      (NU[1], [(TM2 - 0.4, (-60, 120, 50)), (s(26), (-8, 60, 34)), (TSOUL, (2, 30, 30)), (s(27) + 0.8, (20, -40, 50)), (s(28), (50, -110, 80))], [(TM2 - 0.4, s(28))]),
                      (NU[2], [(TM2 - 0.4, (80, 110, 45)), (s(26), (40, 55, 30)), (TSOUL, (28, 30, 26)), (s(27) + 0.8, (40, -30, 45)), (s(28), (70, -100, 75))], [(TM2 - 0.4, s(28))])):
    hide_at(o_, vis); interp('BEZIER')
    for t, p in path: fk(o_, t, loc=p)
# les pigeons du toit du bus (enfants du bus), ailes qui battent
ROOF = []; rr = random.Random(5)
for k in range(28):
    lx = rr.choice((-1.0, -0.35, 0.35, 1.0)) + rr.uniform(-0.1, 0.1); ly = -4.2 + 8.4 * k / 27
    e_, w_, h_ = pigeon('P_rp%d' % k, (lx, ly, 3.75), rr.uniform(-0.4, 0.4) + (PI if k % 2 else 0), 0.6, BUS)
    hide_at(e_, [(s(26) + 0.02 * k, s(28) - 0.2)]); flap(w_, s(26), s(28) - 0.2, 1.0, 2, k % 2); ROOF.append((e_, lx, ly))
# des pigeons proches qui foncent vers le bus
for k in range(30):
    e_, w_, h_ = pigeon('P_np%d' % k, FAR, 0.0, 0.6)
    p0 = (rr.uniform(-4, 24), rr.uniform(40, 60), rr.uniform(14, 24)); pm = (rr.uniform(4, 14), rr.uniform(2, 10), rr.uniform(3.5, 8.5))
    bx_, by_, bz_, brz = busp(s(26)); p1 = (bx_ + rr.uniform(-4, 1), by_ + rr.uniform(-1.4, 1.4), 4.2)
    ta = TM1 - 0.3 + rr.uniform(0, 0.5); tm = TM2 + rr.uniform(-0.2, 0.3); tb = s(26) + 0.02 * k
    interp('CONSTANT'); key(e_, 1, loc=FAR); fk(e_, ta - 0.04, loc=FAR); interp('LINEAR')
    fk(e_, ta, loc=p0, rot=(0.2, 0, face_to(p0[:2], pm[:2]))); fk(e_, tm, loc=pm, rot=(0.15, 0, face_to(pm[:2], p1[:2]))); fk(e_, tb, loc=p1)
    interp('CONSTANT'); fk(e_, tb + 0.01, loc=FAR); interp('BEZIER'); flap(w_, ta, tb, 1.0, 2, k % 2)

# --- 28. maintenant : la file d'enfants qui veulent parler aux pigeons (sur la place, devant le maire)
TDEM = wt('demande', s(28))
tp(MA, s(28), PMA, PI / 2); SE(MA, s(28), 'worried')
pose(MA, s(28) + 0.3, s(29) - 0.1, armL=(-0.9, 0, 0.55), armR=(-0.9, 0, -0.55))
for k, (x, y, txt_) in enumerate(((-3.2, 23.0, 'PIGEONS SVP !'), (-3.0, 26.0, 'MOI AUSSI !'), (-3.2, 29.0, 'JE VEUX ROGER'), (-1.4, 24.5, 'PIGEONS !!!'), (-1.4, 27.6, 'MOI ! MOI !'))):
    c_ = gens('P_qu%d' % k, k + 15, FAR, 0.0, 0.9); tp(c_, s(28), (x, y, 0.14), face_to((x, y), (STX, STY))); SE(c_, s(28), 'happy')
    pq = empty('P_qp%d' % k, (0, 0.1, 2.0), c_['armR_hand'])
    box('P_qpb', (2.6, 0.1, 0.9), (0, 0, 0.0), mat('qpb%d' % (k % 2), ((1, 0.95, 0.6), (0.8, 0.95, 1.0))[k % 2], 0.6), pq, bevel=0.03)
    text('P_qpt', txt_, (0, -0.07, 0), TXT_K, 0.3, pq)
    pose(c_, s(28), s(29), armR=(-3.1, 0, 0.0), back=False)
    for i, f_ in enumerate(range(F(s(28)) + 3 * k, F(s(29)), 8)): interp('BEZIER'); key(c_['hips'], f_, loc=(0, 0, 1.25 + 0.35 * (i % 2)))
    tp(c_, s(29), FAR, 0.0)
# --- 29-30. la question : Yanis, Roger sur l'épaule, Karim qui fait le costaud
PYQ = (-0.5, 23.0, 0.14); RYQ = face_to(PYQ[:2], (8.0, 23.5))
tp(YA, s(29), PYQ, RYQ); SE(YA, s(29), 'smile'); parle(YA, s(29) + 0.05, END - 0.6); SE(YA, s(30), 'happy')
pose(YA, s(30) + 0.1, END, armR=(-1.6, 0, -0.2), back=False)
SHQ = (PYQ[0] - 0.65 * math.cos(RYQ), PYQ[1] - 0.65 * math.sin(RYQ), 0.14 + 2.85)
rog_at(s(29), SHQ, RYQ); interp('CONSTANT'); fk(ROG, s(29), scale=(0.55,) * 3); interp('BEZIER'); hoche(ROGH, s(29) + 0.2, END, 6, 0.3)
PKQ = (-1.4, 26.0, 0.14); tp(KA, s(29), PKQ, face_to(PKQ[:2], (8.0, 24.0))); SE(KA, s(29), 'smug')
pose(KA, s(29) + 0.1, END, armL=(0, 1.4, 0.6), armR=(0, -1.4, -0.6), back=False)

# ================================================================== vie + clignements
for k, c in enumerate(ALLC): blink(c, 0, END, seed=k)

# ================================================================== caméras
def sh(nm, t0, t1, lens, p0, g0, p1=None, g1=None, env='day', **kw):
    if 'crash' not in kw and 'ease' not in kw: kw['crash'] = 0.85
    shot(nm, t0, t1, lens, (p0, g0), (p1 or p0, g1 or g0), env, **kw)
def bp_(t, dz=0.0): x, y, z, _ = busp(t); return (x, y, z + dz)
sh('c00', 0, s(1), 28, (5.0, 21.6, 3.3), (PY0[0], PY0[1], 3.0), (4.4, 21.8, 3.3), crash=0.75)
TPV = wt('pouvoir', s(1))
sh('c01', s(1), TPV - 0.2, 20, (6.0, 21.0, 7.0), (STX, STY + 0.5, 3.4), (5.4, 21.5, 6.7), ease=True)
sh('c02', TPV - 0.2, s(2), 24, (0.8, 18.6, 6.4), (STX + 0.3, STY + 0.8, 3.6), (0.5, 18.9, 6.5), (STX + 0.3, STY + 1.2, 4.6))
sh('c03', s(2), s(3), 28, (PKA[0] + 5.0 * math.cos(RKA - PI / 2) * -1, PKA[1] - 5.0, 2.8), (PKA[0], PKA[1], 2.6))
sh('c04', s(3), s(4), 18, (PKA[0] + 5.0, PKA[1] - 7.0, 1.2), (PKA[0], PKA[1], 4.5), (PKA[0] + 4.6, PKA[1] - 6.6, 1.2), (PKA[0], PKA[1], 5.0))
sh('c05', s(4), s(5), 18, (-2.0, 12.0, 2.0), (-12.0, 24.0, 18.0), (-2.3, 12.4, 2.0), (-9.0, 25.0, 20.0))
sh('c06', s(5), s(6), 26, (3.5, -13.0, 4.2), (CTX + 0.6, -10.0, 3.6), (3.8, -12.7, 4.1))
sh('c07', s(6), s(7), 22, (4.5, 29.0, 6.0), (-2.6, 31.5, 5.0), (4.1, 29.3, 5.9))
sh('c08', s(7), s(8), 26, (1.6, 27.0, 4.0), (PMR[0], PMR[1], 3.6), (1.3, 27.2, 4.0))
sh('c09', s(8), TLU, 22, (-0.5, 27.5, 5.0), (STX + 0.2, STY + 0.8, 3.6), (-0.8, 27.4, 4.9))
sh('c10', TLU, s(9), 22, (-2.0, 24.0, 4.3), (STX, STY + 0.4, 3.9), (-2.3, 24.2, 4.2))
sh('c11', s(9), s(10), 20, (-1.0, 33.0, 5.0), (-2.5, 25.0, 2.4), (-1.2, 32.6, 5.0))
sh('c12', s(10), s(11), 22, (2.0, 26.0, 3.6), (-2.8, 26.0, 2.8), (1.7, 26.0, 3.5))
sh('c13', s(11), TMOI, 18, (2.0, -10.0, 1.8), (6.0, 2.0, 11.0), (2.2, -9.6, 1.8), (8.0, 3.0, 12.5), ease=True)
sh('c14', TMOI, s(12), 28, (2.0, -2.0, 2.6), (BNX, BNY, 2.3), (2.3, -1.8, 2.6))
sh('c15', s(12), s(13), 20, (1.0, -36.0, 3.0), (0, -18.0, 5.0), (1.0, -35.0, 3.0))
sh('c16', s(13), TCRAC, 22, (8.0, 64.0, 3.8), (2.2, 75.0, 2.4), (7.6, 64.6, 3.8))
sh('c17', TCRAC, s(15), 26, (9.0, 73.5, 1.8), (3.6, 78.0, 1.0), (8.7, 73.8, 1.8))
sh('c18', s(15), s(16), 26, (5.6, 70.0, 3.3), (2.2, 72.0, 3.0), (5.4, 70.3, 3.3))
sh('c19', s(16), s(17), 30, (-1.6, 55.0, 2.2), bp_(s(16), 2.0), (-1.6, 53.5, 2.2), bp_(s(17), 2.0))
sh('c20', s(17), s(18), 22, (7.0, busp(s(17))[1] - 11.0, 2.6), bp_(s(17), 1.6), (7.0, busp(s(18))[1] - 11.0, 2.6), bp_(s(18), 1.6))
sh('c21', s(18), s(19), 20, (9.0, busp(s(18))[1] - 9.0, 8.0), (2.2, busp(s(18))[1] - 2.0, 9.6), (9.0, busp(s(19))[1] - 9.0, 8.0), (2.2, busp(s(19))[1] - 2.0, 9.6))
sh('c22', s(19), s(20), 24, (4.2, -6.0, 4.4), (PBO[0] - 0.6, PBO[1] + 0.3, 4.3), (4.5, -6.2, 4.4))
sh('c23', s(20), s(21), 24, (4.0, -13.6, 4.0), (PBO[0] - 1.2, PBO[1] + 0.6, 3.6), (4.3, -13.4, 3.9))
sh('c24', s(21), s(22), 26, (PYR[0] - 3.6, PYR[1] - 3.0, 3.2), (PYR[0], PYR[1], 3.2))
sh('c25', s(22), s(23), 20, (PYR[0] + 1.6, PYR[1] - 2.4, 2.0), (SHL[0] - 0.8, SHL[1] + 2.0, SHL[2] + 2.0), (PYR[0] + 1.6, PYR[1] - 2.4, 1.8), (SHL[0] - 2.0, SHL[1] + 5.0, SHL[2] + 8.0), ease=True)
sh('c26', s(23), s(24), 18, (14.0, -2.0, 1.8), (14.0, 40.0, 22.0), (14.0, -1.6, 1.8), env='gris')
sh('c27', s(24), s(25), 20, (13.5, 0.0, 2.8), (8.0, 30.0, 13.0), (13.5, 0.4, 2.8), env='gris')
sh('c28', s(25), s(26), 16, (-8.0, -18.0, 16.0), (12.0, 22.0, 15.0), (-7.0, -16.0, 15.5), env='gris')
sh('c29', s(26), TSOUL, 22, (3.0, 4.5, 5.6), (8.2, 12.0, 3.4), (2.8, 4.2, 6.2), (9.4, 12.0, 4.6), env='gris')
sh('c30', TSOUL, s(27), 20, (14.5, -4.0, 4.0), (13.0, 12.0, 6.0), (15.5, -3.8, 4.0), (16.5, 12.0, 7.0), env='gris')
sh('c31', s(27), s(28), 22, (8.6, 10.0, 4.6), (16.6, 16.0, 4.0), (9.0, 10.6, 4.2), (16.5, 23.0, 2.6), ease=True)
sh('c32', s(28), TDEM, 20, (6.0, 23.0, 5.5), (-2.6, 26.0, 3.4), (5.6, 23.2, 5.4))
sh('c33', TDEM, s(29), 24, (3.0, 30.0, 4.0), (-2.0, 26.0, 3.4), (2.7, 29.6, 4.0))
QC = (6.0, 23.3, 3.6); QT = (-0.8, 23.8, 3.1)
sh('c34', s(29), s(30), 26, QC, QT, (5.5, 23.3, 3.6))
sh('c35', s(30), END, 26, (5.5, 23.3, 3.6), QT, (5.0, 23.3, 3.55), ease=True)
json.dump(FXT, open(os.path.join(D, 'fxt.json'), 'w'))
render(D, LASTF)

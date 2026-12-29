# « QUAND TU RIGOLES, TU GRANDIS » — personnages en blocs
import bpy, sys, os, math, json, random
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '..', '..', 'lib'))
bpy.ops.wm.read_factory_settings(use_empty=True)
from toon import *
from ville import *
from bloc import bloc
from cine import shot, render, ENVFN
from mathutils import Vector
PI = math.pi
random.seed(11)
sc = bpy.context.scene

# ------------------------------------------------------------------ minutage
TM = json.load(open(os.path.join(D, 'voice', 'timing.json'), encoding='utf-8'))
SEG = [x['start'] for x in TM['segs']]; WORDS = TM['words']
END = TM['total'] + 1.0; LASTF = F(END) - 1
def s(i): return SEG[i] if i < len(SEG) else END
def fk(o, t, **kw): key(o, F(t), **kw)
def SE(c, t, e): set_expr(c, F(t), e)
def face_to(p, q): return math.atan2(q[0] - p[0], -(q[1] - p[1]))
FAR = (400.0, 400.0, -80.0)
ALLC = []; FXT = []
def reg(c): ALLC.append(c); return c
def ev(o, path, f):
    vals = list(getattr(o, path))
    from toon import _fcurves
    for fc in _fcurves(o):
        if fc.data_path == path: vals[fc.array_index] = fc.evaluate(f)
    return tuple(vals)
def tp(c, t, p, rz, sc_=None):
    r = c['root']; f = F(t)
    interp('CONSTANT')
    if f > 1: key(r, f - 1, loc=ev(r, 'location', f - 1), rot=ev(r, 'rotation_euler', f - 1))
    key(r, f, loc=p, rot=(0, 0, rz))
    if sc_ is not None: key(r, f, scale=(sc_,) * 3)
    interp('BEZIER')
def grow(c, t0, t1, s0, s1):
    interp('BEZIER'); fk(c['root'], t0, scale=(s0,) * 3); fk(c['root'], t1, scale=(s1,) * 3)
def pose(c, t0, t1, ease=0.2, back=True, **kw):
    interp('BEZIER')
    for n, v in kw.items():
        fk(c[n], t0, rot=ev(c[n], 'rotation_euler', F(t0))); fk(c[n], t0 + ease, rot=v); fk(c[n], t1, rot=v)
        if back: fk(c[n], t1 + ease, rot=(0, 0, 0))
def hide_at(o, spans):
    s0 = o.get('s0') or tuple(o.scale); o['s0'] = s0
    interp('CONSTANT'); key(o, 1, scale=s0 if any(a <= 0.001 for a, b in spans) else (0, 0, 0))
    for a, b in spans:
        if a > 0.001: fk(o, a, scale=s0)
        if b < END: fk(o, b, scale=(0, 0, 0))
    interp('BEZIER')
def rire(c, t0, t1, k=0):
    SE(c, t0, 'laugh'); interp('BEZIER')
    for i, f_ in enumerate(range(F(t0) + k % 3, F(t1), 5)):
        key(c['torso'], f_, rot=(0.12 * (i % 2) - 0.05, 0, 0)); key(c['head'], f_, rot=(-0.25 + 0.12 * (i % 2), 0, 0))
        key(c['armL'], f_, rot=(-0.5, 0, 0.35)); key(c['armR'], f_, rot=(-0.5, 0, -0.35))
    for n in ('torso', 'head', 'armL', 'armR'): key(c[n], F(t1) + 4, rot=(0, 0, 0))
def parle(c, t0, t1): talk(c, t0, t1)
def vivant(c, t0, t1, k=0):
    interp('BEZIER')
    for i, f_ in enumerate(range(F(t0), F(t1), 20)): key(c['hips'], f_, loc=(0, 0, 1.25 + 0.025 * math.sin(i * 1.9 + k)))

# ------------------------------------------------------------------ monde
W_DAY = ciel(sc); W_GRIS = ciel(sc, (0.42, 0.47, 0.58), (0.7, 0.74, 0.8), 0.9, 'gris')
sun = bpy.data.lights.new('sun', 'SUN'); sun.angle = 0.12
SUN = bpy.data.objects.new('sun', sun); sc.collection.objects.link(SUN); SUN.rotation_euler = (math.radians(48), 0, math.radians(-35))
def env_day(): sc.world = W_DAY; sun.energy = 3.6; sun.color = (1, 0.96, 0.9)
def env_gris(): sc.world = W_GRIS; sun.energy = 2.0; sun.color = (0.92, 0.95, 1.0)
ENVFN['day'] = env_day; ENVFN['gris'] = env_gris; env_day()
ville(seed=8, skip=[(-12, -10), (12, -10), (-12, 20), (-12, 35)])
# le chemin rouge (comme sur la référence) : la rue devient une grande allée piétonne rouge
for nm, col in (('route', (0.78, 0.17, 0.11)), ('ligne', (0.95, 0.42, 0.32))):
    m_ = bpy.data.materials.get(nm)
    if m_:
        for n_ in m_.node_tree.nodes:
            if n_.type == 'BSDF_PRINCIPLED': n_.inputs['Base Color'].default_value = (*col, 1)
TXT_W = mat('txtw', (1, 1, 1), 0.4, (1, 1, 1), 2.0); TXT_K = mat('txtk', (0.05, 0.05, 0.08), 0.6)
TXT_R = mat('txtr', (0.85, 0.08, 0.1), 0.5); TXT_G = mat('txtg', (1, 0.82, 0.2), 0.4, (1, 0.75, 0.15), 3.0)
RED = mat('rouge', (0.9, 0.15, 0.15), 0.5); GOLD = mat('or', (1.0, 0.75, 0.15), 0.35, metal=0.4); WHITE = mat('blanc', (0.97, 0.97, 0.97), 0.5)
def panneau(name, body, loc, size, color, tsize, tm=TXT_K, rotz=0.0, pole=True):
    e = empty(name, loc, rot=(0, 0, rotz))
    box(name + '_b', size, (0, 0, 0), mat(name + '_c', color, 0.6), e, bevel=0.06)
    text(name + '_t', body, (0, -size[1] / 2 - 0.03, 0), tm, tsize, e)
    if pole: cyl(name + '_p', 0.09, loc[2], (0, size[1] * 0.6, -loc[2] / 2), mat('poteau', (0.2, 0.25, 0.3), 0.5), e, segs=12)
    return e

# --- la place + la tour de l'horloge
PAV = mat('paves', (0.85, 0.72, 0.58), 0.85)
box('R_place', (13, 17, 0.14), (-8.5, 26, 0.07), PAV, bevel=0)
TX, TY, TH = -13.0, 26.0, 16.0
box('R_tour', (4.5, 4.5, TH), (TX, TY, TH / 2), mat('tour', (0.95, 0.68, 0.5), 0.8), bevel=0.15)
roof('R_tourt', 5.4, 5.4, 3.5, (TX, TY, TH), mat('tourt', (0.25, 0.4, 0.8), 0.6))
CLK = empty('R_clk', (TX + 2.3, TY, 12.5))
cyl('R_clkf', 1.6, 0.2, (0, 0, 0), mat('cadran', (0.99, 0.98, 0.92), 0.5), CLK, rot=(0, PI / 2, 0), segs=40)
torus('R_clkr', 1.6, 0.14, (0.05, 0, 0), GOLD, CLK, rot=(0, PI / 2, 0))
box('R_clkh', (0.08, 0.14, 0.9), (0.15, 0, 0.35), TXT_K, CLK, bevel=0.02); box('R_clkm', (0.08, 0.1, 1.3), (0.17, 0.35, 0.3), TXT_K, CLK, rot=(-0.9, 0, 0), bevel=0.02)
box('R_tdoor', (0.2, 1.8, 3.0), (TX + 2.3, TY, 1.5), mat('tporte', (0.45, 0.25, 0.12), 0.6), bevel=0.06)
box('R_mairie', (8, 8, 8), (-14, 39, 4), mat('mairie', (0.98, 0.93, 0.8), 0.7), bevel=0.15)
roof('R_mairiet', 8.8, 8.8, 3, (-14, 39, 8), mat('mairiet', (0.3, 0.35, 0.55), 0.6))
text('R_mairieT', 'MAIRIE', (-9.9, 39, 6.6), TXT_G, 1.0, rot=(PI / 2, 0, PI / 2))
for k, (x, y) in enumerate(((-3.0, 35.5), (-15.5, 17.0))): arbre('R_parb%d' % k, (x, y, 0.1), 0.8, k)
# petite scène du lundi (estrade) + panneau
STX, STY = -7.5, 21.0
EST = box('R_est', (3.2, 3.2, 0.9), (STX, STY, 0.45), mat('estrade', (0.75, 0.15, 0.2), 0.7), bevel=0.1)
LUNDI = panneau('R_lundi', 'BLAGUE DE\nLA SEMAINE', (STX - 1.0, STY + 2.4, 4.4), (3.6, 0.15, 1.5), (1, 0.85, 0.3), 0.45, TXT_K, rotz=PI / 2 - 0.2)

# --- l'école (façade x = -9.5)
box('R_ecole', (9, 14, 8.5), (-14, -10, 4.25), mat('ecole', (1.0, 0.88, 0.62), 0.75), bevel=0.15)
EROOF = roof('R_ecolet', 9.8, 14.8, 3.0, (-14, -10, 8.5), mat('ecolet', (0.8, 0.25, 0.2), 0.6))
box('R_ecoleb', (0.25, 8, 1.4), (-9.4, -10, 7.2), mat('ecoleb', (0.15, 0.4, 0.8), 0.6), bevel=0.05)
text('R_ecoleT', 'ÉCOLE', (-9.25, -10, 7.2), TXT_W, 1.0, rot=(PI / 2, 0, PI / 2))
for yy in (-15, -12.5, -7.5, -5): box('R_ew', (0.25, 1.6, 1.8), (-9.45, yy, 3.0), mat('vitre', (0.65, 0.85, 1.0), 0.15, (0.5, 0.7, 0.9), 0.3), bevel=0.04)
box('R_edoor', (0.25, 2.0, 3.0), (-9.45, -10, 1.5), mat('eporte', (0.2, 0.5, 0.8), 0.5), bevel=0.06)
INTER = panneau('R_inter', 'INTERDIT :\nLES BLAGUES !', (-7.2, -14.2, 3.0), (3.4, 0.15, 1.6), (1, 0.97, 0.9), 0.48, TXT_R, rotz=PI / 2 - 0.35)
for sx in (-1, 1): sphere('R_intc', 0.25, (0, 0, 0), RED, INTER) if False else None

# --- la boulangerie (façade x = 9.5) : comptoir dehors
box('R_boul', (8, 9, 8), (13.5, -10, 4), mat('boul', (1.0, 0.82, 0.55), 0.75), bevel=0.15)
roof('R_boult', 8.8, 9.8, 2.6, (13.5, -10, 8), mat('boult', (0.6, 0.25, 0.15), 0.6))
box('R_boulb', (0.3, 7.5, 1.3), (9.4, -10, 6.4), mat('boulb', (0.45, 0.22, 0.1), 0.6), bevel=0.05)
text('R_boulT', 'BOULANGERIE', (9.22, -10, 6.4), TXT_G, 0.8, rot=(PI / 2, 0, -PI / 2))
for k in range(6): box('R_store', (1.8, 1.45, 0.15), (8.7, -13.6 + k * 1.45, 5.2), mat('store%d' % (k % 2), ((0.9, 0.2, 0.2), (0.98, 0.98, 0.98))[k % 2], 0.6), rot=(0, -0.35, 0), bevel=0.02)
CTX = 7.4; CTH = 1.9
box('R_ctr', (1.2, 5.0, CTH), (CTX, -10, CTH / 2 + ZW), mat('comptoir', (0.75, 0.5, 0.3), 0.6), bevel=0.08)
box('R_ctrt', (1.5, 5.4, 0.2), (CTX, -10, CTH + ZW + 0.1), WHITE, bevel=0.05)
BREAD = mat('pain', (0.9, 0.6, 0.25), 0.6)
def croissant(name, loc, rz=0.0, parent=None):
    e = empty(name, loc, parent, rot=(0, 0, rz))
    for k in range(5):
        a = -0.9 + 0.45 * k; sphere(name + '_c', 0.17 - 0.03 * abs(k - 2), (0.4 * math.sin(a), 0.4 * math.cos(a) - 0.3, 0), BREAD, e, scale=(1, 1, 0.8))
    return e
for k in range(3): croissant('R_cro%d' % k, (CTX, -11.6 + 1.6 * k, CTH + ZW + 0.35), PI / 2)
TAB = empty('R_tab', (8.5, -10.0, ZW))
for k in range(4): cyl('R_tabp', 0.07, 1.2, ((k % 2 - 0.5) * 0.6, (k // 2 - 0.5) * 0.6, 0.6), mat('fer', (0.2, 0.2, 0.22), 0.5), TAB, segs=8)
cyl('R_tabs', 0.5, 0.15, (0, 0, 1.25), mat('tabouret', (0.9, 0.3, 0.3), 0.6), TAB, segs=24)

# --- la toise (« dix centimètres ») devant une maison
TOI = empty('R_toise', (-5.6, 6.0, ZW))
box('R_toiseb', (0.5, 0.15, 4.6), (0, 0, 2.3), WHITE, TOI, bevel=0.03)
for k in range(12): box('R_toisem', (0.3 if k % 2 else 0.5, 0.05, 0.05), (-0.05, -0.09, 0.4 + k * 0.35), RED, TOI, bevel=0)

# --- la salle de classe (à part, x = 150)
XC = 150.0
box('C_sol', (16, 16, 0.2), (XC, 0, -0.05), mat('parquet', (0.75, 0.55, 0.35), 0.8), bevel=0)
box('C_mur', (16, 0.3, 8), (XC, 6.5, 4), mat('murclasse', (0.95, 0.9, 0.7), 0.85), bevel=0)
box('C_murg', (0.3, 16, 8), (XC - 8, 0, 4), mat('murclasse', (0.95, 0.9, 0.7), 0.85), bevel=0)
box('C_murd', (0.3, 16, 8), (XC + 8, 0, 4), mat('murclasse', (0.95, 0.9, 0.7), 0.85), bevel=0)
box('C_tab', (7, 0.15, 3), (XC - 0.5, 6.3, 4.2), mat('tableau', (0.12, 0.35, 0.25), 0.8), bevel=0.05)
text('C_tabT', 'MATHS\n7 x 8 = ?', (XC - 0.5, 6.2, 4.2), mat('craie', (0.97, 0.97, 0.97), 0.6), 0.75)
for xx in (XC + 5.5, XC - 6.5): box('C_fen', (0.2, 2.6, 2.4), (xx + (0.2 if xx > XC else -0.2) * 0 + (1.35 if xx > XC else -1.35), 1, 4.0), mat('vitre', (0.65, 0.85, 1.0), 0.15, (0.5, 0.7, 0.9), 0.3), bevel=0.04)
DESK = mat('pupitre', (0.85, 0.65, 0.4), 0.7)
DESKS = [(XC - 3.2, 0.5), (XC, 0.5), (XC + 3.2, 0.5), (XC - 3.2, -3.0), (XC, -3.0), (XC + 3.2, -3.0)]
for (x, y) in DESKS: box('C_desk', (2.2, 1.3, 1.6), (x, y + 1.0, 0.8), DESK, bevel=0.06)
CHAIR = empty('C_chaise', (XC + 4.2, 4.0, 0))
box('C_chs', (1.4, 1.4, 0.2), (0, 0, 1.1), mat('chaise', (0.3, 0.45, 0.85), 0.6), CHAIR, bevel=0.05)
box('C_chb', (1.4, 0.2, 1.6), (0, 0.7, 1.9), mat('chaise', (0.3, 0.45, 0.85), 0.6), CHAIR, bevel=0.05)
for k in range(4): box('C_chl', (0.15, 0.15, 1.1), ((k % 2 - 0.5) * 1.1, (k // 2 - 0.5) * 1.1, 0.55), mat('fer', (0.2, 0.2, 0.22), 0.5), CHAIR, bevel=0)
GUMM = mat('chewinggum', (1.0, 0.45, 0.75), 0.4)
sphere('C_gum', 0.22, (0, -0.1, 1.25), GUMM, CHAIR, scale=(1.2, 1.2, 0.4))
GUMS = empty('C_gumstr', (XC + 4.2, 3.9, 1.3)); capsule('C_gumc', 0.06, 1.0, (0, 0, 0), GUMM, GUMS)
interp('CONSTANT'); key(GUMS, 1, scale=(0, 0, 0)); interp('BEZIER')

# --- camion de pompiers (dans l'allée, devant la tour)
TRK = empty('R_camion', FAR, rot=(0, 0, 0))
TRM = mat('camion', (0.9, 0.12, 0.1), 0.5)
box('R_trb', (3.0, 8.0, 2.4), (0, 0, 1.6), TRM, TRK, bevel=0.15)
box('R_trc', (3.0, 2.6, 2.0), (0, -5.0, 1.4), TRM, TRK, bevel=0.2)
box('R_trw', (2.6, 0.1, 1.0), (0, -6.3, 1.9), mat('vitre', (0.65, 0.85, 1.0), 0.15, (0.5, 0.7, 0.9), 0.3), TRK, bevel=0.03)
for (x, y) in ((-1.5, -4.6), (1.5, -4.6), (-1.5, 2.5), (1.5, 2.5)): cyl('R_trr', 0.6, 0.4, (x, y, 0.6), mat('pneu', (0.08, 0.08, 0.09), 0.8), TRK, rot=(0, PI / 2, 0), segs=20)
sphere('R_trg', 0.25, (0, -5.0, 2.5), mat('gyro', (0.3, 0.5, 1.0), 0.3, (0.3, 0.5, 1.0), 6.0), TRK)
LAD = empty('R_lad', (0, 2.5, 2.9), TRK)          # pivot de l'échelle (pointe vers +y local, se lève)
LADS = empty('R_lads', (0, 0, 0), LAD)
for sx in (-0.45, 0.45): box('R_ladr', (0.12, 1.0, 0.12), (sx, 0.5, 0), mat('alu', (0.85, 0.85, 0.88), 0.4), LADS, bevel=0)
for k in range(5): box('R_ladb', (0.9, 0.06, 0.06), (0, 0.1 + 0.2 * k, 0), mat('alu', (0.85, 0.85, 0.88), 0.4), LADS, bevel=0)

# --- le chat orange
def chat(name):
    e = empty(name, FAR); OR = mat(name + 'o', (1.0, 0.58, 0.18), 0.6); W_ = mat(name + 'w', (1, 0.95, 0.9), 0.6)
    box(name + '_b', (0.5, 0.9, 0.5), (0, 0, 0.45), OR, e, bevel=0.1)
    h = empty(name + '_h', (0, -0.55, 0.75), e)
    box(name + '_hd', (0.55, 0.45, 0.45), (0, 0, 0), OR, h, bevel=0.12)
    for sx in (-1, 1):
        cone(name + '_ear', 0.1, 0.22, (sx * 0.17, 0.02, 0.3), OR, h, segs=4)
        sphere(name + '_eye', 0.05, (sx * 0.12, -0.23, 0.06), mat('toon_black', (0.01, 0.01, 0.012), 0.3), h, scale=(0.8, 0.4, 1.2))
    sphere(name + '_nez', 0.04, (0, -0.24, -0.04), mat(name + 'n', (1, 0.5, 0.6), 0.5), h)
    box(name + '_mu', (0.3, 0.1, 0.15), (0, -0.22, -0.1), W_, h, bevel=0.04)
    for k in range(4): box(name + '_l', (0.13, 0.13, 0.25), ((k % 2 - 0.5) * 0.3, (k // 2 - 0.5) * 0.6, 0.12), OR, e, bevel=0.04)
    t_ = empty(name + '_tq', (0, 0.45, 0.6), e); capsule(name + '_t', 0.06, 0.6, (0, 0, 0), OR, t_, rot=(0.6, 0, 0))
    return e
CAT = chat('R_chat')

# ------------------------------------------------------------------ personnages (en blocs)
def bandage(c):
    e = empty(c['name'] + '_band', (0, -0.42, -0.12), c['hd']); M_ = mat('pansement', (0.98, 0.84, 0.66), 0.6)
    for r in (0.35, -0.35): box(c['name'] + '_bdc', (0.36, 0.03, 0.09), (0, 0, 0), M_, e, rot=(0, r, 0), bevel=0.02)
    c['band'] = e
def couronne(c):
    e = empty(c['name'] + '_cour', (0, 0.0, 0.66), c['hd'])
    cyl(c['name'] + '_cb', 0.36, 0.22, (0, 0, 0), GOLD, e, segs=24)
    for k in range(6):
        a = k / 6 * 2 * PI; cone(c['name'] + '_cp', 0.07, 0.2, (0.33 * math.cos(a), 0.33 * math.sin(a), 0.2), GOLD, e, segs=8)
    c['cour'] = e
def tablier(c):
    box(c['name'] + '_tab', (0.9, 0.06, 1.15), (0, -0.31, 0.55), WHITE, c['torso'], bevel=0.03)
def sacoche(c):
    box(c['name'] + '_sac', (0.25, 0.7, 0.6), (0.68, 0, 0.35), mat('cuir', (0.5, 0.3, 0.15), 0.6), c['torso'], bevel=0.06)
    box(c['name'] + '_san', (0.1, 0.1, 1.3), (0.2, -0.2, 0.85), mat('cuir', (0.5, 0.3, 0.15), 0.6), c['torso'], rot=(0, 0.75, 0), bevel=0.02)
def lettre(c):
    e = empty(c['name'] + '_let', (0, -0.15, -0.1), c['armR_hand']); box(c['name'] + '_lt', (0.55, 0.05, 0.4), (0, 0, 0), WHITE, e, bevel=0.01, rot=(PI / 2, 0, 0))
    c['let'] = e
def megaphone(c):
    e = empty(c['name'] + '_meg', (0, -0.1, -0.05), c['armR_hand'])
    cone(c['name'] + '_mgc', 0.12, 0.6, (0, -0.3, 0), mat('megaph', (1, 0.85, 0.2), 0.5), e, rot=(PI / 2, 0, 0), r2=0.3)
    c['meg'] = e
def lunettes(c):
    for sx in (-1, 1): torus(c['name'] + '_lun', 0.1, 0.02, (sx * 0.15, -0.44, 0.07), mat('toon_black', (0.01, 0.01, 0.012), 0.3), c['hd'], rot=(PI / 2, 0, 0))
def casquette_pompier(c): pass

SKIN_B = (0.45, 0.28, 0.17)
MA = reg(bloc('R_ma', SKIN_B, (1.0, 0.62, 0.1), (0.2, 0.3, 0.62), hair=(0.05, 0.04, 0.03), hairstyle='spiky', shoes=(0.9, 0.15, 0.15),
              jacket=(0.1, 0.55, 0.35), loc=FAR, extras=(bandage, couronne, megaphone)))
MAM = reg(bloc('R_mam', SKIN_B, (0.6, 0.3, 0.75), (0.15, 0.15, 0.2), hair=(0.05, 0.04, 0.03), hairstyle='bun', loc=FAR))
FAC = reg(bloc('R_fac', (0.98, 0.82, 0.66), (0.2, 0.4, 0.85), (0.1, 0.15, 0.35), hair=(0.4, 0.22, 0.08), hairstyle='cap', capcol=(0.12, 0.25, 0.6), loc=FAR, extras=(sacoche, lettre)))
BOU = reg(bloc('R_bou', (0.98, 0.84, 0.7), (1.0, 0.55, 0.7), (0.3, 0.3, 0.4), hair=(0.95, 0.78, 0.35), hairstyle='long', loc=FAR, extras=(tablier,)))
DIR = reg(bloc('R_dir', (0.9, 0.7, 0.52), (0.97, 0.97, 0.97), (0.2, 0.2, 0.25), hair=(0.6, 0.6, 0.62), hairstyle='buzz', jacket=(0.25, 0.25, 0.3), loc=FAR, extras=(lunettes,)))
PRO = reg(bloc('R_pro', (0.8, 0.6, 0.42), (0.2, 0.7, 0.75), (0.35, 0.25, 0.2), hair=(0.3, 0.18, 0.08), hairstyle='swoop', loc=FAR, extras=(lunettes,)))
PO1 = reg(bloc('R_po1', (0.55, 0.36, 0.22), (0.15, 0.15, 0.2), (0.15, 0.15, 0.2), hairstyle='cap', capcol=(1.0, 0.8, 0.1), jacket=(0.9, 0.15, 0.1), loc=FAR))
PO2 = reg(bloc('R_po2', (0.98, 0.82, 0.66), (0.15, 0.15, 0.2), (0.15, 0.15, 0.2), hairstyle='cap', capcol=(1.0, 0.8, 0.1), jacket=(0.9, 0.15, 0.1), loc=FAR))
GRAND = reg(bloc('R_grand', (0.86, 0.64, 0.45), (0.95, 0.3, 0.3), (0.2, 0.25, 0.45), hair=(0.08, 0.05, 0.03), hairstyle='afro', loc=FAR))
GAM = reg(bloc('R_gam', (0.98, 0.82, 0.66), (0.3, 0.75, 0.95), (0.9, 0.9, 0.92), hair=(0.85, 0.5, 0.15), hairstyle='swoop', loc=FAR))
SKINS = [(0.95, 0.72, 0.52), (0.55, 0.36, 0.22), (0.98, 0.82, 0.66), (0.36, 0.22, 0.13), (0.86, 0.64, 0.45)]
SHIRTS = [(0.2, 0.6, 0.95), (0.3, 0.75, 0.35), (0.95, 0.4, 0.6), (0.6, 0.4, 0.9), (0.95, 0.55, 0.15), (0.2, 0.75, 0.75), (0.95, 0.85, 0.2)]
HAIRS = ['swoop', 'pigtails', 'cap', 'afro', 'spiky', 'bun', 'buzz', 'long']
HCOL = [(0.08, 0.05, 0.03), (0.4, 0.2, 0.08), (0.9, 0.7, 0.3), (0.15, 0.08, 0.04), (0.6, 0.25, 0.1)]
def gens(name, k, scale=1.0):
    return reg(bloc(name, SKINS[k % 5], SHIRTS[k % 7], ((0.2, 0.22, 0.35), (0.35, 0.25, 0.2), (0.9, 0.9, 0.92), (0.15, 0.15, 0.18))[k % 4],
                    hair=HCOL[k % 5], hairstyle=HAIRS[k % 8], capcol=SHIRTS[(k + 3) % 7], jacket=(SHIRTS[(k + 2) % 7] if k % 4 == 1 else None), loc=FAR, scale=scale))
for c in ALLC: interp('CONSTANT'); key(c['root'], 1, loc=FAR); interp('BEZIER')
for c in (MA,): hide_at(c['band'], [(s(10) + 1.4, s(19) + 1.2)]); hide_at(c['cour'], [(s(9) + 0.25, s(10))]); hide_at(c['meg'], [(s(29), END)])
hide_at(FAC['let'], [(0.0, s(4))])

# --- passants : ils marchent tout le temps sur l'allée rouge (vitesse ~4,5 u/s)
WALK = []
rr = random.Random(3)
for k in range(8):
    c = gens('R_w%d' % k, k + 5, 0.95); WALK.append(c)
    x = (-2.8, 2.8)[k % 2]; y = rr.uniform(-40, 60); d = 1 if k % 4 < 2 else -1; t = 0.0
    while t < END:
        y1 = 62 if d > 0 else -42; T = abs(y1 - y) / 4.5
        marche(c, t, min(END, t + T), (x, y, 0.02), (x, y + (y1 - y) * min(1, (END - t) / T), 0.02), 0.6, 0.45)
        t += T; y = y1; d = -d; x = -x
CROWD = []
CPOS = [(-4.5, 19.5), (-3.2, 22.0), (-4.0, 25.0), (-3.0, 28.5), (-4.4, 31.5), (-6.0, 17.5), (-2.4, 34.0), (-9.5, 17.2)]
for k, p in enumerate(CPOS): CROWD.append(gens('R_cr%d' % k, k + 21, 0.9))

# ================================================================== l'histoire
GRD = 0.14   # hauteur de la place
# --- 0. accroche : Malik éclate de rire sur la place et grandit (face caméra), la foule regarde
P0 = (-5.0, 24.0, GRD); tp(MA, 0.0, P0, face_to(P0[:2], (4.0, 22.0)), 1.0); rire(MA, 0.1, s(1) - 0.1)
grow(MA, 0.2, s(1) - 0.2, 1.0, 1.9)
for k, c in enumerate(CROWD[:4]):
    p = (P0[0] + (-3.5, 2.5, -2.0, 3.0)[k], P0[1] + (-3.0, -3.2, 3.5, 3.0)[k], GRD); tp(c, 0.0, p, face_to(p[:2], P0[:2]), 0.9); SE(c, 0.0, 'surprised')
    tp(c, s(1), FAR, 0.0)
tp(MA, s(1), FAR, 0.0, 1.0)
# --- 1. petit rire = 10 cm : un garçon devant la toise
PG = (-5.0, 6.0, ZW); tp(GAM, s(1), PG, face_to(PG[:2], (2.0, 3.0)), 0.78); SE(GAM, s(1), 'smile')
rire(GAM, s(1) + 0.6, s(2) - 0.1); grow(GAM, s(1) + 0.7, s(1) + 1.6, 0.78, 0.86)
tp(GAM, s(2), FAR, 0.0)
# --- 2. gros fou rire : un homme dépasse les maisons
PH = (0.0, 44.0, 0.02); tp(GRAND, s(2), PH, PI, 1.0); rire(GRAND, s(2) + 0.1, s(3))
grow(GRAND, s(2) + 0.2, s(3) - 0.3, 1.0, 3.6)
tp(GRAND, s(3), FAR, 0.0, 1.0)
# --- 3. le facteur géant donne le courrier au 2e étage
PF = (4.9, 37.0, ZW); tp(FAC, s(3), PF, face_to(PF[:2], (12.0, 37.0)), 2.6); SE(FAC, s(3), 'laugh')
pose(FAC, s(3) + 0.3, s(4) - 0.1, armR=(-1.55, 0, 0.0))
for i, f_ in enumerate(range(F(s(3)), F(s(4)), 6)): key(FAC['head'], f_, rot=(-0.15 + 0.1 * (i % 2), 0, 0))
tp(FAC, s(4), FAR, 0.0, 1.0)
# --- 4-5. la boulangère minuscule et boudeuse ; sur son tabouret
PB4 = (6.2, -10.8, ZW); tp(BOU, s(4), PB4, face_to(PB4[:2], (2.0, -14.0)), 0.42); SE(BOU, s(4), 'angry')
PC4 = (5.2, -8.6, ZW); c4 = CROWD[5]; tp(c4, s(4), PC4, face_to(PC4[:2], PB4[:2]), 1.0); SE(c4, s(4), 'surprised')
PB5 = (8.5, -10.0, ZW + 1.32); tp(BOU, s(5), PB5, -PI / 2, 0.42); SE(BOU, s(5), 'angry')
tp(c4, s(5), (5.6, -10.0, ZW), PI / 2); SE(c4, s(5), 'smile')
BCR = croissant('R_bcro', (0, -0.3, 0.0), PI / 2, BOU['armR_hand']); hide_at(BCR, [(s(5), s(6))])
pose(BOU, s(5) + 0.4, s(6), armR=(-1.5, 0, 0))
tp(BOU, s(6), FAR, 0.0); tp(c4, s(6), FAR, 0.0)
# --- 6. l'école : interdit les blagues, les enfants entrent
for k in range(3):
    c = CROWD[k]; p0 = (-5.5 + 0.0 * k, -20.0 + 2.2 * k, ZW); p1 = (-8.8, -11.5 + 1.2 * k, ZW)
    tp(c, s(6), p0, 0.0, 0.75); marche(c, s(6) + 0.1 * k, s(7) - 0.1, p0, p1, 0.6, 0.45); SE(c, s(6), 'smile')
    tp(c, s(7), FAR, 0.0, 0.9)
# --- 7. le directeur rit et traverse le toit
PD = (-14.0, -10.0, 0.0); tp(DIR, s(7), PD, PI / 2, 1.0); rire(DIR, s(7) + 0.1, s(8))
grow(DIR, s(7) + 0.3, s(7) + 1.7, 1.0, 4.4)
TUI = []
for k in range(8):
    o = box('R_tuile%d' % k, (1.0, 0.8, 0.15), FAR, mat('ecolet', (0.8, 0.25, 0.2), 0.6), bevel=0.03); TUI.append(o)
    a = k / 8 * 2 * PI; p0 = (-14.0, -10.0, 10.5); p1 = (-14.0 + 6 * math.cos(a), -10.0 + 6 * math.sin(a), 15 + 3 * (k % 3))
    interp('CONSTANT'); key(o, 1, loc=FAR); fk(o, s(7) + 1.2, loc=p0); interp('BEZIER'); fk(o, s(7) + 2.4, loc=p1, rot=(k, 2 * k, 0)); fk(o, s(8), loc=(p1[0] * 1.0 + 2 * math.cos(a), p1[1] + 2 * math.sin(a), 2.0), rot=(2 * k, k, 1))
    interp('CONSTANT'); fk(o, s(8) + 0.01, loc=FAR); interp('BEZIER')
tp(DIR, s(8), FAR, 0.0, 1.0)
# --- 8-9. « Moi, c'est Malik » + roi des blagues (couronne)
P8 = (2.0, 10.0, 0.02); R8 = face_to(P8[:2], (1.0, 3.0)); tp(MA, s(8), P8, R8, 1.0); SE(MA, s(8), 'happy'); parle(MA, s(8) + 0.05, s(10) - 0.1)
pose(MA, s(8) + 0.1, s(9) - 0.1, armR=(-1.0, 0, -0.9))
SE(MA, s(9), 'smug'); pose(MA, s(9) + 0.05, s(10) - 0.1, armL=(0, 0, 0.5), armR=(0, 0, -0.5))
for k, c in enumerate(WALK[:0]): pass
# --- 10. maman colle le pansement (devant la maison)
P10 = (5.8, 21.0, ZW); R10 = face_to(P10[:2], (5.8, 17.0)); tp(MA, s(10), P10, R10); SE(MA, s(10), 'surprised')
PM = (5.8, 22.6, ZW); tp(MAM, s(10), PM, face_to(PM[:2], P10[:2]) + 0.0, 1.0); SE(MAM, s(10), 'determined')
tp(MAM, s(10), (5.8, 19.4, ZW), face_to((5.8, 19.4), P10[:2])); pose(MAM, s(10) + 0.5, s(10) + 1.6, armR=(-1.6, 0, 0.25))
SE(MA, s(10) + 1.5, 'sad'); tp(MAM, s(11), FAR, 0.0)
# --- 11-12. en classe : Malik sérieux ; le prof s'assoit sur le chewing-gum
for k, (x, y) in enumerate(DESKS):
    c = MA if k == 1 else CROWD[[0, None, 2, 3, 4, 6][k]]
    tp(c, s(11), (x, y, 0.0), PI, 0.82 if c is not MA else 0.85); SE(c, s(11), 'neutral' if c is MA else 'smile')
    vivant(c, s(11), s(13), k)
    if c is not MA: rire(c, wt_ := (s(12) + 1.6), s(13), k)
    tp(c, s(13), FAR, 0.0, 0.9 if c is not MA else 1.0)
SE(MA, s(12) + 1.5, 'determined')
PP = (XC + 4.2, 3.5, 0.0); tp(PRO, s(11), (XC + 2.0, 4.6, 0.0), 0.0); SE(PRO, s(11), 'smile'); parle(PRO, s(11) + 0.05, s(12))
pose(PRO, s(11) + 0.1, s(12), armR=(-2.2, 0, 0.4))
tp(PRO, s(12), PP, 0.0, 1.0)
interp('CONSTANT'); fk(PRO['hips'], s(12), loc=(0, 0, 0.68)); fk(PRO['legL'], s(12), rot=(-1.5, 0, 0)); fk(PRO['legR'], s(12), rot=(-1.5, 0, 0)); interp('BEZIER')
TUP = s(12) + 1.6
fk(PRO['hips'], TUP, loc=(0, 0, 0.68)); fk(PRO['hips'], TUP + 0.5, loc=(0, 0, 1.25))
for n in ('legL', 'legR'): fk(PRO[n], TUP, rot=(-1.5, 0, 0)); fk(PRO[n], TUP + 0.5, rot=(0, 0, 0))
SE(PRO, TUP, 'surprised'); SE(PRO, TUP + 0.7, 'angry')
interp('CONSTANT'); fk(GUMS, TUP, scale=(0, 0, 0)); fk(GUMS, TUP + 0.04, scale=(1, 1, 0.3)); interp('BEZIER'); fk(GUMS, TUP + 0.5, loc=(XC + 4.2, 3.6, 1.6), scale=(1, 1, 1.4))
interp('CONSTANT'); fk(GUMS, s(13), scale=(0, 0, 0)); interp('BEZIER')
tp(PRO, s(13), FAR, 0.0)
# --- 13. le grand coup de vent (temps gris) : feuilles et chapeaux qui volent, passants penchés
LEAF = [mat('feuille%d' % k, c_, 0.7) for k, c_ in enumerate(((0.3, 0.7, 0.25), (0.9, 0.7, 0.2), (0.85, 0.4, 0.15)))]
rnd = random.Random(5)
for k in range(40):
    o = box('R_feu', (0.35, 0.22, 0.04), FAR, LEAF[k % 3], bevel=0.01)
    t0 = s(13) - 0.2 + rnd.uniform(0, 0.8); y_ = rnd.uniform(-20, 0); z_ = rnd.uniform(1, 9)
    interp('CONSTANT'); key(o, 1, loc=FAR); fk(o, t0, loc=(-14, y_, z_)); interp('LINEAR')
    fk(o, t0 + 1.8, loc=(16, y_ + rnd.uniform(-4, 4), z_ + rnd.uniform(-2, 3)), rot=(rnd.uniform(5, 15), rnd.uniform(5, 15), 3))
    interp('CONSTANT'); fk(o, t0 + 1.81, loc=FAR); interp('BEZIER')
# --- 14. le vent emporte le chat de la boulangère en haut de la tour
PB14 = (8.5, -10.0, ZW + 1.32); tp(BOU, s(13), PB14, -PI / 2, 0.42); SE(BOU, s(13), 'worried')
CAT0 = (CTX, -9.2, CTH + ZW + 0.2); CATT = (TX + 2.1, TY - 1.4, TH + 0.05)
interp('CONSTANT'); key(CAT, 1, loc=FAR); fk(CAT, s(13), loc=CAT0, rot=(0, 0, -PI / 2)); interp('BEZIER')
TW = s(14) + 0.6
fk(CAT, TW, loc=CAT0, rot=(0, 0, -PI / 2)); fk(CAT, TW + 1.0, loc=(4.0, 0.0, 9.0), rot=(3.0, 0, 1.0)); fk(CAT, TW + 2.0, loc=(-6.0, 15.0, 17.0), rot=(6.0, 1.0, 2.0))
fk(CAT, s(15) - 0.4, loc=CATT, rot=(2 * PI, 0, PI / 2 + 2 * PI))
SE(BOU, TW + 0.2, 'scared')
tp(BOU, s(15), FAR, 0.0, 1.0)
# --- 15-16. les pompiers et l'échelle trop courte
PT = (0.0, 26.0, 0.0); RT = 0.0
interp('CONSTANT'); key(TRK, 1, loc=FAR); fk(TRK, s(15), loc=PT, rot=(0, 0, PI / 2)); fk(TRK, s(19), loc=FAR); interp('BEZIER')
fk(LAD, s(15), rot=(0, 0, 0)); fk(LADS, s(15), scale=(1, 3, 1))
fk(LAD, s(15) + 0.8, rot=(0.75, 0, 0)); fk(LADS, s(15) + 0.8, scale=(1, 3, 1)); fk(LADS, s(16) + 0.1, scale=(1, 9.5, 1))
for k, (c, p) in enumerate(((PO1, (2.6, 23.0, 0.02)), (PO2, (2.6, 29.0, 0.02)))):
    tp(c, s(15), p, face_to(p[:2], (TX, TY)), 1.0); SE(c, s(15), 'determined'); SE(c, s(16), 'worried')
    pose(c, s(16) + 0.1, s(17), armL=(-2.6, 0, 0.3) if k else (0, 0, 0.5), armR=(0, 0, -0.5) if k else (-2.6, 0, -0.3))
    tp(c, s(17), (p[0] + 1.0, p[1], 0.02), face_to(p[:2], (TX, TY)))
    tp(c, s(19), FAR, 0.0)
# --- 17-18. le facteur essaie de rire, impossible
PF17 = (-3.4, 20.6, GRD); tp(FAC, s(17), PF17, face_to(PF17[:2], (2.0, 14.0)), 1.0); SE(FAC, s(17), 'grin')  if False else SE(FAC, s(17), 'happy')
for i, f_ in enumerate(range(F(s(17)), F(s(18)), 6)): key(FAC['torso'], f_, rot=(0.05 * (i % 2), 0, 0))
SE(FAC, s(18), 'sad'); pose(FAC, s(18) + 0.1, s(19), armL=(0, 0, 0.3), armR=(0, 0, -0.3))
# --- 19-25. Malik enlève son pansement, raconte la blague à toute la place
P19 = (-1.6, 26.0, 0.02); R19 = face_to(P19[:2], (-9.0, 26.0))
tp(MA, s(19), P19, R19, 1.0); SE(MA, s(19), 'determined')
pose(MA, s(19) + 0.2, s(19) + 1.3, armR=(-2.4, 0, -0.3))
SE(MA, s(19) + 1.3, 'smile'); parle(MA, s(19) + 1.5, s(22) - 0.1)
pose(MA, s(20) + 0.1, s(21) - 0.1, armR=(-1.2, 0, -0.9)); SE(MA, s(21), 'happy')
pose(MA, s(21) + 0.1, s(22) - 0.1, armL=(-2.6, 0, 0.4), armR=(-2.6, 0, -0.4))
tp(FAC, s(19), (-4.4, 21.5, GRD), face_to((-4.4, 21.5), P19[:2])); SE(FAC, s(19), 'sad')
PBB = (-4.8, 29.2, GRD); tp(BOU, s(19), PBB, face_to(PBB[:2], P19[:2]), 0.42); SE(BOU, s(19), 'sad')
for k, c in enumerate(CROWD):
    p = (-6.5 - (k % 4) * 1.9, 20.2 + 2.3 * k * 0.8 + (k % 2) * 0.6, GRD); tp(c, s(19), p, face_to(p[:2], P19[:2]), 0.9); SE(c, s(19), 'neutral')
    vivant(c, s(19), END, k)
SE(BOU, s(23), 'laugh'); rire(BOU, s(23), s(28)); grow(BOU, s(23) + 0.1, s(23) + 0.8, 0.42, 0.55)
rire(FAC, s(24), s(29)); grow(FAC, s(24) + 0.05, s(24) + 0.7, 1.0, 1.35)
for k, c in enumerate(CROWD):
    rire(c, s(25) + 0.05 * k, s(29), k); grow(c, s(25) + 0.05 * k, s(25) + 0.8, 0.9, 1.1 + 0.08 * (k % 3))
# --- 26. Malik rit si fort qu'il devient plus grand que la tour
P26 = (-5.2, TY + 1.4, GRD); R26 = -PI / 2 + 0.0
tp(MA, s(26), P26, R26); rire(MA, s(26), s(27)); grow(MA, s(26) + 0.1, s(27) - 0.3, 1.0, 5.6)
for c in (FAC, BOU) + tuple(CROWD):   # la foule recule hors de ses pieds
    pass
# --- 27. il attrape le chat du bout des doigts et le pose dans les bras de la boulangère
SE(MA, s(27), 'happy'); interp('BEZIER')
fk(MA['armR'], s(27), rot=(0, 0, 0)); fk(MA['armR'], s(27) + 1.1, rot=(-2.45, 0, 0.15)); fk(MA['armR'], s(27) + 1.6, rot=(-2.45, 0, 0.15))
fk(MA['armR'], s(28) - 0.4, rot=(-0.55, 0, -0.1)); fk(MA['armR'], s(28) + 0.3, rot=(0, 0, 0))
fk(MA['head'], s(27), rot=(0, 0, 0)); fk(MA['head'], s(27) + 0.8, rot=(-0.5, 0, 0)); fk(MA['head'], s(28) - 0.6, rot=(0.45, 0, 0))
CHB = (PBB[0] + 0.0, PBB[1] - 0.25, GRD + 0.42 * 2.3 * 1.3)
fk(CAT, s(27) + 1.4, loc=CATT, rot=(0, 0, PI / 2)); fk(CAT, s(27) + 2.0, loc=(CATT[0] + 0.4, CATT[1] + 0.2, CATT[2] + 0.6), rot=(0, 0, PI / 2 + 0.3))
fk(CAT, s(28) - 0.4, loc=CHB, rot=(0, 0, PI / 2 + 0.6))
tp(BOU, s(27), (PBB[0], PBB[1], GRD), face_to(PBB[:2], P26[:2]), 0.55)
pose(BOU, s(28) - 0.5, s(28), armL=(-1.4, 0, 0.3), armR=(-1.4, 0, -0.3), back=False)
# --- 28. la boulangère voit enfin par-dessus son comptoir (le chat dans les bras)
P28 = (8.6, -10.0, ZW); tp(BOU, s(28), P28, -PI / 2, 0.75); SE(BOU, s(28), 'laugh'); rire(BOU, s(28) + 0.5, s(29))
pose(BOU, s(28), s(28) + 0.5, armL=(-1.4, 0, 0.3), armR=(-1.4, 0, -0.3))
interp('CONSTANT'); fk(CAT, s(28), loc=(P28[0] - 0.75, P28[1], ZW + 0.75 * 1.9), rot=(0, 0, -PI / 2)); fk(CAT, s(29), loc=FAR); interp('BEZIER')
tp(BOU, s(29), FAR, 0.0, 1.0)
tp(MA, s(28), FAR, 0.0, 1.0)
# --- 29. chaque lundi : Malik sur l'estrade avec le mégaphone, la foule rigole (et grandit)
P29 = (STX, STY, 0.9); tp(MA, s(29), P29, face_to(P29[:2], (2.0, 26.0)), 1.0); SE(MA, s(29), 'happy'); parle(MA, s(29) + 0.05, s(30) - 0.1)
pose(MA, s(29) + 0.05, s(30) - 0.1, armR=(-1.5, 0, 0.0))
for k, c in enumerate(CROWD):
    p = (-4.0 + (k % 3) * 1.4, 18.5 + k * 1.6, GRD); tp(c, s(29), p, face_to(p[:2], P29[:2]), 0.9); rire(c, s(29) + 0.6 + 0.1 * k, s(30), k)
    grow(c, s(29) + 0.6, s(30) - 0.2, 0.9, 1.25)
tp(FAC, s(29), (-1.8, 23.0, 0.02), face_to((-1.8, 23.0), P29[:2]), 1.35); rire(FAC, s(29) + 0.3, s(30))
# --- 30-31. la question : Malik face caméra, panneaux RIRE / PLEURS
P30 = (-2.0, 12.0, 0.02); R30 = face_to(P30[:2], (2.0, 6.0))
tp(MA, s(30), P30, R30, 1.0); SE(MA, s(30), 'smile'); parle(MA, s(30) + 0.05, END - 0.5); SE(MA, s(31), 'happy')
pose(MA, s(31) + 0.1, END, armL=(-1.4, 0, 0.6), armR=(-1.4, 0, -0.6), back=False)
for c in CROWD: tp(c, s(30), FAR, 0.0, 0.9)
tp(FAC, s(30), FAR, 0.0, 1.0)
PRI = panneau('R_rire', 'RIRE', (P30[0] - 2.4, P30[1] - 0.5, 3.9), (2.2, 0.15, 1.0), (0.3, 0.85, 0.35), 0.6, TXT_K, rotz=R30)
PLE = panneau('R_pleurs', 'PLEURS', (P30[0] + 2.5, P30[1] + 1.0, 3.9), (2.4, 0.15, 1.0), (0.35, 0.65, 1.0), 0.55, TXT_K, rotz=R30)
for o in (PRI, PLE): hide_at(o, [(s(30), END)])

# ================================================================== vie + clignements
for k, c in enumerate(ALLC): blink(c, 0, END, seed=k)

# ================================================================== caméras
def sh(nm, t0, t1, lens, p0, g0, p1=None, g1=None, env='day', **kw):
    shot(nm, t0, t1, lens, (p0, g0), (p1 or p0, g1 or g0), env, **kw)
def to_(p, dz): return (p[0], p[1], p[2] + dz)
sh('c00', 0, s(1), 26, (3.0, 21.0, 3.2), to_(P0, 3.2), (2.4, 21.3, 4.2), to_(P0, 4.6), crash=0.8)
sh('c01', s(1), s(2), 30, (0.5, 3.0, 2.6), (PG[0], PG[1], 2.3), (0.2, 3.4, 2.6))
sh('c02', s(2), s(3), 20, (0.6, 22.0, 2.2), (0.0, 44.0, 6.0), (0.6, 22.4, 2.0), (0.0, 44.0, 11.0), ease=True)
sh('c03', s(3), s(4), 22, (-1.0, 24.0, 6.5), (6.5, 37.0, 6.0), (-0.8, 24.6, 6.5))
sh('c04', s(4), s(5), 26, (2.0, -15.5, 2.2), (6.0, -10.0, 1.6), (2.3, -15.2, 2.2))
sh('c05', s(5), s(6), 28, (2.2, -12.5, 3.2), (CTX + 1.0, -10.0, 2.8), (2.5, -12.2, 3.2))
sh('c06', s(6), s(7), 22, (0.5, -24.0, 3.0), (-8.5, -12.0, 3.4), (0.8, -23.4, 3.0))
sh('c07', s(7), s(8), 20, (-1.0, -21.0, 2.5), (-14.0, -10.0, 12.0), (-1.0, -20.5, 2.5), (-14.0, -10.0, 14.0), ease=True)
sh('c08', s(8), s(10), 28, (1.3, 3.0, 2.9), (P8[0], P8[1], 3.0), (1.2, 3.6, 3.0))
sh('c10', s(10), s(11), 28, (1.6, 14.5, 3.0), (5.8, 20.6, 2.9), (1.9, 14.9, 3.0))
sh('c11', s(11), s(12), 24, (XC - 2.5, 5.6, 4.0), (XC, -1.0, 2.2), (XC - 2.2, 5.4, 4.0))
sh('c12', s(12), s(13), 24, (XC + 7.0, -1.5, 3.2), (XC + 3.0, 3.0, 2.0), (XC + 6.8, -1.2, 3.2))
sh('c13', s(13), s(14), 20, (2.5, -26.0, 2.2), (0.0, 0.0, 6.0), (2.5, -25.0, 2.2), env='gris')
sh('c14a', s(14), TW + 1.1, 26, (2.5, -14.5, 3.2), (CTX, -9.5, 2.8), (2.8, -14.2, 3.4), (5.0, -6.0, 5.0), env='gris')
sh('c14b', TW + 1.1, s(15), 22, (3.0, 8.0, 3.0), (TX + 2.0, TY - 1.4, 16.0), (2.8, 8.4, 3.0), env='gris')
sh('c15', s(15), s(17), 20, (3.6, 11.0, 2.6), (-6.0, 26.0, 10.0), (3.4, 11.4, 2.6), (-7.0, 26.0, 12.0), env='gris')
sh('c17', s(17), s(19), 28, (0.4, 15.0, 2.9), (PF17[0], PF17[1], 3.0), (0.2, 15.4, 3.0), env='gris')
sh('c19', s(19), s(20), 26, (-5.0, 23.0, 3.4), (P19[0], P19[1], 3.2), (-4.8, 23.3, 3.4))
sh('c20', s(20), s(22), 22, (-8.0, 33.5, 5.8), (P19[0], P19[1], 2.8), (-7.8, 33.2, 5.7))
sh('c22', s(22), s(23), 20, (2.5, 16.0, 6.0), (-7.5, 26.0, 2.0), (2.3, 16.3, 6.0))
sh('c23', s(23), s(24), 26, (-1.2, 31.5, 2.2), (PBB[0], PBB[1], 1.3), (-1.4, 31.3, 2.2))
sh('c24', s(24), s(25), 26, (0.5, 23.5, 3.2), (-4.4, 21.5, 3.6), (0.3, 23.4, 3.3))
sh('c25', s(25), s(26), 18, (3.0, 14.0, 5.0), (-8.0, 26.0, 2.6), (3.2, 14.6, 5.4))
sh('c26', s(26), s(27), 18, (2.0, 8.0, 1.6), (-6.0, 27.0, 13.0), (2.4, 6.5, 1.8), (-6.0, 27.0, 17.0), ease=True)
sh('c27', s(27), s(28), 18, (6.0, 9.0, 4.0), (-8.0, 26.0, 11.0), (6.0, 9.5, 3.0), (-6.0, 27.0, 6.0), ease=True)
sh('c28', s(28), s(29), 26, (2.6, -13.0, 3.0), (P28[0], P28[1], 2.6), (2.9, -12.7, 3.0))
sh('c29', s(29), s(30), 20, (-12.0, 13.5, 4.5), (STX + 1.5, STY + 1.5, 3.4), (-11.7, 13.9, 4.5))
sh('c30', s(30), END, 26, (1.0, 3.5, 3.1), (P30[0], P30[1], 3.0), (0.9, 4.0, 3.1), ease=True)
json.dump(FXT, open(os.path.join(D, 'fxt.json'), 'w'))
render(D, LASTF)

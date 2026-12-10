"""La ville dessin animé (plein jour, couleurs vives) : rue nord-sud (x = 0), trottoirs, maisons colorées, arbres ronds,
nuages, collines, + lieux nommés : place de l'horloge, école, boulangerie, piscine.
Repère : rue de x -4.5 à 4.5, trottoirs jusqu'à ±7.5 (z = 0.2), y de -60 à 90."""
import bpy, math, random
from toon import mat, box, sphere, capsule, text, empty, torus, cone
from mathutils import Vector

def cyl(name, r, h, loc, m, parent=None, rot=(0, 0, 0), r2=None, segs=32):
    return cone(name, r, h, loc, m, parent, rot, r2, segs)

def roof(name, w, d, h, loc, m, rotz=0.0):
    """Toit à deux pans (prisme) arrondi."""
    import bmesh
    bm = bmesh.new()
    v = [bm.verts.new(p) for p in ((-w / 2, -d / 2, 0), (w / 2, -d / 2, 0), (w / 2, d / 2, 0), (-w / 2, d / 2, 0), (0, -d / 2, h), (0, d / 2, h))]
    for f in ((0, 1, 4), (3, 5, 2), (0, 4, 5, 3), (1, 2, 5, 4), (0, 3, 2, 1)): bm.faces.new([v[i] for i in f])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    o.location = loc; o.rotation_euler = (0, 0, rotz)
    md = o.modifiers.new('bev', 'BEVEL'); md.width = 0.12; md.segments = 3
    return o

ZW = 0.2   # trottoirs
HOUSE_COLS = [(1.0, 0.55, 0.55), (0.55, 0.8, 1.0), (1.0, 0.85, 0.4), (0.6, 0.9, 0.6), (0.85, 0.65, 1.0), (1.0, 0.7, 0.45), (0.5, 0.85, 0.85)]
ROOF_COLS = [(0.85, 0.25, 0.2), (0.25, 0.4, 0.75), (0.45, 0.3, 0.6), (0.2, 0.55, 0.4)]

def maison(pre, x, y, face, k, rnd, w=8.0, d=7.0):
    """Maison colorée ; face = +1 (façade vers +X) ou -1 (vers -X)."""
    floors = rnd.choice((2, 2, 3)); H = 3.4 * floors
    W_ = mat('mur%d' % (k % 7), HOUSE_COLS[k % 7], 0.75)
    box(pre + '_h', (d, w, H), (x, y, H / 2), W_, bevel=0.15)
    roof(pre + '_r', d + 0.8, w + 0.6, 2.6, (x, y, H), mat('toit%d' % (k % 4), ROOF_COLS[k % 4], 0.6), 0.0)
    fx = x + face * d / 2
    WIN = mat('vitre', (0.65, 0.85, 1.0), 0.15, (0.5, 0.7, 0.9), 0.3); FR = mat('cadre', (0.98, 0.98, 0.98), 0.5)
    for fl in range(floors):
        for sy in (-1, 1):
            if fl == 0 and sy == -1: continue
            z = 1.9 + 3.4 * fl; yy = y + sy * w / 4
            box(pre + '_wf', (0.2, 1.7, 1.7), (fx + face * 0.05, yy, z), FR, bevel=0.05)
            box(pre + '_w', (0.25, 1.4, 1.4), (fx + face * 0.08, yy, z), WIN, bevel=0.03)
            box(pre + '_sh', (0.15, 0.5, 1.6), (fx + face * 0.1, yy - 1.1, z), mat('volet%d' % (k % 3), ((0.2, 0.5, 0.3), (0.3, 0.35, 0.7), (0.75, 0.35, 0.2))[k % 3], 0.6), bevel=0.04)
    box(pre + '_door', (0.25, 1.5, 2.6), (fx + face * 0.08, y - w / 4, 1.3 + ZW), mat('porte%d' % (k % 3), ((0.55, 0.3, 0.15), (0.15, 0.4, 0.7), (0.8, 0.2, 0.25))[k % 3], 0.5), bevel=0.06)
    sphere(pre + '_knob', 0.09, (fx + face * 0.25, y - w / 4 + 0.5, 1.4 + ZW), mat('laiton', (1, 0.8, 0.3), 0.3, metal=0.6))
    # buissons fleuris devant
    for j in range(3):
        sphere(pre + '_bu', 0.6, (fx + face * 0.7, y + 0.6 + j * 1.0, 0.5), mat('buisson', (0.25, 0.65, 0.25), 0.8))
        sphere(pre + '_fl', 0.14, (fx + face * 1.1, y + 0.4 + j * 1.0, 0.9), mat('fleur%d' % (j % 3), ((1, 0.3, 0.45), (1, 0.85, 0.2), (0.75, 0.45, 1))[j % 3], 0.5))

def arbre(pre, loc, s=1.0, k=0):
    cyl(pre + '_t', 0.28 * s, 2.6 * s, (loc[0], loc[1], 1.3 * s), mat('tronc', (0.5, 0.32, 0.18), 0.8))
    G = mat('feuille%d' % (k % 3), ((0.3, 0.7, 0.25), (0.4, 0.75, 0.2), (0.25, 0.6, 0.3))[k % 3], 0.8)
    for dx, dy, dz, r in ((0, 0, 3.4, 1.5), (0.8, 0.3, 2.9, 1.0), (-0.7, -0.4, 3.0, 1.05), (0.1, 0.6, 4.2, 1.0)):
        sphere(pre + '_f', r * s, (loc[0] + dx * s, loc[1] + dy * s, dz * s), G, seg=24, ring=12)

def nuage(pre, loc, s=1.0, seed=0):
    rnd = random.Random(seed); C = mat('nuage', (1, 1, 1), 0.9, (1, 1, 1), 0.35)
    for k in range(6):
        sphere(pre, rnd.uniform(1.6, 2.6) * s, (loc[0] + rnd.uniform(-3, 3) * s, loc[1] + rnd.uniform(-1, 1) * s, loc[2] + rnd.uniform(-0.5, 0.8) * s), C, seg=20, ring=10, scale=(1, 1, 0.75))

def ciel(sc, top=(0.25, 0.55, 1.0), hor=(0.75, 0.9, 1.0), strength=1.0, name='ciel'):
    w = bpy.data.worlds.new(name); w.use_nodes = True; nt = w.node_tree
    bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = (*hor, 1)
    ramp.color_ramp.elements[1].position = 0.45; ramp.color_ramp.elements[1].color = (*top, 1)
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], ramp.inputs[0]); nt.links.new(ramp.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = strength
    return w

def ville(seed=5, ymin=-60, ymax=95, skip=()):
    rnd = random.Random(seed)
    GR = mat('herbe', (0.32, 0.68, 0.22), 0.9)
    box('V_sol', (400, 400, 0.2), (0, 0, -0.1), GR, bevel=0)
    ROAD = mat('route', (0.3, 0.31, 0.35), 0.85); SW = mat('trottoir', (0.82, 0.8, 0.76), 0.85)
    box('V_route', (9, ymax - ymin, 0.1), (0, (ymin + ymax) / 2, 0.02), ROAD, bevel=0)
    for y in range(ymin, ymax, 6): box('V_ligne', (0.25, 2.8, 0.02), (0, y + 1.5, 0.08), mat('ligne', (1, 0.95, 0.85), 0.6), bevel=0)
    for s_ in (-1, 1):
        box('V_trot', (3.0, ymax - ymin, ZW), (s_ * 6.0, (ymin + ymax) / 2, ZW / 2), SW, bevel=0.05)
        box('V_bord', (0.3, ymax - ymin, ZW + 0.05), (s_ * 4.6, (ymin + ymax) / 2, (ZW + 0.05) / 2), mat('bordure', (0.95, 0.95, 0.93), 0.7), bevel=0.05)
    k = 0
    for s_ in (-1, 1):
        for y in range(ymin + 5, ymax - 5, 15):
            if any(abs(s_ * 12 - a) < 1 and abs(y - b) < 7.5 for a, b in skip): continue
            maison('V_m%d' % k, s_ * 12.0, y, -s_, k, rnd); k += 1
            arbre('V_a%d' % k, (s_ * 6.8, y + 7.5, ZW), rnd.uniform(0.9, 1.15), k)
            # lampadaire
            cyl('V_lp', 0.1, 4.5, (s_ * 5.0, y + 3.5, 2.25 + ZW), mat('poteau', (0.2, 0.25, 0.3), 0.5), segs=12)
            sphere('V_lpb', 0.3, (s_ * 5.0, y + 3.5, 4.7 + ZW), mat('lampe', (1, 0.97, 0.85), 0.3, (1, 0.9, 0.6), 1.0))
    # collines et arbres au loin
    for j in range(14):
        a = j / 14 * 2 * math.pi
        sphere('V_col', rnd.uniform(25, 40), (120 * math.cos(a), 30 + 120 * math.sin(a), -12), mat('colline%d' % (j % 2), ((0.35, 0.62, 0.3), (0.3, 0.55, 0.32))[j % 2], 0.95), seg=32, ring=16, scale=(1.4, 1.4, 0.6))
    for j in range(40):
        x = rnd.choice((-1, 1)) * rnd.uniform(22, 60); y = rnd.uniform(ymin, ymax + 20)
        arbre('V_af', (x, y, 0), rnd.uniform(1.0, 1.6), j)
    for j in range(12): nuage('V_nu', (rnd.uniform(-90, 90), rnd.uniform(-20, 160), rnd.uniform(35, 55)), rnd.uniform(1.5, 2.6), j)

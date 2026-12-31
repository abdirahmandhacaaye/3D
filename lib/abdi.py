# Abdi = avatar 1 du nouvel outil (long manteau, cheveux en pics avec mèche blanche, l'air à moitié endormi).
# Les formes viennent du nouvel outil ; le visage (dessiné par le moteur) est refait ici en petites pièces.
import bpy, os, math
from mathutils import Vector, Matrix
from aura_import import importe, _node_mat

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
COAT = (0.05, 0.05, 0.058)

def _m(name, col, rough=0.5, emit=0.0):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    return m

def _piece(name, kind, size, loc, mat, parent, rot=(0, 0, 0)):
    if kind == 'sphere': bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1, location=(0, 0, 0))
    elif kind == 'cube': bpy.ops.mesh.primitive_cube_add(size=2, location=(0, 0, 0))
    else: bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=1, depth=2, location=(0, 0, 0))
    o = bpy.context.object; o.name = name; o.scale = size; o.rotation_euler = rot; o.location = loc
    if kind != 'cube': bpy.ops.object.shade_smooth()
    else:
        bv = o.modifiers.new('bv', 'BEVEL'); bv.width = min(size) * 0.6; bv.segments = 3
    o.data.materials.append(mat)
    bpy.context.view_layer.update(); mw = o.matrix_world.copy(); o.parent = parent; o.matrix_parent_inverse = parent.matrix_world.inverted(); o.matrix_world = mw
    return o

def _pan(name, parent, k):
    """bas du long manteau, ouvert devant, un peu évasé"""
    import bmesh
    me = bpy.data.meshes.new(name + '_pan'); bm = bmesh.new(); rows = []
    NA, NZ, gap = 28, 8, math.radians(58)
    for j in range(NZ + 1):
        u = j / NZ; z = (1.38 - 1.22 * u) * k; rx = (0.70 + 0.16 * u) * k; ry = (0.42 + 0.14 * u) * k
        row = []
        for i in range(NA + 1):
            a = -math.pi / 2 + gap + (2 * math.pi - 2 * gap) * i / NA
            row.append(bm.verts.new((rx * math.cos(a) - 0.035 * k, ry * math.sin(a), z)))
        rows.append(row)
    for j in range(NZ):
        for i in range(NA): bm.faces.new((rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]))
    bm.to_mesh(me); o = bpy.data.objects.new(name + '_pan', me); bpy.context.scene.collection.objects.link(o)
    for p_ in me.polygons: p_.use_smooth = True
    so = o.modifiers.new('ep', 'SOLIDIFY'); so.thickness = 0.035 * k
    o.modifiers.new('sub', 'SUBSURF').levels = 2
    me.materials.append(_node_mat(name + '_panm', 'tissu', COAT))
    mw = o.matrix_world.copy(); o.parent = parent; o.matrix_parent_inverse = parent.matrix_world.inverted(); o.matrix_world = mw
    return o

def abdi(name='ABDI', loc=(0, 0, 0), rotz=0.0, scale=0.25, objet='bol'):
    """objet : 'bol' (bol + cuillère du moteur), 'cuillere' (seulement la cuillère dans la bouche) ou None."""
    rec = {8: ('bois', (0.62, 0.4, 0.2)), 51: ('bois', (0.5, 0.28, 0.12)), 35: ('tissu', COAT), 42: ('cuir', (0.12, 0.055, 0.03)), 49: ('cuir', (0.12, 0.055, 0.03))}
    A = importe(os.path.join(R, 'assets_aura', 'nox.json.gz'), name, (0, 0, 0), 0.0, scale, rec)
    for i in (12, 14, 19, 21, 26): pass
    A[35].hide_render = True; A[35].hide_viewport = True   # pan du manteau simulé par le moteur : refait ci-dessous
    bpy.context.view_layer.update(); A['pan'] = _pan(name, A[1], scale / 0.25)
    A[7].rotation_euler.x += -0.45   # la cuillère sort devant l'écharpe
    if objet != 'bol':
        for i in (50, 51, 52): A[i].hide_render = True; A[i].hide_viewport = True
    if objet is None: A[8].hide_render = True
    bpy.context.view_layer.update()
    H = A[4]   # articulation de la tête
    k = scale / 0.25
    SK = _m(name + '_peauf', (0.55, 0.355, 0.25), 0.5); BK = _m(name + '_trait', (0.03, 0.025, 0.03), 0.4)
    WH = _m(name + '_blanc', (0.95, 0.93, 0.88), 0.3); IR = _m(name + '_iris', (0.85, 0.62, 0.14), 0.3)
    BA = _m(name + '_pans', (0.93, 0.82, 0.66), 0.8); SH = _m(name + '_reflet', (1, 1, 1), 0.2, 3.0)
    cx, fy = -0.035 * k, -0.425 * k
    A['eyes'] = []; A['lids'] = []
    for s_ in (-1, 1):
        x = cx + s_ * 0.115 * k; z = 3.0 * k
        _piece(name + '_oeil%d' % s_, 'sphere', (0.058 * k, 0.012 * k, 0.05 * k), (x, fy, z), WH, H)
        _piece(name + '_iris%d' % s_, 'sphere', (0.033 * k, 0.012 * k, 0.036 * k), (x + 0.004 * k, fy - 0.006 * k, z - 0.008 * k), IR, H)
        _piece(name + '_pup%d' % s_, 'sphere', (0.015 * k, 0.01 * k, 0.018 * k), (x + 0.004 * k, fy - 0.012 * k, z - 0.008 * k), BK, H)
        _piece(name + '_ref%d' % s_, 'sphere', (0.006 * k, 0.004 * k, 0.006 * k), (x + 0.016 * k, fy - 0.016 * k, z + 0.004 * k), SH, H)
        # paupière lourde (l'air endormi) : bloc couleur peau + trait noir
        lid = _piece(name + '_paup%d' % s_, 'sphere', (0.066 * k, 0.02 * k, 0.03 * k), (x, fy - 0.004 * k, z + 0.022 * k), SK, H)
        _piece(name + '_paupt%d' % s_, 'cyl', (0.006 * k, 0.006 * k, 0.062 * k), (x, fy - 0.022 * k, z + 0.0 * k), BK, H, rot=(0, math.pi / 2, s_ * -0.08))
        A['lids'].append(lid)
        _piece(name + '_sourcil%d' % s_, 'cube', (0.055 * k, 0.008 * k, 0.011 * k), (x - s_ * 0.004 * k, fy - 0.006 * k, z + 0.095 * k), BK, H, rot=(0, s_ * -0.12, 0))
    _piece(name + '_bouche', 'cube', (0.035 * k, 0.006 * k, 0.006 * k), (cx + 0.01 * k, fy - 0.004 * k, 2.83 * k), BK, H, rot=(0, -0.1, 0))
    _piece(name + '_pansement', 'cube', (0.05 * k, 0.006 * k, 0.026 * k), (cx + 0.2 * k, fy + 0.012 * k, 2.89 * k), BA, H, rot=(0, 0.35, 0))
    root = A['root']; root.location = loc; root.rotation_euler = (math.pi / 2, 0, rotz)
    return A

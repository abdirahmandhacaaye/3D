import os
# Importe dans Blender un avatar exporté du nouvel outil (aura-reel) : hiérarchie des articulations,
# formes, couleurs par sommet, et matières refaites en Blender (laine, peau, cheveux, cuir, bois...).
import bpy, json, base64, math
import numpy as np
from mathutils import Matrix

_MC = {}
def _node_mat(key, kind, color=None, use_vc=False):
    if key in _MC: return _MC[key]
    m = bpy.data.materials.new(key); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']
    if use_vc:
        a = N.new('ShaderNodeAttribute'); a.attribute_name = 'col'
        # couleurs du moteur en linéaire, très sombres : on les éclaircit un peu pour la lumière de Blender
        if kind == 'cheveux':   # alpha du moteur = mèche claire
            r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = 0.7; r.color_ramp.elements[0].color = (*color, 1)
            r.color_ramp.elements[1].position = 0.9; r.color_ramp.elements[1].color = (0.82, 0.8, 0.76, 1)
            L.new(a.outputs['Alpha'], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color'])
        else:
            L.new(a.outputs['Color'], b.inputs['Base Color'])
    elif color is not None:
        b.inputs['Base Color'].default_value = (*color, 1)
    tc = N.new('ShaderNodeTexCoord')
    def bump(scale, strength, wave=False, dist=0.0):
        if wave:
            t = N.new('ShaderNodeTexWave'); t.wave_type = 'BANDS'; t.bands_direction = 'X'; t.inputs['Scale'].default_value = scale
            t.inputs['Distortion'].default_value = dist; t.inputs['Detail'].default_value = 2
        else:
            t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 6
        L.new(tc.outputs['Object'], t.inputs['Vector'])
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = strength
        L.new(t.outputs['Fac' if wave else 'Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    if kind == 'laine':
        b.inputs['Roughness'].default_value = 1.0; b.inputs['Sheen Weight'].default_value = 0.8
        # tricot : colonnes de mailles en V (bandes verticales x bandes en dents de scie)
        w1 = N.new('ShaderNodeTexWave'); w1.wave_type = 'BANDS'; w1.bands_direction = 'X'; w1.inputs['Scale'].default_value = WS[0]
        w2 = N.new('ShaderNodeTexWave'); w2.wave_type = 'BANDS'; w2.bands_direction = 'Z'; w2.wave_profile = 'SAW'; w2.inputs['Scale'].default_value = WS[0] * 1.3
        L.new(tc.outputs['Object'], w1.inputs['Vector']); L.new(tc.outputs['Object'], w2.inputs['Vector'])
        mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(w1.outputs['Fac'], mu.inputs[0]); L.new(w2.outputs['Fac'], mu.inputs[1])
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.8; bp.inputs['Distance'].default_value = 0.05
        L.new(mu.outputs['Value'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    elif kind == 'peau':  b.inputs['Roughness'].default_value = 0.5; b.inputs['Subsurface Weight'].default_value = 0.15; b.inputs['Subsurface Radius'].default_value = (0.5, 0.2, 0.1); b.inputs['Subsurface Scale'].default_value = 0.05
    elif kind == 'cheveux': b.inputs['Roughness'].default_value = 0.45; b.inputs['Coat Weight'].default_value = 0.15; bump(8, 0.08)
    elif kind == 'tissu': b.inputs['Roughness'].default_value = 0.8; b.inputs['Sheen Weight'].default_value = 0.1; bump(140, 0.2)
    elif kind == 'cuir':  b.inputs['Roughness'].default_value = 0.45; bump(90, 0.15)
    elif kind == 'bois':  b.inputs['Roughness'].default_value = 0.55; bump(25, 0.25, wave=True, dist=4)
    elif kind == 'or':    b.inputs['Roughness'].default_value = 0.3; b.inputs['Metallic'].default_value = 1.0
    else:                 b.inputs['Roughness'].default_value = 0.6
    _MC[key] = m; return m

WS = [3.2]; MAXI = [6000]
def _is_colour(C):
    # vraies couleurs (et pas des masques 0/1 utilisés par les calculs du moteur)
    v = np.unique(np.round(C[:, :3], 2))
    return len(v) > 6 and C[:, :3].max() <= 1.01
KIND = {1: 'laine', 2: 'peau', 3: 'cheveux', 5: 'bois', 9: 'tissu', 21: 'autre', 23: 'tissu'}

def _arr(s, dt): return np.frombuffer(base64.b64decode(s), dtype=dt)

def importe(path, name, loc=(0, 0, 0), rotz=0.0, scale=0.25, recolor=None):
    """Crée l'avatar. scale : le moteur mesure ~16 unités de haut, Blender ~4 (même taille que bloc()).
    recolor : dict {id de pièce: (r,g,b)} pour changer les couleurs d'une pièce. Renvoie {id: objet}."""
    import gzip
    if not os.path.exists(path) and os.path.exists(path + '.gz'): path = path + '.gz'
    D = json.load(gzip.open(path) if path.endswith('.gz') else open(path))
    root = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(root)
    root.location = loc; root.rotation_euler = (math.pi / 2, 0, rotz); root.scale = (scale,) * 3
    O = {}
    for e in D:
        if 'pos' in e:
            P = _arr(e['pos'], np.float32).reshape(-1, 3); I = _arr(e['idx'], np.uint32).reshape(-1, 3) if 'idx' in e else np.arange(len(P) // 3 * 3).reshape(-1, 3)
            Cv = _arr(e['col'], np.float32).reshape(-1, 4).copy() if 'col' in e else None
            # copies (arbres, épis, pavés...) : on fusionne toutes les copies en une seule forme
            Ms = None
            if 'iattr' in e and all(k in e['iattr'] for k in ('i0', 'i1', 'i2', 'i3')):
                rows = [_arr(e['iattr'][k][1], np.float32).reshape(-1, 4) for k in ('i0', 'i1', 'i2')]
                rows.append(np.tile(np.float32([0, 0, 0, 1]), (len(rows[0]), 1)))
                Ms = np.stack(rows, axis=1)          # i0..i2 = lignes de la matrice (translation en 4e colonne), i3 = données du moteur
            elif 'inst' in e:
                Ms = _arr(e['inst'], np.float32).reshape(-1, 4, 4).transpose(0, 2, 1)
            if Ms is not None:
                n = min(len(Ms), int(MAXI[0]))
                Ms = Ms[np.linspace(0, len(Ms) - 1, n).astype(int)] if len(Ms) > n else Ms
                Ph = np.c_[P, np.ones(len(P))]
                P = np.concatenate([(Ph @ M.T)[:, :3] for M in Ms]).astype(np.float32)
                I = np.concatenate([I + k * (len(Ph)) for k in range(len(Ms))])
                if Cv is not None: Cv = np.tile(Cv, (len(Ms), 1))
                e = dict(e); e.pop('nor', None)
            me = bpy.data.meshes.new('%s_%d' % (name, e['id']))
            me.vertices.add(len(P)); me.vertices.foreach_set('co', P.ravel())
            me.loops.add(I.size); me.loops.foreach_set('vertex_index', I.ravel().astype(np.int32))
            me.polygons.add(len(I)); me.polygons.foreach_set('loop_start', np.arange(0, I.size, 3, dtype=np.int32)); me.polygons.foreach_set('loop_total', np.full(len(I), 3, np.int32))
            me.update(); me.validate(clean_customdata=False)
            me.polygons.foreach_set('use_smooth', np.ones(len(I), bool))
            if 'nor' in e:
                Nn = _arr(e['nor'], np.float32).reshape(-1, 3)
                try: me.normals_split_custom_set_from_vertices([tuple(v) for v in Nn])
                except Exception: pass
            M_ = e['mat']; vc = Cv is not None and 'VC' in M_['def'] and (M_['M'] in (23, 3) or (M_['M'] in (21, 24, 25) and _is_colour(Cv)))
            if vc:
                C = Cv
                if M_['M'] != 3: C[:, 3] = 1
                at = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', C.ravel())
            kind = KIND.get(M_['M'], 'autre'); col = tuple(M_['cA'] or (0.8, 0.8, 0.8))
            if recolor and e['id'] in recolor: kind, col = recolor[e['id']]; vc = False
            me.materials.append(_node_mat('%s_m%d_%s' % (name, e['id'], kind), kind, col, vc))
            o = bpy.data.objects.new('%s_%d' % (name, e['id']), me)
        else:
            o = bpy.data.objects.new('%s_%d' % (name, e['id']), None)
        bpy.context.scene.collection.objects.link(o)
        o.parent = O[e['p']] if e['p'] >= 0 else root
        m = e['m']; o.matrix_basis = Matrix([[m[0], m[4], m[8], m[12]], [m[1], m[5], m[9], m[13]], [m[2], m[6], m[10], m[14]], [0, 0, 0, 1]])
        if not e['vis']: o.hide_render = True
        O[e['id']] = o
    O['root'] = root
    return O

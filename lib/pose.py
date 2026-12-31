# Poses des personnages importés du nouvel outil : on tourne les articulations (axes du moteur).
import bpy
from mathutils import Euler, Matrix

def rot(o, ex=0.0, ey=0.0, ez=0.0, loc=None):
    """o = articulation ; angle ajouté à la pose d'origine (radians, axes locaux du moteur)."""
    if 'M0' not in o:
        o['M0'] = [v for r in o.matrix_basis for v in r]
    M0 = Matrix([o['M0'][i * 4:(i + 1) * 4] for i in range(4)])
    M = M0 @ Euler((ex, ey, ez)).to_matrix().to_4x4()
    if loc is not None: M.translation = M0.translation + Matrix.Translation(loc).translation
    o.matrix_basis = M

def accroche(o, parent):
    """attache o à parent en gardant sa place (ex. le bol dans la main)"""
    bpy.context.view_layer.update()
    mw = o.matrix_world.copy(); o.parent = parent; o.matrix_parent_inverse = parent.matrix_world.inverted(); o.matrix_world = mw
    if 'M0' in o: del o['M0']

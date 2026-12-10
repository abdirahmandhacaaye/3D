import sys, json, os, unicodedata
sys.path.insert(0, '/home/user/3d/tools')
from sfx_lib import *
T = json.load(open('voice/timing.json')); SEG = [x['start'] for x in T['segs']]; W = T['words']
def s(i): return SEG[i]
n = lambda x: ''.join(ch for ch in unicodedata.normalize('NFD', x.lower()) if ch.isalnum())
def wt(w, i):
    for x in W:
        if x['start'] >= SEG[i] - 0.05 and n(w) in n(x['w']): return x['start']
    return SEG[i] + 0.5
WH = [(whoosh, s(i) - 0.15, 0.35) for i in range(1, 31) if i not in (7, 15, 25)]
E_ = WH + [
 (magie, 0.25, 0.5), (pop, 0.35, 0.5), (battements, 0.4, 0.35), (roucoule, 2.0, 0.45),
 (magie, wt('flash', 1) - 0.45, 0.55), (boom, wt('flash', 1), 0.4), (applaudissements, wt('flash', 1) + 0.2, 0.35),
 (wow, wt('force', 2), 0.4), (grince, s(3) + 0.2, 0.35), (ding, wt('doigt', 3), 0.4),
 (battements, s(4), 0.35), (laser, wt('laser', 5) - 0.8, 0.45), (grille, wt('laser', 5) - 0.2, 0.35),
 (pop, s(6) + 0.1, 0.4), (boom, wt('vie', 6), 0.4), (ding, wt('échange', 7), 0.3), (fail, wt('retour', 7), 0.25),
 (magie, wt('ouvert', 8), 0.4), (pop, wt('lu', 8), 0.5), (roucoule, wt('pigeons', 8), 0.5), (fail, wt('pigeons', 8) + 0.3, 0.35),
 (rires, s(9), 0.55), (rires, s(10), 0.45), (boom, wt('pigeon', 10), 0.35),
 (battements, s(11) + 0.1, 0.3), (roucoule, wt('roger', 11), 0.5),
 (applaudissements, s(12), 0.25), (klaxon, s(13) + 0.3, 0.35),
 (crac, wt('crac', 14), 0.7), (boom, wt('crac', 14), 0.4), (grince, s(15), 0.4), (montee, s(15), 0.3),
 (roule, s(16), 0.4), (roule, s(16) + 3.8, 0.35), (glisse, wt('glissait', 17), 0.45), (pop, wt('baskets', 17), 0.35),
 (battements, s(18), 0.3), (glisse, wt('vertige', 18), 0.35),
 (laser, s(19) + 0.1, 0.45), (grille, wt('grillé', 20), 0.45), (fail, wt('baguette', 20), 0.35),
 (sifflet, wt('roger', 21), 0.45), (roucoule, s(22), 0.45), (battements, s(22) + 0.1, 0.4), (montee, s(22), 0.35),
 (tonnerre, s(23), 0.4), (nuee, s(23) + 0.3, 0.55), (boom, wt('mille', 24), 0.45), (boom, wt('mille', 25), 0.55), (nuee, s(25), 0.7), (nuee, s(26) + 1.5, 0.5),
 (montee, wt('soulevé', 26) - 1.0, 0.4), (plouf, wt('piscine', 26), 0.25),
 (boom, s(28) - 0.3, 0.4), (applaudissements, s(28) - 0.2, 0.5),
 (rires, wt('demande', 28), 0.3), (roucoule, wt('pigeons', 28), 0.45), (ding, wt('pigeons', 28), 0.35),
 (ding, s(30), 0.35), (roucoule, s(30) + 0.8, 0.35),
]
print(mix(E_, T['total'], 'voice/bruitages.wav'), 'bruitages')

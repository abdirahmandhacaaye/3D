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
WH = [(whoosh, s(i) - 0.15, 0.35) for i in range(1, 31) if i not in (16, 22, 24, 25)]
E_ = WH + [
 (rires, 0.1, 0.5), (montee, 0.2, 0.35), (boom, 1.6, 0.35),
 (rires, s(1) + 0.6, 0.35), (pop, s(1) + 1.0, 0.45), (ding, s(1) + 1.6, 0.35),
 (rires, s(2) + 0.1, 0.6), (montee, s(2) + 0.2, 0.4), (boom, s(3) - 0.4, 0.4),
 (rires, s(3) + 0.2, 0.4), (ding, wt('courrier', 3), 0.35),
 (fail, s(4) + 0.4, 0.3), (pop, wt('tabouret', 5), 0.4),
 (sifflet, s(6) + 0.2, 0.35), (ding, wt('blague', 6), 0.3),
 (rires, s(7) + 0.1, 0.55), (montee, s(7) + 0.3, 0.35), (crac, s(7) + 1.2, 0.6), (boom, s(7) + 1.25, 0.45),
 (pop, s(8), 0.35), (magie, s(9) + 0.2, 0.45), (wow, s(9) + 0.3, 0.3),
 (pop, s(10) + 1.4, 0.5), (fail, s(10) + 1.6, 0.3),
 (grince, s(12) + 1.5, 0.4), (glisse, s(12) + 1.6, 0.4), (rires, s(12) + 1.7, 0.4),
 (tonnerre, s(13), 0.35), (nuee, s(13), 0.45), (nuee, s(14), 0.45),
 (glisse, s(14) + 0.6, 0.4), (wow, s(14) + 1.0, 0.25), (pop, s(15) - 0.4, 0.35),
 (klaxon, s(15), 0.4), (grince, s(15) + 0.8, 0.45), (fail, s(16), 0.4),
 (fail, s(18), 0.3), (pop, s(19) + 1.1, 0.5), (montee, s(19) + 1.5, 0.3),
 (ding, s(21), 0.35), (boom, s(21) + 0.3, 0.3),
 (pop, s(23) + 0.1, 0.35), (rires, s(23) + 0.1, 0.35), (rires, s(24), 0.45), (rires, s(25), 0.6), (applaudissements, s(25) + 0.2, 0.4),
 (rires, s(26), 0.6), (montee, s(26) + 0.1, 0.45), (boom, s(27) - 0.4, 0.5),
 (magie, s(27) + 1.4, 0.4), (ding, s(28) - 0.4, 0.4), (applaudissements, s(28) - 0.3, 0.45),
 (rires, s(28) + 0.4, 0.4), (rires, s(29) + 0.6, 0.45), (applaudissements, s(29) + 2.0, 0.35), (ding, s(30), 0.35), (pop, s(31), 0.35),
]
print(mix(E_, T['total'], 'voice/bruitages.wav'), 'bruitages')

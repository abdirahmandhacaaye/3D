"""Habillage style chaîne : gros titre jaune en haut, mot par mot jaune au centre, « Abonne-toi » (3/10/20/30/40 s),
question finale, filigrane @abdicity.3d.
Usage : python3 habillage.py <dossier_episode> <config.json>
config : {"titre": ["LIGNE 1", "LIGNE 2"], "mots_cles": ["pigeons", ...], "question": ["FORCE", "PIGEON"], "t_question": 60.2}
Écrit <dossier>/habillage.ass (à brûler avec ffmpeg subtitles=…:fontsdir=/root/.fonts)."""
import sys, json, re, difflib, unicodedata, os

D, CFG = sys.argv[1], json.load(open(sys.argv[2]))
T = json.load(open(os.path.join(D, 'voice', 'timing.json')))
script = open(os.path.join(D, 'texte.txt')).read().split()
W = T['words']; TOT = T['total']

def n(x): return ''.join(c for c in unicodedata.normalize('NFD', x.lower()) if c.isalnum())
# aligne les mots du texte sur les mots reconnus (orthographe du texte, temps de Whisper)
a, b = [n(w) for w in script], [n(w['w']) for w in W]
tm = [None] * len(script)
for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
    for k in range(blk.size): tm[blk.a + k] = (W[blk.b + k]['start'], W[blk.b + k]['end'])
# interpole les trous
i = 0
while i < len(tm):
    if tm[i] is None:
        j = i
        while j < len(tm) and tm[j] is None: j += 1
        t0 = tm[i - 1][1] if i else 0.0; t1 = tm[j][0] if j < len(tm) else TOT
        for k in range(i, j):
            u0 = t0 + (t1 - t0) * (k - i) / (j - i); u1 = t0 + (t1 - t0) * (k - i + 1) / (j - i); tm[k] = (u0, u1)
        i = j
    else: i += 1

def ts(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return '%d:%02d:%05.2f' % (h, m, s)
def esc(s): return s.replace('{', '(').replace('}', ')')

KEY = {n(k) for k in CFG.get('mots_cles', [])}
EV = []
def ev(layer, t0, t1, style, txt): EV.append('Dialogue: %d,%s,%s,%s,,0,0,0,,%s' % (layer, ts(t0), ts(t1), style, txt))

# 1. mots au centre (les mots très courts restent avec le suivant)
groups = []; cur = []
for k, w in enumerate(script):
    cur.append(k)
    nxt = script[k + 1] if k + 1 < len(script) else ''
    long_ = len(' '.join(script[j] for j in cur + [k + 1])) > 13 if nxt else True
    if len(n(w)) > 3 or re.search(r'[.,!?:;]$', w) or long_: groups.append(cur); cur = []
if cur: groups.append(cur)
for gi, g in enumerate(groups):
    t0 = tm[g[0]][0]; t1 = tm[groups[gi + 1][0]][0] if gi + 1 < len(groups) else TOT + 0.6
    t1 = min(t1, tm[g[-1]][1] + 0.6)
    txt = ' '.join(script[k] for k in g).strip(',.;:').upper()
    key = any(n(script[k]) in KEY for k in g)
    fs = '' if len(txt) <= 12 else r'\fs%d' % max(78, int(124 * 12 / len(txt)))
    pop = r'{\pos(540,1190)' + fs + r'\fscx70\fscy70\t(0,90,\fscx112\fscy112)\t(90,170,\fscx100\fscy100)}'
    ev(2, t0, t1, 'MotCle' if key else 'Mot', pop + esc(txt))

# 2. titre en haut (toute la vidéo)
ev(1, 0, TOT + 1, 'Titre', r'\N'.join(esc(l) for l in CFG['titre']))

# 3. « Abonne-toi » animé
BOX = r'{\an5\pos(540,1640)\bord0\shad0\1c&H1A1AE6&\p1\fscx0\fscy0\t(0,150,\fscx108\fscy108)\t(150,250,\fscx100\fscy100)\t(1900,2100,\fscx0\fscy0)}m 30 0 l 570 0 b 600 0 600 0 600 30 l 600 110 b 600 140 600 140 570 140 l 30 140 b 0 140 0 140 0 110 l 0 30 b 0 0 0 0 30 0{\p0}'
TXT = r'{\an5\pos(540,1642)\fscx0\fscy0\t(0,150,\fscx108\fscy108)\t(150,250,\fscx100\fscy100)\t(700,800,\fscx112\fscy112)\t(800,900,\fscx100\fscy100)\t(1900,2100,\fscx0\fscy0)}ABONNE-TOI !'
for t in (3, 10, 20, 30, 40):
    if t < TOT: ev(3, t, t + 2.1, 'Abo', BOX); ev(4, t, t + 2.1, 'AboTxt', TXT)

# 4. question finale « X ou Y ? »
tq = CFG['t_question']; q1, q2 = CFG['question']
QB = r'{\an5\pos(540,%d)\bord0\shad0\1c&H%s&\p1\fscx0\fscy0\t(0,180,\fscx106\fscy106)\t(180,280,\fscx100\fscy100)}m 30 0 l 690 0 b 720 0 720 0 720 30 l 720 140 b 720 170 720 170 690 170 l 30 170 b 0 170 0 170 0 140 l 0 30 b 0 0 0 0 30 0{\p0}'
ev(3, tq, TOT + 1, 'Abo', QB % (640, '1A1AE6')); ev(4, tq, TOT + 1, 'Question', r'{\an5\pos(540,642)\fscx0\fscy0\t(0,180,\fscx106\fscy106)\t(180,280,\fscx100\fscy100)}' + esc(q1))
ev(4, tq + 0.35, TOT + 1, 'Ou', r'{\an5\pos(540,770)\fscx0\fscy0\t(0,150,\fscx100\fscy100)}OU')
ev(3, tq + 0.6, TOT + 1, 'Abo', QB % (900, 'D88A1E')); ev(4, tq + 0.6, TOT + 1, 'Question', r'{\an5\pos(540,902)\fscx0\fscy0\t(0,180,\fscx106\fscy106)\t(180,280,\fscx100\fscy100)}' + esc(q2) + ' ?')

# 5. filigrane
ev(0, 0, TOT + 1, 'Filigrane', r'{\an6\pos(1040,1400)}@abdicity.3d')

HEAD = r"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Titre,Luckiest Guy,104,&H0000D8FF,&H000000FF,&H00000000,&H64000000,0,0,0,0,100,100,2,0,1,9,5,8,40,40,150,1
Style: Mot,Luckiest Guy,124,&H0000E6FF,&H000000FF,&H00000000,&H64000000,0,0,0,0,100,100,2,0,1,10,5,5,60,60,0,1
Style: MotCle,Luckiest Guy,148,&H003C46FF,&H000000FF,&H00FFFFFF,&H64000000,0,0,0,0,100,100,2,0,1,10,6,5,60,60,0,1
Style: Abo,Luckiest Guy,80,&H001A1AE6,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1
Style: AboTxt,Luckiest Guy,84,&H00FFFFFF,&H000000FF,&H00000000,&H64000000,0,0,0,0,100,100,3,0,1,4,3,5,0,0,0,1
Style: Question,Luckiest Guy,118,&H00FFFFFF,&H000000FF,&H00000000,&H64000000,0,0,0,0,100,100,3,0,1,6,4,5,0,0,0,1
Style: Ou,Luckiest Guy,90,&H0000E6FF,&H000000FF,&H00000000,&H64000000,0,0,0,0,100,100,2,0,1,8,4,5,0,0,0,1
Style: Filigrane,Inter,40,&H50FFFFFF,&H000000FF,&H80000000,&H00000000,1,0,0,0,100,100,1,0,1,2,0,6,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
# pendant la question, on retire les mots du centre qui la chevauchent
out = []
for e in EV:
    p = e.split(',', 9)
    if p[3] in ('Mot', 'MotCle'):
        def sec(x): h, m, s = x.split(':'); return int(h) * 3600 + int(m) * 60 + float(s)
        if sec(p[1]) >= tq: continue
        if sec(p[2]) > tq: p[2] = ts(tq); e = ','.join(p)
    out.append(e)
open(os.path.join(D, 'habillage.ass'), 'w').write(HEAD + '\n'.join(out) + '\n')
print('habillage.ass', len(out), 'lignes')

#!/usr/bin/env python3
"""Make a vertical Short from a long video.
usage: python3 short.py VIDEO_DIR START END "QUESTION" OUT.mp4 [cropX]
needs VIDEO_DIR/out/final.mp4 and timeline.json
"""
import json, sys, os, subprocess
vd, a, b, q, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], sys.argv[5]
cx = float(sys.argv[6]) if len(sys.argv) > 6 else 960
q = q.replace(' !', '\u00a0!').replace(' ?', '\u00a0?').replace('« ', '«\u00a0').replace(' »', '\u00a0»')
FOOT = "▶ La fin : vidéo complète sur la chaîne"
tl = json.load(open(os.path.join(vd, 'timeline.json')))
src = os.path.join(vd, 'out', 'final.mp4')

def ts(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

words = [w for w in tl['words'] if w['s'] >= a - .05 and w['e'] <= b + .05]
# group words into chunks of <= 3 words / 16 chars, break on punctuation
chunks = []; cur = []
for w in words:
    cur.append(w)
    txt = ' '.join(x['w'] for x in cur)
    if len(cur) >= 3 or len(txt) > 15 or w['w'][-1] in '.,!?…:;»':
        chunks.append(cur); cur = []
if cur: chunks.append(cur)
def clean(s): return s.replace('«', '').replace('»', '').replace('{', '').replace('}', '').strip()
lines = []
for i, c in enumerate(chunks):
    st = c[0]['s'] - a; en = (chunks[i + 1][0]['s'] - a) if i + 1 < len(chunks) else c[-1]['e'] - a + .3
    en = min(en, c[-1]['e'] - a + .6)
    parts = []
    for w in c:
        k = max(1, int((w['e'] - w['s']) * 100))
        parts.append(f"{{\\k{k}}}{clean(w['w']).upper()}")
    lines.append(f"Dialogue: 1,{ts(st)},{ts(en)},C,,0,0,0,,{{\\fscx92\\fscy92\\t(0,90,\\fscx100\\fscy100)}}" + ' '.join(parts))
dur = b - a
ass = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Q,Inter,66,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,1,0,0,0,100,100,0,0,1,4,0,8,60,60,150,1
Style: F,Inter,40,&H0030C4F4,&H0030C4F4,&H00000000,&H00000000,1,0,0,0,100,100,0,0,1,0,0,2,40,40,110,1
Style: C,Inter,84,&H0030E0FF,&H00FFFFFF,&H00000000,&H96000000,1,0,0,0,100,100,0,0,1,7,2,2,60,60,520,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,{ts(0)},{ts(dur)},Q,,0,0,0,,{{\\fad(150,0)}}{q}
Dialogue: 0,{ts(0)},{ts(dur)},F,,0,0,0,,{FOOT}
""" + '\n'.join(lines) + '\n'
assf = out + '.ass'
open(assf, 'w').write(ass)
cw = 1012; x0 = int(max(0, min(1920 - cw, cx - cw / 2)))
vf = (f"[0:v]crop={cw}:1080:{x0}:0,scale=1080:1152,setsar=1[v];"
      f"color=c=0x101018:s=1080x1920:d={dur:.2f}[bg];[bg][v]overlay=0:384,ass={assf}[o]")
af = f"afade=t=in:d=0.25,afade=t=out:st={max(0, dur - .5):.2f}:d=0.5"
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{a:.2f}', '-t', f'{dur:.2f}', '-i', src, '-filter_complex', vf, '-map', '[o]', '-map', '0:a', '-af', af,
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-r', '30', out], check=True)
print('short ok', out, round(dur, 1), 's')

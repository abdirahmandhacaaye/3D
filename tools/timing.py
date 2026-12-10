"""Minutage : transcription Whisper (mots horodatés) -> voice/timing.json {total, segs:[{start,end,text}], words:[{w,start,end}]}.
Les segments = phrases de texte.txt, calées sur les mots reconnus. Usage : python3 timing.py voix.wav texte.txt"""
import sys, json, re, os, subprocess
from faster_whisper import WhisperModel
wav, txt = sys.argv[1], sys.argv[2]
m = WhisperModel('small', device='cpu', compute_type='int8')
import numpy as np
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
segs, info = m.transcribe(np.frombuffer(raw, np.float32), language='fr', word_timestamps=True, condition_on_previous_text=False)
W = [{'w': w.word.strip(), 'start': round(w.start, 2), 'end': round(w.end, 2)} for s in segs for w in s.words]
total = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], capture_output=True, text=True).stdout)
import difflib, unicodedata
def norm(w): return ''.join(ch for ch in unicodedata.normalize('NFD', w.lower()) if ch.isalnum())
sents = [s.strip() for s in re.split(r'(?<=[.!?])\s+', open(txt).read().replace('\n', ' ')) if s.strip()]
TW = []; SI = []
for i, s in enumerate(sents):
    for w in re.findall(r"[\w\-]+", s.replace("'", ' ')): TW.append(norm(w)); SI.append(i)
RW = [norm(re.sub(r"^.*'", '', w['w']) or w['w']) for w in W]
mp = {}
for a_, b_, n_ in difflib.SequenceMatcher(None, TW, RW, autojunk=False).get_matching_blocks():
    for k in range(n_): mp[a_ + k] = b_ + k
N = len(TW); out = []
def t_of(i):
    j = i
    while j < N and j not in mp: j += 1
    if j < N: return W[mp[j]]['start']
    return total
for si, s in enumerate(sents):
    i0 = SI.index(si); out.append({'start': 0.0 if si == 0 else t_of(i0), 'text': s})
for i in range(len(out)): out[i]['end'] = out[i + 1]['start'] if i + 1 < len(out) else total
print('mots du texte retrouvés : %d / %d' % (len(mp), N))
os.makedirs('voice', exist_ok=True)
json.dump({'total': round(total, 3), 'segs': out, 'words': W}, open('voice/timing.json', 'w'), ensure_ascii=False, indent=1)
for i, s in enumerate(out): print(i, s['start'], s['text'][:60])
print('TOTAL %.2f s, %d mots reconnus' % (total, len(W)))

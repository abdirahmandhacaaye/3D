# Son de l'épisode 1 (3 min) : pistes séparées voix / bruitages / musique, calées sur ep.json.
import json, subprocess, sys, numpy as np
from scipy.signal import lfilter
SR = 44100
EP = json.load(open('../../remotion/src/stickman/chambre/ep.json'))
st, acc = {}, 0
for b in EP['beats']: st[b['id']] = acc; acc += b['sec']
N = int(acc * SR)
def load(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)
def put(buf, x, at):
    i = int(at * SR); x = x[:max(0, N - i)]; buf[i:i + len(x)] += x
vo, fx, mu = np.zeros(N), np.zeros(N), np.zeros(N)
for v in EP['voices']:
    x = load(f"voix_serree/{v['file']}.mp3"); put(vo, x / np.abs(x).max() * 0.9, st[v['beat']] + v['at'])
cache = {}
for s in EP['sfx']:
    if s['name'] not in cache:
        x = load(f"bruitages/{s['name']}.mp3"); cache[s['name']] = x / (np.abs(x).max() + 1e-9)
    put(fx, cache[s['name']] * s['g'], st[s['beat']] + s['at'])
# vent léger tout du long, sauf pendant la tension
t = np.arange(N) / SR
# musique drôle en boucle, coupée pendant la tension (face-à-face -> BAN), reprise après
m = load('musique/' + (sys.argv[1] if len(sys.argv) > 1 else 'Pixel_Peeker_Polka_-_faster') + '.mp3')
m = np.tile(m, N // len(m) + 1)[:N]
env = np.ones(N)
for a, b in [(st['night'], st['coupable'] + 0.8)]:
    env *= np.clip(np.maximum((a - t) / 0.8, (t - b) / 1.5), 0, 1)
env *= np.clip((acc - t) / 2.0, 0, 1)
a_ = 1 - np.exp(-1 / (0.15 * SR))
lvl = lfilter([a_], [1, a_ - 1], np.abs(vo))
duck = 1 - 0.7 * np.clip(lvl / 0.06, 0, 1)
mu = m * env * duck
def wav(x, f):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', f], input=x.astype(np.float64).tobytes())
for x, n in [(vo, 'voix'), (fx, 'bruits'), (mu, 'musique')]: wav(x, f'chambre_{n}.wav')
print('durée', acc, 's')

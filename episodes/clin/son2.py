# Essai son n°2 : vraies voix ElevenLabs, vrais bruitages ElevenLabs, musique drôle libre de droits (Kevin MacLeod).
import numpy as np, subprocess, wave, sys
SR = 44100; L = 30.0; N = int(SR * L); HIT = 17.3
t = np.arange(N) / SR
def load(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True)
    return np.frombuffer(r.stdout, np.float32).copy()
def put(buf, x, at, g=1.0):
    i = int(at * SR); j = min(N, i + len(x)); buf[i:j] += g * x[:j - i]
def rms(x): return np.sqrt(np.mean(x ** 2)) + 1e-9
def smooth(x, s): n = max(1, int(s * SR)); return np.convolve(x, np.ones(n) / n, 'same')
B = 'bruitages/'
def sfx(name, at, g):  # chaque bruitage est ramené à un même volume, puis dosé
    x = load(B + name + '.mp3'); put(fx, x / np.abs(x).max(), at, g)
def build(voice, music, out):
    vo = np.zeros(N, np.float32)
    for k, at in [(1, 0.1), (2, 4.2), (3, 8.5), (4, 11.2), (5, 26.5)]:
        x = load(f'voix2/{voice}_{k}.mp3'); put(vo, x / np.abs(x).max() * 0.9, at)
    x = load('voix2/maitre.mp3'); put(vo, x / np.abs(x).max() * 0.9, 22.3)
    global fx
    fx = np.zeros(N, np.float32)
    v = load(B + 'vent.mp3'); v = np.concatenate([v, v[::-1]]); put(fx, v / np.abs(v).max(), 0, 0.10)
    c = load(B + 'cascade.mp3'); c = np.tile(c, 4)[:N]; c = c / np.abs(c).max()
    cm = smooth(np.where((t < 8.6) | (t > HIT), 1.0, 0.0), 0.05); fx[:len(c)] += 0.12 * c * cm[:len(c)]
    sfx('corbeau', 5.3, 0.35)
    for at in [4.0, 8.3, 11.0, 13.9, 22.0, 26.2, 29.0]: sfx('whoosh', at, 0.25)
    sfx('poussiere', 12.6, 0.3)
    sfx('coeur', 14.3, 0.6); sfx('coeur', 15.8, 0.7)
    sfx('montee', HIT - 3.0, 0.35)
    sfx('ban', HIT, 1.0); sfx('explosion', HIT + 0.15, 0.6)
    sfx('chute', 19.0, 0.45); sfx('gong', 21.8, 0.35); sfx('ting', 27.8, 0.35)
    m = load('musique/' + music)[:N]; m = np.pad(m, (0, N - len(m)))
    m = m / rms(m[:int(10 * SR)]) * 0.025                  # musique bien en dessous de la voix
    duck = 1 - 0.5 * np.clip(smooth(np.abs(vo), 0.15) / 0.06, 0, 1)   # et elle baisse encore quand on parle
    cut = smooth(np.where((t > 13.9) & (t < HIT + 0.6), 0.0, 1.0), 0.3)  # silence pendant le ralenti, retour après le choc
    m *= duck * cut * np.clip((L - t) / 1.2, 0, 1)
    x = vo + fx + m; x = x / np.abs(x).max() * 0.89
    with wave.open(out, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
for voice, music, name in [('leo', 'Fluffing_a_Duck.mp3', 'essai2_A_Leo'), ('tristan', 'Monkeys_Spinning_Monkeys.mp3', 'essai2_B_Tristan'), ('sarah', 'Sneaky_Snitch.mp3', 'essai2_C_Sarah')]:
    build(voice, music, name + '.wav')

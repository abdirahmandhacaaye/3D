# Son de l'essai « Le clin d'œil interdit » : bruitages faits ici (numpy) + voix + beat bas.
import numpy as np, subprocess, wave
SR = 44100; L = 30.0; N = int(SR * L); HIT = 17.3
rng = np.random.default_rng(7)
def load(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True)
    return np.frombuffer(r.stdout, np.float32).copy()
def put(buf, x, at, g=1.0):
    i = int(at * SR); j = min(N, i + len(x)); buf[i:j] += g * x[:j - i]
def env(n, a=0.005, r=0.3):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / r)
from scipy.signal import lfilter
def lp(x, k):  # passe-bas simple
    return lfilter([k], [1, k - 1], x).astype(np.float32)
def noise(s): return rng.standard_normal(int(s * SR)).astype(np.float32)
fx = np.zeros(N, np.float32)
t = np.arange(N) / SR
# vent de montagne tout le long, très bas
w = lp(noise(L), 0.02); fx += 0.05 * w / np.abs(w).max() * (0.7 + 0.3 * np.sin(t * 0.7))
# cascade : bruit blanc filtré, s'arrête net à 8.5 s, repart au choc
c = lp(noise(L), 0.25); c /= np.abs(c).max(); mask = np.where((t < 8.5) | (t > HIT), 1.0, 0.0)
mask = np.convolve(mask, np.ones(800) / 800, 'same'); fx += 0.08 * c * mask
# corbeau qui tombe (5.6 s) : petit cri puis chute sifflée
s = np.arange(int(0.25 * SR)) / SR; caw = np.sign(np.sin(2 * np.pi * (520 - 300 * s) * s)) * env(len(s), 0.01, 0.08)
put(fx, lp(caw.astype(np.float32), 0.3), 5.5, 0.12)
s = np.arange(int(0.8 * SR)) / SR; put(fx, np.sin(2 * np.pi * (1400 - 1100 * s) * s) * env(len(s), 0.05, 0.5), 5.8, 0.05)
put(fx, lp(noise(0.15), 0.2) * env(int(0.15 * SR), 0.002, 0.04), 6.55, 0.25)  # il touche le sol
# whoosh à chaque changement de plan
def whoosh(d=0.45):
    n = int(d * SR); x = lp(noise(d), 0.15); u = np.linspace(0, 1, n); return x * np.sin(np.pi * u) ** 2
for at in [4.1, 8.4, 11.1, 14.0, 22.0, 26.3, 29.2]: put(fx, whoosh(), at - 0.2, 0.22)
# petite poussière qui brille (12.3 s)
s = np.arange(int(0.6 * SR)) / SR
put(fx, (np.sin(2 * np.pi * 2600 * s) + 0.5 * np.sin(2 * np.pi * 3900 * s)) * env(len(s), 0.01, 0.2), 12.3, 0.05)
# ralenti 14-17 : battements de cœur + montée
def heart():
    s = np.arange(int(0.35 * SR)) / SR; b = np.sin(2 * np.pi * 55 * s) * env(len(s), 0.005, 0.07)
    return b + 0.7 * np.pad(b, (int(0.18 * SR), 0))[:len(b)]
for at in [14.4, 15.3, 16.1, 16.75]: put(fx, heart(), at, 0.55)
n = int(2.6 * SR); s = np.arange(n) / SR; ris = (lp(noise(2.6), 0.06) * (1 - s / 2.6) + noise(2.6) * 0.3 * (s / 2.6)) * (s / 2.6) ** 2
put(fx, ris / np.abs(ris).max(), HIT - 2.6, 0.22)
# le CHOC « BAN ! » : basse + claquement + bruit qui roule
s = np.arange(int(1.8 * SR)) / SR
boom = np.sin(2 * np.pi * (70 - 35 * s) * s) * env(len(s), 0.003, 0.5)
crack = noise(0.12) * env(int(0.12 * SR), 0.001, 0.03)
rum = lp(noise(3.0), 0.03); rum = rum / np.abs(rum).max() * env(len(rum), 0.02, 1.2)
put(fx, boom, HIT, 0.9); put(fx, crack, HIT, 0.6); put(fx, rum, HIT + 0.05, 0.45); put(fx, whoosh(1.4), HIT, 0.5)
# les élèves qui tombent (19 s)
for k, at in enumerate([19.0, 19.25, 19.6]): put(fx, lp(noise(0.12), 0.2) * env(int(0.12 * SR), 0.002, 0.05), at, 0.25)
# révérence du maître + pétales : petite cloche (22 s)
s = np.arange(int(2.0 * SR)) / SR; put(fx, np.sin(2 * np.pi * 880 * s) * env(len(s), 0.005, 0.8), 22.1, 0.08)
# clin d'œil final : « ting »
s = np.arange(int(0.8 * SR)) / SR; put(fx, np.sin(2 * np.pi * 1760 * s) * env(len(s), 0.003, 0.25), 27.6, 0.12)
# voix
vo = np.zeros(N, np.float32)
for f, at in [('c1', 0.1), ('c2', 4.2), ('c3', 8.5), ('c4', 11.2), ('c5', 22.4), ('c6', 26.5)]:
    put(vo, load(f'voix/{f}.mp3'), at)
# beat : Aura Eyes, le drop du morceau (27.75 s) tombe pile sur le choc, très bas, baisse sous la voix
song = load('/home/user/reel/music/aura-eyes.mp3')[int((27.75 - HIT) * SR):][:N]
beat = np.zeros(N, np.float32); beat[:len(song)] = song
ve = np.convolve(np.abs(vo), np.ones(4410) / 4410, 'same'); duck = 1 - 0.6 * np.clip(ve / 0.05, 0, 1)
slow = np.where((t > 14.0) & (t < HIT), 0.35, 1.0)  # le beat devient très discret pendant le ralenti
slow = np.convolve(slow, np.ones(2205) / 2205, 'same')
beat *= 0.16 * duck * slow
fade = np.clip((L - t) / 1.0, 0, 1)
def save(name, x):
    x = x * fade; x = x / max(1e-6, np.abs(x).max()) * 0.89
    with wave.open(name, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save('essai_son_avec_beat.wav', vo + fx + beat)
save('essai_son_sans_beat.wav', vo + fx)

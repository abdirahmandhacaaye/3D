"""Bruitages synthétisés (libres de droits) : chaque fonction renvoie un tableau numpy mono 44,1 kHz (-1..1)."""
import numpy as np
SR = 44100
rng = np.random.default_rng(11)
def _t(d): return np.arange(int(d * SR)) / SR
def _env(n, a=0.005, r=0.1):
    t = np.arange(n) / SR; e = np.minimum(1, t / a) * np.exp(-t / r); return e
def _lp(x, k):
    """passe-bas simple (moyenne glissante de k échantillons)"""
    if k <= 1: return x
    c = np.cumsum(np.concatenate([[0], x])); y = (c[k:] - c[:-k]) / k
    return np.concatenate([y, np.zeros(len(x) - len(y))])
def _norm(x, g=0.9): m = np.max(np.abs(x)) or 1; return x / m * g

def whoosh(d=0.45):
    t = _t(d); n = rng.standard_normal(len(t)); env = np.sin(np.pi * t / d) ** 2
    lo = _lp(n, 12); hi = n - _lp(n, 3)
    mix = lo * (1 - t / d) + hi * (t / d) * 0.6
    return _norm(mix * env, 0.8)
def pop(f=600):
    t = _t(0.12); fr = f * (1 + 2 * np.exp(-t * 60)); y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 35); return _norm(y)
def boom(d=1.0):
    t = _t(d); fr = 45 + 80 * np.exp(-t * 18); y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 3.5)
    y += 0.4 * _lp(rng.standard_normal(len(t)), 30) * np.exp(-t * 8); return _norm(y)
def ding(f=1320):
    t = _t(1.2); y = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6)) * np.exp(-t * 3) * np.minimum(1, t / 0.002); return _norm(y, 0.7)
def magie(d=1.4):
    out = np.zeros(int(d * SR))
    for k, f in enumerate((1047, 1319, 1568, 2093, 2637, 3136, 2093, 2637)):
        i0 = int(k * 0.09 * SR); s = ding(f)[: len(out) - i0]; out[i0:i0 + len(s)] += 0.5 * s
    t = _t(d); out += 0.15 * (rng.standard_normal(len(t)) - _lp(rng.standard_normal(len(t)), 2)) * np.sin(np.pi * t / d)
    return _norm(out, 0.8)
def roucoule(d=1.2, f0=330):
    """Roucoulement de pigeon : « rou-rou-rouuu »."""
    t = _t(d); am = (0.5 + 0.5 * np.sin(2 * np.pi * 4.5 * t)) ** 2
    fr = f0 * (1 + 0.12 * np.sin(2 * np.pi * 4.5 * t)) * (1 - 0.15 * t / d)
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(fr) / SR)
    return _norm(_lp(y * am * np.sin(np.pi * t / d) ** 0.5, 4), 0.7)
def battements(d=1.5, rate=14):
    """Ailes qui battent (bruit filtré pulsé)."""
    t = _t(d); n = _lp(rng.standard_normal(len(t)), 6); p = (0.5 + 0.5 * np.sin(2 * np.pi * rate * t)) ** 3
    return _norm(n * p * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.2), 0.7)
def nuee(d=3.0):
    out = np.zeros(int(d * SR))
    for k in range(10):
        s = battements(d, rng.uniform(10, 20)); out += s * rng.uniform(0.4, 1)
    for k in range(8):
        i0 = int(rng.uniform(0, d - 1.2) * SR); c = roucoule(1.1, rng.uniform(260, 420)); out[i0:i0 + len(c)] += 0.5 * c[:len(out) - i0]
    return _norm(out, 0.85)
def laser(d=0.9):
    t = _t(d); fr = 1800 * np.exp(-t * 3) + 300; y = np.sign(np.sin(2 * np.pi * np.cumsum(fr) / SR)) * 0.5 + np.sin(2 * np.pi * np.cumsum(fr * 1.5) / SR)
    return _norm(_lp(y, 3) * np.minimum(1, t / 0.01) * np.exp(-t * 1.5))
def grille(d=1.2):
    t = _t(d); n = rng.standard_normal(len(t)); cr = (rng.random(len(t)) < 0.002).astype(float) * rng.standard_normal(len(t)) * 6
    return _norm((n - _lp(n, 3)) * 0.4 + _lp(cr, 2), 0.7) * np.minimum(1, t / 0.05) * np.exp(-t * 1.2)
def crac():
    t = _t(0.35); n = rng.standard_normal(len(t)); y = n * np.exp(-t * 25)
    for k in range(4): i0 = int(k * 0.03 * SR); y[i0:i0 + 200] += rng.standard_normal(200) * 3
    return _norm(y)
def grince(d=0.8):
    t = _t(d); fr = 900 + 300 * np.sin(2 * np.pi * 3 * t); y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 37 * t))
    return _norm(y * np.sin(np.pi * t / d), 0.6)
def roule(d=4.0):
    t = _t(d); n = _lp(rng.standard_normal(len(t)), 40); rumble = np.sin(2 * np.pi * 55 * t) * 0.3
    return _norm((n + rumble) * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.3), 0.7)
def klaxon(d=0.6):
    t = _t(d); y = np.sign(np.sin(2 * np.pi * 349 * t)) + np.sign(np.sin(2 * np.pi * 440 * t))
    return _norm(_lp(y, 6) * np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.03), 0.6)
def applaudissements(d=2.0, n=40):
    out = np.zeros(int(d * SR))
    for k in range(int(n * d)):
        i0 = int(rng.uniform(0, d - 0.03) * SR); c = rng.standard_normal(800) * np.exp(-np.arange(800) / 120)
        out[i0:i0 + 800] += c[:len(out) - i0] * rng.uniform(0.3, 1)
    t = _t(d); return _norm((out - _lp(out, 4)) * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.4), 0.7)
def rires(d=1.8, n=6):
    """Rires d'enfants (syllabes « ha » aiguës, plusieurs voix)."""
    out = np.zeros(int(d * SR))
    for v in range(n):
        f0 = rng.uniform(380, 620); t0 = rng.uniform(0, 0.3)
        while t0 < d - 0.15:
            L = int(0.11 * SR); tt = np.arange(L) / SR; fr = f0 * (1 - 0.25 * tt / 0.11)
            ph = 2 * np.pi * np.cumsum(fr) / SR
            sy = (np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.4 * np.sin(3 * ph)) * np.sin(np.pi * tt / 0.11) + 0.3 * rng.standard_normal(L) * np.sin(np.pi * tt / 0.11)
            i0 = int(t0 * SR); out[i0:i0 + L] += sy[:len(out) - i0] * 0.5; t0 += rng.uniform(0.16, 0.22); f0 *= 0.985
    return _norm(_lp(out, 3), 0.7)
def montee(d=2.0):
    t = _t(d); fr = 200 * 2 ** (t / d * 2); y = np.sin(2 * np.pi * np.cumsum(fr) / SR) + 0.3 * _lp(rng.standard_normal(len(t)), 3)
    return _norm(y * (t / d) ** 1.5, 0.7)
def tonnerre(d=2.0):
    t = _t(d); n = _lp(rng.standard_normal(len(t)), 60); return _norm(n * np.exp(-t * 1.5) * np.minimum(1, t / 0.05))
def glisse(d=0.8):
    t = _t(d); fr = 1200 * np.exp(-t * 2.5) + 150; y = np.sin(2 * np.pi * np.cumsum(fr) / SR)
    return _norm(y * np.sin(np.pi * t / d), 0.6)
def plouf():
    t = _t(0.8); n = _lp(rng.standard_normal(len(t)), 8) * np.exp(-t * 5); b = np.sin(2 * np.pi * np.cumsum(400 * np.exp(-t * 8) + 150) / SR) * np.exp(-t * 10)
    return _norm(n + b)
def fail():
    """« wah wah wah waaah » (trompette triste)."""
    out = []
    for k, (f, d) in enumerate(((392, 0.35), (370, 0.35), (349, 0.35), (330, 1.0))):
        t = _t(d); vib = 1 + (0.02 * np.sin(2 * np.pi * 6 * t) if k == 3 else 0)
        ph = 2 * np.pi * np.cumsum(f * vib) / SR; y = sum(np.sin(h * ph) / h for h in range(1, 7))
        out.append(y * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.05))
    return _norm(np.concatenate(out), 0.6)
def wow():
    t = _t(0.7); fr = 500 + 300 * np.sin(np.pi * t / 0.7); ph = 2 * np.pi * np.cumsum(fr) / SR
    return _norm((np.sin(ph) + 0.5 * np.sin(2 * ph)) * np.sin(np.pi * t / 0.7), 0.6)
def sifflet(d=0.5):
    t = _t(d); fr = 2400 + 200 * np.sin(2 * np.pi * 30 * t); y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.05)
    return _norm(y, 0.6)

def mix(events, total, out_path):
    """events = [(fonction ou tableau, temps_s, volume)] -> wav stéréo."""
    import wave
    out = np.zeros(int((total + 3) * SR))
    for ev, t, v in events:
        x = ev() if callable(ev) else ev
        i0 = max(0, int(t * SR)); e = min(len(out), i0 + len(x)); out[i0:e] += v * x[:e - i0]
    out = np.tanh(out * 1.2) / 1.2
    w = wave.open(out_path, 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    return len(events)

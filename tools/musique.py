"""Musique originale de la chaîne (libre de droits, générée) : boucle joyeuse et rebondissante, 112 BPM,
marimba + basse pizzicato + petite batterie. Usage : python3 musique.py sortie.wav [durée_s]"""
import sys, numpy as np, wave
SR = 44100; BPM = 112; B = 60 / BPM
dur = float(sys.argv[2]) if len(sys.argv) > 2 else 80
N = int(SR * dur); out = np.zeros(N)
def note(f, t, d, amp, kind='marimba'):
    i0 = int(t * SR); n = int(d * SR); tt = np.arange(n) / SR
    if kind == 'marimba': y = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt * 30)) * np.exp(-tt * 7)
    elif kind == 'bass': y = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt)) * np.exp(-tt * 5)
    elif kind == 'bell': y = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * 2.76 * f * tt) * np.exp(-tt * 8)) * np.exp(-tt * 4)
    y = y * np.minimum(1, tt / 0.004)
    e = min(N, i0 + n); out[i0:e] += amp * y[:e - i0]
def kick(t):
    n = int(0.25 * SR); tt = np.arange(n) / SR; f = 50 + 90 * np.exp(-tt * 30)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 12); i0 = int(t * SR); e = min(N, i0 + n); out[i0:e] += 0.55 * y[:e - i0]
rng = np.random.default_rng(3)
def noise(t, d, amp, decay, hp=True):
    n = int(d * SR); y = rng.standard_normal(n)
    if hp: y = np.diff(np.concatenate([[0], y]))
    y *= np.exp(-np.arange(n) / SR * decay); i0 = int(t * SR); e = min(N, i0 + n); out[i0:e] += amp * y[:e - i0]
mid = lambda m: 440 * 2 ** ((m - 69) / 12)
CH = [(60, [60, 64, 67]), (57, [57, 60, 64]), (53, [53, 57, 60]), (55, [55, 59, 62])]   # C Am F G
MEL = [[72, None, 76, 79, 76, None, 74, 72], [72, None, 69, 72, 76, None, 74, None], [72, None, 77, 76, 72, None, 69, 72], [74, None, 71, 74, 79, None, 77, 74]]
bar = 4 * B; t = 0.0; k = 0
while t < dur:
    root, tri = CH[k % 4]
    for b in range(4):
        tb = t + b * B
        kick(tb) if b in (0, 2) else noise(tb, 0.18, 0.18, 22, False)
        noise(tb + B / 2, 0.05, 0.05, 90)
        note(mid(root - 24), tb, B * 0.9, 0.35, 'bass')
        note(mid(tri[b % 3] + 12), tb + B / 2, B * 0.5, 0.12, 'marimba')
    if (k // 4) % 2 == 1 or k >= 8:
        for j, m in enumerate(MEL[k % 4]):
            if m: note(mid(m), t + j * B / 2, B, 0.22, 'marimba')
    if k % 8 == 7: note(mid(84), t + 3.5 * B, 1.0, 0.12, 'bell')
    t += bar; k += 1
out = out / np.max(np.abs(out)) * 0.8
fade = int(0.05 * SR); out[:fade] *= np.linspace(0, 1, fade)
w = wave.open(sys.argv[1], 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print('ok', dur)

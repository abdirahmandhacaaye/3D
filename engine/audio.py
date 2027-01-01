#!/usr/bin/env python3
"""Procedural music + sfx + final mix.
usage: python3 audio.py VIDEO_DIR   (needs voice.wav, timeline.json, events.json, script.json[moods])
writes VIDEO_DIR/mix.wav
"""
import json, sys, os, wave
import numpy as np
SR = 44100
rng = np.random.default_rng(7)

def note(n):  # midi -> hz
    return 440.0 * 2 ** ((n - 69) / 12)

def env_adsr(n, a=0.01, d=0.1, s=0.7, r=0.2):
    e = np.ones(n) * s
    A = int(a * SR); D = int(d * SR); R = int(r * SR)
    A = min(A, n); e[:A] = np.linspace(0, 1, A) if A else e[:A]
    D2 = min(D, n - A); e[A:A + D2] = np.linspace(1, s, D2) if D2 else e[A:A + D2]
    R2 = min(R, n); e[n - R2:] *= np.linspace(1, 0, R2) if R2 else 1
    return e

def tone(f, dur, harm=(1, .5, .25), dec=None, vib=0):
    n = int(dur * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * f * t + (vib * np.sin(2 * np.pi * 5 * t) if vib else 0)
    y = sum(a * np.sin(ph * (i + 1)) for i, a in enumerate(harm))
    if dec: y *= np.exp(-t / dec)
    return y

def lowpass(y, k=0.15):  # one-pole, vectorized via cumulative trick (approx with convolution)
    L = int(1 / k * 3); w = (1 - k) ** np.arange(L); w /= w.sum()
    return np.convolve(y, w, mode='same')

CHORDS = {  # roots (midi) + quality
    'C': (48, 'M'), 'D': (50, 'M'), 'E': (52, 'M'), 'F': (53, 'M'), 'G': (55, 'M'), 'A': (57, 'M'), 'Bb': (58, 'M'),
    'Am': (57, 'm'), 'Dm': (50, 'm'), 'Em': (52, 'm'), 'Cm': (48, 'm'), 'Gm': (55, 'm'), 'Fm': (53, 'm'), 'Bm': (59, 'm'),
}
def chord_notes(name):
    r, q = CHORDS[name]
    return [r, r + (4 if q == 'M' else 3), r + 7]

MOODS = {
    'curious': dict(prog=['Dm', 'Bb', 'F', 'C'], bpm=92, drums=0.5, pluck=1, pad=.6, bass=.7),
    'happy': dict(prog=['C', 'G', 'Am', 'F'], bpm=104, drums=1, pluck=1, pad=.5, bass=.8),
    'tense': dict(prog=['Am', 'F', 'Dm', 'E'], bpm=84, drums=.6, pluck=.6, pad=.7, bass=1, pulse=1),
    'sad': dict(prog=['Am', 'F', 'C', 'G'], bpm=68, drums=0, pluck=.7, pad=.9, bass=.5),
    'warm': dict(prog=['F', 'C', 'Dm', 'Bb'], bpm=80, drums=.3, pluck=.8, pad=.8, bass=.6),
    'mystery': dict(prog=['Em', 'C', 'Am', 'Bm'], bpm=76, drums=.4, pluck=.6, pad=.8, bass=.8, pulse=.6),
}

def music(mood, dur, seed=1):
    m = MOODS.get(mood, MOODS['curious'])
    r = np.random.default_rng(seed)
    beat = 60 / m['bpm']; bar = beat * 4
    n = int(dur * SR) + SR
    L = np.zeros(n); R = np.zeros(n)
    def add(y, t, pan=0.0, g=1.0):
        i = int(t * SR); j = min(n, i + len(y));
        if i >= n: return
        y = y[:j - i] * g
        L[i:j] += y * (1 - pan) ; R[i:j] += y * (1 + pan)
    nbars = int(dur / bar) + 1
    arp_pat = [0, 1, 2, 1, 2, 0, 1, 2]
    for b in range(nbars):
        ch = chord_notes(m['prog'][b % len(m['prog'])])
        t0 = b * bar
        # pad
        if m['pad']:
            pad = sum(tone(note(x + 12), bar + .5, harm=(1, .3, .12, .05), vib=.002) for x in ch)
            pad *= env_adsr(len(pad), a=.6, d=.4, s=.8, r=.6)
            add(lowpass(pad, .08) * .05 * m['pad'], t0, pan=0)
        # bass
        if m['bass']:
            for k in (0, 2):
                bs = tone(note(ch[0] - 12), beat * 1.8, harm=(1, .4, .1), dec=.6) * env_adsr(int(beat * 1.8 * SR), a=.01, d=.2, s=.6, r=.2)
                add(bs * .16 * m['bass'], t0 + k * beat)
        # pluck arpeggio (8ths)
        if m['pluck']:
            for k in range(8):
                if r.random() < .12: continue
                nn = ch[arp_pat[(k + b) % 8]] + 24 + (12 if (k == 7 and r.random() < .3) else 0)
                pl = tone(note(nn), .6, harm=(1, .35, .15, .08), dec=.22)
                add(pl * .055 * m['pluck'], t0 + k * beat / 2, pan=(.25 if k % 2 else -.25))
        # pulse
        if m.get('pulse'):
            for k in range(8):
                p = tone(note(ch[0]), .18, harm=(1, .6, .3), dec=.07)
                add(p * .03 * m['pulse'], t0 + k * beat / 2)
        # drums
        if m['drums']:
            for k in range(4):
                if k in (0, 2):
                    tt = np.arange(int(.25 * SR)) / SR
                    kick = np.sin(2 * np.pi * (55 + 90 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14)
                    add(kick * .22 * m['drums'], t0 + k * beat)
                if k in (1, 3):
                    nz = r.standard_normal(int(.18 * SR)) * np.exp(-np.arange(int(.18 * SR)) / SR * 22)
                    add(lowpass(nz, .5) * .05 * m['drums'], t0 + k * beat)
                for h in range(2):
                    nz = r.standard_normal(int(.05 * SR)); nz = nz - lowpass(nz, .3)
                    add(nz * np.exp(-np.arange(len(nz)) / SR * 80) * .03 * m['drums'], t0 + k * beat + h * beat / 2, pan=.3)
    st = np.stack([L, R], 1)[:int(dur * SR)]
    st /= max(1e-6, np.abs(st).max()) / .5
    return st

def sfx(name):
    def T(d): return np.arange(int(d * SR)) / SR
    if name == 'pop':
        t = T(.15); y = np.sin(2 * np.pi * (500 + 900 * t / .15) * t) * np.exp(-t * 30)
    elif name == 'ding':
        t = T(1.2); y = (np.sin(2 * np.pi * 1318 * t) + .5 * np.sin(2 * np.pi * 2637 * t)) * np.exp(-t * 4)
    elif name == 'whoosh':
        t = T(.5); nz = rng.standard_normal(len(t)); y = lowpass(nz, .08) * np.sin(np.pi * t / .5) ** 2 * 3
    elif name == 'swish':
        t = T(.35); nz = rng.standard_normal(len(t)); y = (nz - lowpass(nz, .2)) * np.sin(np.pi * t / .35) ** 3 * .8
    elif name == 'boing':
        t = T(.5); y = np.sin(2 * np.pi * (200 + 120 * np.sin(2 * np.pi * 9 * t)) * t) * np.exp(-t * 6)
    elif name == 'sparkle':
        y = np.zeros(int(.9 * SR))
        for i, f in enumerate([1568, 2093, 2637, 3136]):
            t = T(.5); s = np.sin(2 * np.pi * f * t) * np.exp(-t * 9); a = int(i * .08 * SR); y[a:a + len(s)] += s * .5
    elif name == 'thud':
        t = T(.3); y = np.sin(2 * np.pi * (60 + 60 * np.exp(-t * 20)) * t) * np.exp(-t * 12)
    elif name == 'heart':
        y = np.zeros(int(1.0 * SR))
        for a in (0, .22):
            t = T(.2); s = np.sin(2 * np.pi * 50 * t) * np.exp(-t * 18); i = int(a * SR); y[i:i + len(s)] += s
    elif name == 'buzz':
        t = T(.6); y = np.sign(np.sin(2 * np.pi * 180 * t)) * .3 * (np.sin(2 * np.pi * 8 * t) > 0)
        y = lowpass(y, .3)
    elif name == 'rewind':
        t = T(1.0); y = np.sin(2 * np.pi * (1800 - 1400 * t) * t * 1.0) * .3 + lowpass(rng.standard_normal(len(t)), .3) * .4
        y *= np.sin(np.pi * t) ** .5
    elif name == 'tick':
        t = T(.05); y = np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 120)
    elif name == 'gasp':
        t = T(.4); y = lowpass(rng.standard_normal(len(t)), .25) * np.sin(np.pi * t / .4) * .8
    else:
        y = np.zeros(10)
    y = y / max(1e-6, np.abs(y).max())
    return y

def read_wav(p):
    with wave.open(p) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        if w.getnchannels() == 2: a = a.reshape(-1, 2).mean(1)
    return a

def main():
    vd = sys.argv[1]
    tl = json.load(open(os.path.join(vd, 'timeline.json')))
    sc = json.load(open(os.path.join(vd, 'script.json')))
    ev = json.load(open(os.path.join(vd, 'events.json'))) if os.path.exists(os.path.join(vd, 'events.json')) else []
    voice = read_wav(os.path.join(vd, 'voice.wav'))
    n = len(voice); dur = n / SR
    # music: per chapter mood, crossfaded
    mus = np.zeros((n, 2))
    chs = tl['chapters']
    segs = []
    for i, c in enumerate(chs):
        mood = sc['chapters'][i].get('mood', sc.get('mood', 'curious'))
        a = c['start'] if i else 0
        b = chs[i + 1]['start'] if i + 1 < len(chs) else dur
        if segs and segs[-1][2] == mood: segs[-1][1] = b
        else: segs.append([a, b, mood])
    for k, (a, b, mood) in enumerate(segs):
        X = 1.5
        a2 = max(0, a - X / 2); b2 = min(dur, b + X / 2)
        m = music(mood, b2 - a2, seed=k + 3)
        ia = int(a2 * SR); m = m[:n - ia]
        fade = np.ones(len(m)); fl = int(X * SR)
        if k: fade[:fl] = np.linspace(0, 1, fl)
        if k + 1 < len(segs): fade[-fl:] = np.linspace(1, 0, fl)
        mus[ia:ia + len(m)] += m * fade[:, None]
    # ducking from words
    act = np.zeros(n)
    for w in tl['words']:
        act[int(w['s'] * SR):int(w['e'] * SR) + int(.12 * SR)] = 1
    k = int(.25 * SR); win = np.ones(k) / k
    act = np.convolve(act, win, mode='same')
    gain = 0.32 - 0.20 * np.clip(act * 1.5, 0, 1)
    mus *= gain[:, None]
    out = mus + voice[:, None] * 0.95
    for e in ev:
        y = sfx(e['s']) * e.get('g', .25)
        i = int(e['t'] * SR); j = min(n, i + len(y))
        if i < 0 or i >= n: continue
        out[i:j, 0] += y[:j - i]; out[i:j, 1] += y[:j - i]
    # fade out end
    fo = int(1.2 * SR); out[-fo:] *= np.linspace(1, 0, fo)[:, None]
    peak = np.abs(out).max(); out *= min(1.0, .97 / peak)
    with wave.open(os.path.join(vd, 'mix.wav'), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    print('mix ok', round(dur, 1), 's, events', len(ev))

if __name__ == '__main__':
    main()

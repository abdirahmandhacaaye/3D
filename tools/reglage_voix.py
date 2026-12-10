"""Voix officielle « Abdi 2 naturelle x1,3 » : blancs ramenés à ~0,22 s, tempo x1,3 (sans changer la hauteur),
voix légère (pas de graves renforcés, bas-médiums 260 Hz un peu retirés, aigus éclaircis), compression, -11 LUFS, crêtes -1 dB.
Usage : python3 reglage_voix.py brut.mp3 nom   ->  nom_voix.wav"""
import sys, subprocess, numpy as np, wave
src, nom = sys.argv[1], sys.argv[2]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '44100', '_raw.wav'], check=True)
w = wave.open('_raw.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
hop = int(sr * 0.01); env = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2) + 1e-12) for i in range(0, len(x) - hop, hop)])
db = 20 * np.log10(env); thr = max(-45, np.percentile(db, 95) - 35); sil = db < thr
keep = np.ones(len(x), bool); i = 0; MAXS = int(0.22 / 0.01)
while i < len(sil):
    if sil[i]:
        j = i
        while j < len(sil) and sil[j]: j += 1
        if j - i > MAXS:
            a = (i + MAXS // 2) * hop; b = (j - MAXS // 2) * hop; keep[a:b] = False
        i = j
    else: i += 1
y = x[keep]
wo = wave.open('_cut.wav', 'w'); wo.setnchannels(1); wo.setsampwidth(2); wo.setframerate(sr); wo.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); wo.close()
af = ('atempo=1.3,highpass=f=80,equalizer=f=260:t=q:w=1.2:g=-2.5,equalizer=f=5000:t=q:w=1.0:g=2.5,'
      'acompressor=threshold=-20dB:ratio=4:attack=5:release=80:makeup=4,loudnorm=I=-11:TP=-1.2:LRA=7')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '_cut.wav', '-af', af, '-ar', '44100', nom + '_voix.wav'], check=True)
d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', nom + '_voix.wav'], capture_output=True, text=True).stdout)
print('brut %.1fs -> sans blancs %.1fs -> FINAL %.1fs' % (len(x) / sr, len(y) / sr, d))

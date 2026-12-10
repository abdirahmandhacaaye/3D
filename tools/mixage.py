"""Mixage : voix (devant) + musique (-23 LUFS environ, baisse quand la voix parle) + bruitages.
Usage : python3 mixage.py voix.wav musique.wav sortie.wav [bruitages.wav]"""
import sys, subprocess
v, m, o = sys.argv[1:4]; b = sys.argv[4] if len(sys.argv) > 4 else None
d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v], capture_output=True, text=True).stdout) + 0.8
ins = ['-i', v, '-stream_loop', '-1', '-i', m] + (['-i', b] if b else [])
f = ('[1:a]aresample=44100,volume=0.22,aformat=channel_layouts=stereo[mu];[0:a]aresample=44100,aformat=channel_layouts=stereo,asplit=2[vo][sc];'
     '[mu][sc]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=350[duck];')
if b: f += '[2:a]aresample=44100,aformat=channel_layouts=stereo,volume=0.55[fx];[vo][duck][fx]amix=inputs=3:normalize=0:duration=first[mx];'
else: f += '[vo][duck]amix=inputs=2:normalize=0:duration=first[mx];'
f += '[mx]apad=pad_dur=0.8,alimiter=limit=0.92[out]'
subprocess.run(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', f, '-map', '[out]', '-t', str(d), '-ar', '44100', o], check=True)
print('mix ->', o, round(d, 2))

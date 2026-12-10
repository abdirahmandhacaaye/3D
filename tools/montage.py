"""Montage : images 540 px -> 1080x1920 (agrandies proprement), habillage ASS, son mixé.
Usage : python3 montage.py <dossier_episode> <sortie.mp4> [durée_max_s]"""
import sys, subprocess, os
D, OUT = sys.argv[1], sys.argv[2]; dur = sys.argv[3] if len(sys.argv) > 3 else None
vf = ('scale=1080:1920:flags=lanczos,unsharp=5:5:0.6:5:5:0.0,'
      'subtitles=%s:fontsdir=/root/.fonts' % os.path.join(D, 'habillage.ass'))
cmd = ['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', os.path.join(D, 'frames', 'f_%04d.jpg'),
       '-i', os.path.join(D, 'voice', 'mix.wav'), '-vf', vf, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
       '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest']
if dur: cmd += ['-t', dur]
subprocess.run(cmd + [OUT], check=True)
print(OUT, subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', OUT], capture_output=True, text=True).stdout.strip())

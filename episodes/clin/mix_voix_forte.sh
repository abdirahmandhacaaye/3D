#!/bin/bash
# La voix est la référence : voix à -14 LUFS, bruitages 12 dB en dessous, musique 20 dB en dessous.
# usage : ./mix_voix_devant.sh essai5_ta_voix_Abdi1
n=$1
lufs(){ ffmpeg -i $1 -af ebur128 -f null - 2>&1 | grep -E '^\s+I:' | tail -1 | awk '{print $2}'; }
V=$(lufs ${n}_voix.wav); B=$(lufs ${n}_bruits.wav); M=$(lufs ${n}_musique.wav)
gv=$(python3 -c "print(-10-($V))"); gb=$(python3 -c "print(-30-($B))"); gm=$(python3 -c "print(-38-($M))")
ffmpeg -v error -y -i ${n}_voix.wav -i ${n}_bruits.wav -i ${n}_musique.wav -filter_complex \
 "[0]volume=${gv}dB,alimiter=limit=0.9:level=disabled[v];[1]volume=${gb}dB,alimiter=limit=0.35:level=disabled[b];[2]volume=${gm}dB[m];[v][b][m]amix=inputs=3:normalize=0,alimiter=limit=0.95:level=disabled" \
 -ar 44100 -b:a 192k $n.mp3
echo "$n : voix $V -> -10, bruits $B -> -30, musique $M -> -38, total $(lufs $n.mp3) LUFS"

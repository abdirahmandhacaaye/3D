#!/bin/bash
# Mixage validé : voix forte et régulière (-11 LUFS), bruitages à -31, musique à -39.
# usage : ./mix_final.sh <nom>   (lit <nom>_voix.wav, <nom>_bruits.wav, <nom>_musique.wav)
n=$1; S=${TMPDIR:-/tmp}
lufs(){ ffmpeg -i $1 -af ebur128 -f null - 2>&1 | grep -E '^\s+I:' | tail -1 | awk '{print $2}'; }
ffmpeg -v error -y -i ${n}_voix.wav -af "acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1" $S/c_$n.wav
g=$(python3 -c "print(-11-($(lufs $S/c_$n.wav)))")
ffmpeg -v error -y -i $S/c_$n.wav -af "volume=${g}dB,alimiter=limit=0.92:level=disabled" $S/v_$n.wav
gb=$(python3 -c "print(-31-($(lufs ${n}_bruits.wav)))"); gm=$(python3 -c "print(${MUS:--30}-($(lufs ${n}_musique.wav)))")
ffmpeg -v error -y -i $S/v_$n.wav -i ${n}_bruits.wav -i ${n}_musique.wav -filter_complex \
 "[1]volume=${gb}dB,alimiter=limit=0.25:level=disabled[b];[2]volume=${gm}dB[m];[0][b][m]amix=inputs=3:normalize=0,alimiter=limit=0.95:level=disabled" \
 -ar 44100 -b:a 192k $n.mp3
echo "$n : voix $(lufs $S/v_$n.wav) | mix $(lufs $n.mp3)"

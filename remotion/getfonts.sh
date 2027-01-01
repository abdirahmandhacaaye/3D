#!/bin/bash
# rend une image, télécharge les polices que le navigateur n'a pas trouvées, recommence
# usage: ./getfonts.sh <Composition> <frame>
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
for i in 1 2 3; do
  npx remotion still src/index.ts $1 out/$1.png --frame=$2 --log=verbose --browser-executable=$B --gl=swangle > /tmp/claude-0/s/216395088949/scratchpad/still.log 2>&1
  M=$(grep -oE "/gstatic/[^ \"']+\.woff2" /tmp/claude-0/s/216395088949/scratchpad/still.log | sort -u)
  N=0; for p in $M; do f=public$p; [ -s $f ] && continue; mkdir -p $(dirname $f); curl -s -o $f https://fonts.gstatic.com/${p#/gstatic/}; N=$((N+1)); done
  [ $N = 0 ] && break
done
tail -2 /tmp/claude-0/s/216395088949/scratchpad/still.log

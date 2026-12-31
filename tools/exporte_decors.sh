#!/bin/bash
# Refait les fichiers des décors et des habitants du nouvel outil (environ 10 min) dans assets_aura/raw
cp "$(dirname "$0")/dump_world.js" "$(dirname "$0")/dump.mjs" /home/user/reel/engine/
cd /home/user/reel/engine && mkdir -p /home/user/3d/assets_aura/raw
export SHELL_EXE=${SHELL_EXE:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
for p in hall city stall cb cf ca mf mb sea wf gr met fb far kid folk0 folk1 folk2 folk3 folk4 girl king giant guard; do
  node dump.mjs ./dump_world.js /home/user/3d/assets_aura/raw/$p.json $p && gzip -9 -f /home/user/3d/assets_aura/raw/$p.json
done

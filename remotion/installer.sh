#!/bin/bash
# Réinstalle l'atelier Remotion (les 11 skills) sur une machine neuve : environ 1 minute.
cd "$(dirname "$0")"
npm ci -s || npm i -s
node patch_fonts.mjs
for d in skills/*/; do mkdir -p ~/.claude/skills/$(basename $d); cp $d/SKILL.md ~/.claude/skills/$(basename $d)/; done
echo "Prêt. Image de test : ./getfonts.sh CutoutTest 120"

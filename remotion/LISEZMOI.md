# Atelier Remotion : 11 styles de vidéos

Installé le 1er janvier 2027, testé un par un (une image par style : `out/planche_11_skills.jpg`).

| # | Style | Dossier | Test |
|---|---|---|---|
| 1 | Cutout Comedy (papier découpé) | src/cutout-comedy | CutoutTest |
| 2 | Paper Desk (bureau, stylo) | src/paper-desk | PaperDesk |
| 3 | Case File 3D (dossier d'enquête) | src/case-file-3d | CaseFile |
| 4 | Deep Space (espace) | src/deep-space | DeepSpace |
| 5 | Stickman (bonhomme bâton) | src/stickman | Stickman |
| 6 | Fantasy Realm 3D (jeu vidéo) | src/fantasy-realm-3d | Fantasy |
| 7 | ISO World (petit monde) | src/iso-world | IsoWorld |
| 8 | Acid Lab (hacker vert) | src/acid-lab | AcidLab |
| 9 | VHS Retro (années 80) | src/vhs-retro | VhsRetro |
| 10 | Anime Impact (manga) | src/anime-impact | AnimeImpact |
| 11 | War Room (cartes d'histoire) | src/war-room | WarRoom |

- Nouvelle machine : `./installer.sh`.
- Une image : `./getfonts.sh <Test> <image>` (télécharge aussi les polices manquantes dans `public/gstatic/`).
- Une vidéo : `npx remotion render src/index.ts <Test> out/x.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --gl=swangle --concurrency=2`
  (pas plus de 2 navigateurs à la fois : sinon la mémoire est pleine). Environ 22 s de calcul par seconde de vidéo.
- Polices : le navigateur du rendu ne passe pas par le proxy pour fonts.gstatic.com, donc `patch_fonts.mjs` les fait lire
  depuis `public/gstatic/`. À relancer après chaque `npm i`.
- Les scènes de test de Deep Space, ISO World, Acid Lab et Anime Impact ont été écrites ici (le skill ne donne que le squelette).

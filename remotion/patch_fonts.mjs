// Le navigateur du rendu ne fait pas confiance au proxy pour fonts.gstatic.com :
// les polices Google sont lues depuis public/gstatic/ (mêmes chemins). Relancer après chaque npm i.
import fs from 'fs';
const D = 'node_modules/@remotion/google-fonts/dist/';
for (const f of [D + 'esm/' + fs.readdirSync(D + 'esm').find(n => /^ABeeZee-.*\.mjs$/.test(n)), D + 'cjs/base.js']) {
let s = fs.readFileSync(f, 'utf8');
const head = f.endsWith('.mjs') ? "import {staticFile as __sf} from 'remotion';\n" : "const __sf = require('remotion').staticFile;\n";
if (!s.includes('__local')) {
  s = s.replace(/^/, head + "const __local = (u) => u.startsWith('https://fonts.gstatic.com/') ? __sf('gstatic/' + u.slice(26)) : u;\n");
  s = s.replace('NoReactInternals.fetchFontData(font)', 'NoReactInternals.fetchFontData(__local(font))');
  s = s.replace('NoReactInternals.fetchFontData(font.src)', 'NoReactInternals.fetchFontData(__local(font.src))');
  fs.writeFileSync(f, s);
}
console.log('patch', f, (s.match(/__local\(/g) || []).length);
}

// node still.mjs <expr-file.js> out.png [t] [w h]
// expr file defines function frame(t) returning SVG inner content (1920x1080)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NODE_PATH + '/playwright');
import fs from 'fs';
import path from 'path';
const dir = path.dirname(new URL(import.meta.url).pathname);
const [, , file, out, tArg, wArg, hArg] = process.argv;
const Wd = +(wArg || 1920), Hd = +(hArg || 1080);
const libs = ['core', 'person', 'sets', 'props', 'fx'].map(n => path.join(dir, 'lib', n + '.js')).filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n');
const user = fs.readFileSync(file, 'utf8');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000}svg{display:block}</style></head><body><div id="root"></div><script>${libs}\n${user}\nwindow.__draw=function(t){document.getElementById('root').innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="${Wd}" height="${Hd}" viewBox="0 0 ${Wd} ${Hd}">'+frame(t)+'</svg>';};</script></body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: Wd, height: Hd } });
await p.setContent(html);
const ts = (tArg || '0').split(',').map(Number);
for (const t of ts) {
  await p.evaluate(t => window.__draw(t), t);
  const o = ts.length > 1 ? out.replace('.png', `_${t}.png`) : out;
  await p.screenshot({ path: o });
}
await b.close();

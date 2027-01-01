// node render.mjs VIDEO_DIR [--workers 4] [--fps 30] [--from s --to s] [--stills t1,t2] [--out file.mp4]
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require((process.env.NODE_PATH || '/opt/node22/lib/node_modules') + '/playwright');
import fs from 'fs';
import path from 'path';
import { spawn, execFileSync } from 'child_process';
const dir = path.dirname(new URL(import.meta.url).pathname);
const args = process.argv.slice(2);
const vd = path.resolve(args[0]);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const fps = +opt('fps', 30), workers = +opt('workers', 4);
const TL = JSON.parse(fs.readFileSync(path.join(vd, 'timeline.json'), 'utf8'));
const libs = ['core', 'person', 'sets', 'props', 'fx', 'director'].map(n => fs.readFileSync(path.join(dir, 'lib', n + '.js'), 'utf8')).join('\n');
const extra = fs.existsSync(path.join(vd, 'extra.js')) ? fs.readFileSync(path.join(vd, 'extra.js'), 'utf8') : '';
const shots = fs.readFileSync(path.join(vd, 'shots.js'), 'utf8');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000;overflow:hidden}svg{display:block}</style></head><body><div id="root"></div><script>const TL=${JSON.stringify(TL)};\n${libs}\n${extra}\n${shots}\nwindow.__draw=function(t){document.getElementById('root').innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">'+frame(t)+'</svg>';};</script></body></html>`;
const from = +opt('from', 0), to = +opt('to', TL.duration);
const stills = opt('stills', null);
const outDir = path.join(vd, 'out'); fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
async function newPage() { const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.error('PAGEERR', e.message)); await p.setContent(html); return p; }
if (args.includes('--events')) {
  const p = await newPage();
  const ev = await p.evaluate(() => {
    const M = { power: 'pop', fact: 'ding', title: 'swish', big: 'boing', phone: 'buzz', rewind: 'rewind', sparkle: 'sparkle', flash: 'whoosh', emoji: 'pop', emojiW: 'pop', chapter: 'swish', thought: 'pop', item: 'pop', glow: 'sparkle' };
    const out = []; const S = resolve(); let prevSet = null;
    for (const sh of S) {
      if (prevSet && sh.set !== prevSet && sh.t0 > 1) out.push({ t: sh.t0, s: 'whoosh', g: .12 });
      prevSet = sh.set;
      for (const f of sh.fxr) { const s = f.sfx === false ? null : (f.sfx || M[f.k]); if (s) out.push({ t: f.ta, s, g: f.g || (s === 'whoosh' ? .15 : .22) }); }
      for (const e of (sh.sfx || [])) { const f = typeof e.at === 'number' ? { t: sh.t0 + e.at } : findCue(e.at || '', sh.wi); if (f) out.push({ t: f.t, s: e.s, g: e.g || .25 }); }
    }
    return { out, warn: window.__warn || [] };
  });
  fs.writeFileSync(path.join(vd, 'events.json'), JSON.stringify(ev.out));
  if (ev.warn.length) console.log('WARN\n' + ev.warn.join('\n'));
  console.log('events', ev.out.length);
  await browser.close(); process.exit(0);
}
if (stills) {
  const p = await newPage();
  for (const t of stills.split(',').map(Number)) {
    await p.evaluate(t => window.__draw(t), t);
    await p.screenshot({ path: path.join(outDir, `still_${String(t.toFixed(1)).padStart(6, '0')}.png`) });
  }
  const warn = await p.evaluate(() => window.__warn || []);
  if (warn.length) console.log('WARN', warn.join('\n'));
  await browser.close(); process.exit(0);
}
const N = Math.round((to - from) * fps);
const per = Math.ceil(N / workers);
const t0 = Date.now();
async function work(w) {
  const a = w * per, b = Math.min(N, a + per); if (a >= b) return null;
  const p = await newPage();
  const file = path.join(outDir, `part_${w}.mp4`);
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = a; f < b; f++) {
    const t = from + f / fps;
    await p.evaluate(t => window.__draw(t), t);
    const buf = await p.screenshot({ type: 'jpeg', quality: 90 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (w === 0 && (f - a) % 300 === 0) console.log(`w0 ${f - a}/${b - a} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await p.close();
  return file;
}
const parts = (await Promise.all([...Array(workers).keys()].map(work))).filter(Boolean);
await browser.close();
const list = path.join(outDir, 'parts.txt');
fs.writeFileSync(list, parts.map(f => `file '${f}'`).join('\n'));
const out = opt('out', path.join(outDir, 'video_raw.mp4'));
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out]);
parts.forEach(f => fs.unlinkSync(f));
console.log('done', out, ((Date.now() - t0) / 1000).toFixed(0) + 's');

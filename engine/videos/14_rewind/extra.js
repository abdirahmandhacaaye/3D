function watchUI(t, k, fin, f) { // wrist watch with counter
  const a = clamp(fin / .4);
  const from = f.from != null ? f.from : 365, to = f.to != null ? f.to : from;
  const v = Math.round(lerp(from, to, ease(clamp((fin - (f.d0 || .6)) / (f.dd || 1.5)))));
  const low = v < 100;
  let s = rect(-70, -260, 140, 520, '#3a3a3a', 30) + circ(0, 0, 170, '#222') + circ(0, 0, 150, low ? '#3a1212' : '#12213a');
  s += txt(0, -40, f.time || '07:42:10', { size: 40, fill: '#9ad0ff', family: "'DejaVu Sans Mono',monospace" });
  s += txt(0, 50, String(v), { size: 92, fill: low ? '#ff5a5a' : '#f4c430', weight: 900 });
  return rect(0, 0, W, H, `rgba(15,15,30,${.4 * a})`) + op(a, tr(f.x || 960, f.y || 560, s, Math.max(.01, easeBack(a)) * (f.s || 1)));
}
function snap(t, k, fin, f, hp) { const a = clamp(1 - fin / .5); return op(a, tr(hp.x + (f.dx || 110), hp.y + (f.dy || 260), txt(0, 0, 'CLAC !', { size: 56, fill: '#fff', stroke: '#3a5ad0', sw: 10 }) + circ(0, -20, 60 + fin * 160, 'none', 'stroke="#7fd0ff" stroke-width="6"'))); }
function memories(t, k, fin, f) { // photos fading to black
  const a = clamp(fin / .4);
  const items = f.items || ['🎂', '👩‍🏫', '🐱'];
  let s = rect(0, 0, W, H, `rgba(10,10,20,${.55 * a})`);
  items.forEach((e, i) => {
    const ki = clamp((fin - .3 - i * (f.every || 2.6)) / .4), gone = clamp((fin - .3 - i * (f.every || 2.6) - (f.fade || 1.6)) / .8);
    const x = 560 + i * 400, r = (i - 1) * 6;
    let card = rect(-160, -200, 320, 380, '#fff', 8) + rect(-140, -180, 280, 260, f.restore ? '#cfe6f4' : '#cfe6f4', 4) + `<text x="0" y="-10" font-size="150" text-anchor="middle" font-family="'Noto Color Emoji',sans-serif">${e}</text>`;
    card += f.restore ? '' : op(gone, rect(-160, -200, 320, 380, '#111', 8) + txt(0, 0, '?', { size: 140, fill: '#444' }));
    s += op(ki, tr(x, 540, card, 1, r));
  });
  return op(a, s);
}
function scoreCard(t, k, fin, f) { const a = clamp(fin / .4); return op(a, tr(960, 520, rect(-300, -200, 600, 400, '#fff', 20, 'stroke="#e5484d" stroke-width="8"') + txt(0, -100, 'Contrôle de maths', { size: 44, fill: '#333' }) + txt(0, 90, f.v || '14/20', { size: 170, fill: '#e5484d', weight: 900, family: "'Comic Sans MS','DejaVu Sans',sans-serif" }), Math.max(.01, easeBack(a)))); }

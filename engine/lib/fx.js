// Overlays & graphic effects
function badge(label, sub, a = 1) { // top-left chapter pill like "CP | Lundi"
  const w = 60 + (label.length + sub.length) * 19;
  return op(a, rect(24, 22, w, 52, 'rgba(255,255,255,.92)', 26, 'stroke="#e5484d" stroke-width="3"') + txt(54, 59, label, { size: 26, fill: '#e5484d', anchor: 'start', weight: 900 }) + txt(70 + label.length * 19, 59, sub, { size: 24, fill: '#333', anchor: 'start', weight: 700 }));
}
// value bubble above a head (the "power"): x = person x, y = top of head
function powerTag(x, y, value, o = {}, k = 1) {
  const c = o.c || '#e5484d', fc = o.fc || '#fff', sz = o.size || 54;
  const w = Math.max(110, String(value).length * sz * .62 + 54), hh = sz + 30;
  const s = easeBack(k), bob = Math.sin((o.t || 0) * 3 + x) * 4;
  return op(clamp(k * 2), tr(x, y - 30 + bob, rect(-w / 2, -hh, w, hh, c, 18, `stroke="${o.stroke || '#fff'}" stroke-width="5"`) + poly([[-14, -2], [14, -2], [0, 18]], c) + txt(0, -hh / 2 + sz * .36, value, { size: sz, fill: fc, weight: 900 }) + (o.glow ? circ(0, -hh / 2, w * .7, 'rgba(255,255,255,.0)', `stroke="${c}" stroke-opacity=".25" stroke-width="10"`) : ''), Math.max(0.01, s)));
}
function speech(x, y, s, o = {}, k = 1) { // speech bubble pointing down to (x,y)
  const lines = wrap(s, o.max || 22), sz = o.size || 38, lh = sz * 1.22;
  const w = Math.max(...lines.map(l => l.length)) * sz * .56 + 60, h = lines.length * lh + 40;
  const bx = clamp(x - w / 2 + (o.dx || 0), 20, W - w - 20), by = y - h - 34;
  let inner = rect(bx, by, w, h, o.bg || '#fff', 26, 'stroke="#2b2b33" stroke-width="4"') + poly([[x - 16, by + h - 3], [x + 16, by + h - 3], [x + (o.tail || 0), y - 6]], o.bg || '#fff') + line(x - 16, by + h, x + (o.tail || 0), y - 6, '#2b2b33', 4) + line(x + 16, by + h, x + (o.tail || 0), y - 6, '#2b2b33', 4);
  lines.forEach((l, i) => inner += txt(bx + w / 2, by + 20 + lh * (i + .78), l, { size: sz, fill: o.fc || '#222', weight: 800 }));
  const sc = easeBack(clamp(k * 1.4));
  return op(clamp(k * 3), `<g transform="translate(${x},${y}) scale(${Math.max(.01, sc).toFixed(3)}) translate(${-x},${-y})">${inner}</g>`);
}
function thought(x, y, inner, w = 300, h = 200, k = 1) {
  const sc = easeBack(clamp(k * 1.3));
  const cx = x, cy = y - h / 2 - 60;
  let s = ell(cx, cy, w / 2, h / 2, '#fff', 'stroke="#2b2b33" stroke-width="4"') + circ(x - 20, y - 30, 16, '#fff', 'stroke="#2b2b33" stroke-width="4"') + circ(x - 34, y, 9, '#fff', 'stroke="#2b2b33" stroke-width="3"');
  s += tr(cx, cy, inner);
  return op(clamp(k * 3), `<g transform="translate(${x},${y}) scale(${Math.max(.01, sc).toFixed(3)}) translate(${-x},${-y})">${s}</g>`);
}
function wrap(s, max) { const words = String(s).split(' '); const out = []; let cur = ''; for (const w of words) { if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } if (cur) out.push(cur); return out; }
function titleCard(title, sub, k, o = {}) { // big centered title over dimmed bg
  const a = clamp(k * 3) * clamp((1 - k) * 4);
  const lines = wrap(title, 22);
  let s = rect(0, 0, W, H, `rgba(20,18,30,${.55 * a})`);
  lines.forEach((l, i) => s += op(a, txt(960, 500 - (lines.length - 1) * 50 + i * 100 + (1 - easeOut(k * 3)) * 30, l, { size: o.size || 92, fill: '#fff', stroke: o.stroke || '#e5484d', sw: 14 })));
  if (sub) s += op(a, txt(960, 520 + lines.length * 60, sub, { size: 44, fill: '#f4c430', weight: 800 }));
  return s;
}
function chapterCard(n, name, k) { // short card at chapter start
  const a = clamp(k * 4) * clamp((1 - k) * 4);
  const x = lerp(-700, 0, easeOut(k * 3)) + lerp(0, 700, ease((k - .75) * 4));
  return op(a, tr(x, 0, rect(560, 420, 800, 200, '#ffffff', 30, 'stroke="#e5484d" stroke-width="6"') + txt(960, 498, n, { size: 40, fill: '#e5484d', weight: 900 }) + txt(960, 576, name, { size: 64, fill: '#222', weight: 900 })));
}
function factCard(title, lines, k, o = {}) { // "Dans la vraie vie" research card
  const a = clamp(k * 5) * clamp((1 - k) * 8);
  const y0 = 230 + (1 - easeOut(clamp(k * 4))) * 60;
  let s = rect(0, 0, W, H, `rgba(15,20,35,${.6 * a})`);
  let inner = rect(360, y0, 1200, 600, '#fffaf0', 30, 'stroke="#2f9e62" stroke-width="8"') + rect(360, y0, 1200, 100, '#2f9e62', 30) + rect(360, y0 + 60, 1200, 40, '#2f9e62');
  inner += txt(960, y0 + 68, title, { size: 50, fill: '#fff', weight: 900 });
  const ls = lines.flatMap(l => wrap(l, 40));
  ls.forEach((l, i) => inner += op(clamp((k - .05 - i * .03) * 8), txt(960, y0 + 190 + i * 66, l, { size: 44, fill: '#222', weight: i === 0 && o.boldFirst ? 900 : 700 })));
  if (o.source) inner += txt(960, y0 + 560, o.source, { size: 28, fill: '#666', weight: 600 });
  return s + op(a, inner);
}
function bigNumber(x, y, value, k, o = {}) { const sc = easeBack(clamp(k * 2)); return op(clamp(k * 4), tr(x, y, txt(0, 0, value, { size: o.size || 180, fill: o.c || '#e5484d', stroke: '#fff', sw: 16, weight: 900 }), Math.max(.01, sc))); }
function sparkles(x, y, t, r = 120, c = '#ffe27a', n = 8) { let s = ''; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + t * .8, d = r * (0.7 + 0.3 * Math.sin(t * 3 + i)), sz = 8 + 6 * Math.sin(t * 5 + i * 2); s += tr(x + Math.cos(a) * d, y + Math.sin(a) * d, path(`M0,${-sz * 2} L${sz * .5},${-sz * .5} L${sz * 2},0 L${sz * .5},${sz * .5} L0,${sz * 2} L${-sz * .5},${sz * .5} L${-sz * 2},0 L${-sz * .5},${-sz * .5}Z`, c)); } return s; }
function vignette(a = .35) { return `<defs><radialGradient id="vg" cx="50%" cy="50%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="${a}"/></radialGradient></defs>` + rect(0, 0, W, H, 'url(#vg)'); }
function flash(k) { return op(clamp(1 - k), rect(0, 0, W, H, '#fff')); }
function tint(c, a) { return rect(0, 0, W, H, c, 0, `opacity="${a}"`); }
function emoji(x, y, e, s = 80, k = 1) { return op(clamp(k * 3), tr(x, y, `<text x="0" y="0" font-size="${s}" text-anchor="middle" font-family="'Noto Color Emoji', sans-serif">${e}</text>`, Math.max(.01, easeBack(clamp(k * 2))))); }
function phoneScreen(x, y, msgs, k = 1, o = {}) { // big phone with chat bubbles
  const s0 = easeOut(clamp(k * 3));
  let s = rect(-190, -360, 380, 720, '#1d1f24', 46) + rect(-172, -330, 344, 660, o.bg || '#f2f4f7', 30) + rect(-172, -330, 344, 80, o.head || '#3e7bd6', 30) + rect(-172, -280, 344, 30, o.head || '#3e7bd6');
  s += txt(0, -276, o.title || 'Messages', { size: 30, fill: '#fff' });
  let yy = -210;
  msgs.forEach((m, i) => { const ki = clamp((k - .1 - i * .12) * 6); if (ki <= 0) return; const ls = wrap(m.t, 18); const h = ls.length * 34 + 22; const w = Math.max(...ls.map(l => l.length)) * 17 + 40; const me = m.me; const bx = me ? 150 - w : -150; s += op(ki, rect(bx, yy, w, h, me ? '#3e7bd6' : '#ffffff', 18, me ? '' : 'stroke="#dde" stroke-width="2"') + ls.map((l, j) => txt(bx + 20, yy + 36 + j * 34, l, { size: 28, fill: me ? '#fff' : '#222', anchor: 'start', weight: 600 })).join('')); yy += h + 18; });
  return tr(x, y + (1 - s0) * 500, s, o.scale || 1);
}
function counterBar(x, y, w, v, label, c = '#2f9e62') { return rect(x, y, w, 34, 'rgba(0,0,0,.15)', 17) + rect(x, y, Math.max(34, w * clamp(v)), 34, c, 17) + txt(x + w / 2, y + 26, label, { size: 24, fill: '#fff' }); }
function zzz(x, y, t) { let s = ''; for (let i = 0; i < 3; i++) { const p = (t * .6 + i / 3) % 1; s += op(Math.sin(p * Math.PI), txt(x + p * 40, y - p * 120, 'z', { size: 30 + p * 26, fill: '#7a8fc0', weight: 900 })); } return s; }
function rewindFx(t, a = 1) { let s = tint('#3a5ad0', .12 * a); for (let i = 0; i < 7; i++) { const yy = ((t * 900 + i * 170) % 1200) - 60; s += op(.35 * a, rect(0, yy, W, 6, '#ffffff')); } return s + op(a, txt(1780, 90, '◀◀', { size: 70, fill: '#fff', stroke: '#3a5ad0', sw: 8 })); }
function glowRing(x, y, r, t, c = '#7fd0ff') { return circ(x, y, r * (1 + .05 * Math.sin(t * 4)), 'none', `stroke="${c}" stroke-width="10" opacity=".55"`) + circ(x, y, r * 1.2, 'none', `stroke="${c}" stroke-width="5" opacity=".25"`); }

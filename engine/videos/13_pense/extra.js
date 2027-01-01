// video 13 — phone UI
function phoneFrame(inner, x = 960, y = 560, sc = 1) {
  return tr(x, y, rect(-200, -380, 400, 760, '#1d1f24', 50) + rect(-182, -350, 364, 700, '#f4f1fb', 34) + rect(-40, -366, 80, 10, '#333', 5) + inner, sc);
}
function appIcon(x, y, s = 1) { return tr(x, y, rect(-60, -60, 120, 120, '#8a5cd0', 30) + ell(0, -6, 38, 30, '#fff') + poly([[-14, 18], [0, 18], [-22, 38]], '#fff') + circ(-12, -6, 5, '#8a5cd0') + circ(4, -6, 5, '#8a5cd0') + circ(20, -6, 5, '#8a5cd0'), s); }
function notif(y, name, a, extra = 'pense à toi') {
  return op(a, tr(0, y, rect(-166, -46, 332, 92, '#ffffff', 22, 'stroke="#e3dcf3" stroke-width="3"') + tr(-120, 0, appIcon(0, 0, .5)) + txt(-80, -6, name, { size: 30, anchor: 'start', fill: '#222', weight: 900 }) + txt(-80, 28, extra, { size: 24, anchor: 'start', fill: '#7a6a9a', weight: 600 })));
}
// f.names: list of names; appear one by one every f.every seconds
function notifPhone(t, k, fin, f) {
  const names = f.names || ['???'], every = f.every || .9;
  const a = clamp(fin / .5);
  let inner = rect(-182, -350, 364, 90, '#8a5cd0', 34) + rect(-182, -290, 364, 30, '#8a5cd0') + txt(0, -292, 'Pensées', { size: 38, fill: '#fff' });
  const shown = Math.min(names.length, Math.floor(fin / every) + 1);
  for (let i = 0; i < shown; i++) { const ki = clamp((fin - i * every) / .3); const slot = shown - 1 - i; if (slot > 5) continue; inner += tr(0, (1 - easeOut(ki)) * -40, notif(-190 + slot * 104, names[i], ki, f.extra)); }
  const dim = f.dim ? rect(0, 0, W, H, `rgba(20,18,40,${.45 * a})`) : '';
  return dim + op(a, phoneFrame(inner, f.x || 960, (f.y || 560) + (1 - easeOut(a)) * 300, f.s || 1));
}
function appInstall(t, k, fin) {
  const a = clamp(fin / .5);
  let inner = rect(-182, -350, 364, 700, '#1e2340', 34);
  for (let i = 0; i < 12; i++) { const c = ['#e5484d', '#3e7bd6', '#2f9e62', '#f4c430', '#f07a2a', '#22a3a3'][i % 6]; inner += rect(-140 + (i % 4) * 76, -300 + Math.floor(i / 4) * 90, 56, 56, c, 14); }
  const k2 = clamp((fin - 1.2) / .6);
  inner += op(k2, tr(0, 120, appIcon(0, 0, 1.4 * easeBack(k2)) + txt(0, 140, 'Pensées', { size: 34, fill: '#fff' })));
  return op(a, phoneFrame(inner, 960, 560 + (1 - easeOut(a)) * 300));
}
function rulesPhone(t, k, fin) {
  const a = clamp(fin / .5);
  let inner = rect(-182, -350, 364, 90, '#8a5cd0', 34) + rect(-182, -290, 364, 30, '#8a5cd0') + txt(0, -292, 'Règles', { size: 38, fill: '#fff' });
  const L = [['1. Une notification =', 'quelqu\'un pense à toi.'], ['2. Tu vois le nom,', 'pas la pensée.'], ['3. L\'appli disparaît', 'dans 7 jours.']];
  L.forEach((l, i) => { const ki = clamp((fin - .8 - i * 3.2) / .4); inner += op(ki, txt(-150, -190 + i * 140, l[0], { size: 28, anchor: 'start', fill: '#222', weight: 800 }) + txt(-150, -150 + i * 140, l[1], { size: 28, anchor: 'start', fill: '#444', weight: 600 })); });
  const kw = clamp((fin - 11) / .5);
  inner += op(kw, rect(-166, 230, 332, 100, '#ffe3e3', 16) + txt(0, 268, '⚠ Attention.', { size: 28, fill: '#c62828', weight: 900 }) + txt(0, 306, 'Ça peut tout changer.', { size: 26, fill: '#c62828', weight: 700 }));
  return rect(0, 0, W, H, `rgba(20,18,40,${.4 * a})`) + op(a, phoneFrame(inner, 960, 560));
}
function rankPhone(t, k, fin, f) {
  const a = clamp(fin / .5);
  let inner = rect(-182, -350, 364, 90, '#8a5cd0', 34) + rect(-182, -290, 364, 30, '#8a5cd0') + txt(0, -292, 'Classement', { size: 36, fill: '#fff' });
  const rows = f.rows || [];
  const reveal = f.reveal || 3;
  rows.forEach((r, i) => {
    const ki = i === 0 ? clamp((fin - reveal) / .4) : clamp((fin - .6 - (rows.length - i) * .5) / .4);
    const yy = -200 + i * 110;
    inner += op(ki, tr(0, yy, rect(-166, -44, 332, 88, i === 0 ? '#fff3c4' : '#fff', 18, `stroke="${i === 0 ? '#f4c430' : '#e3dcf3'}" stroke-width="4"`) + txt(-140, 12, (i + 1) + '.', { size: 34, anchor: 'start', fill: '#8a5cd0', weight: 900 }) + txt(-96, 12, r[0], { size: 34, anchor: 'start', fill: '#222', weight: 900 }) + txt(150, 12, r[1], { size: 30, anchor: 'end', fill: '#e5484d', weight: 900 })));
  });
  return rect(0, 0, W, H, `rgba(20,18,40,${.4 * a})`) + op(a, phoneFrame(inner, 960, 560));
}
function lastQuestion(t, k, fin) {
  const a = clamp(fin / .5);
  let inner = rect(-182, -350, 364, 700, '#1e2340', 34) + tr(0, -160, appIcon(0, 0, 1.2 * (1 - clamp((fin - 7) / 1))));
  inner += op(clamp((fin - .8) / .5), txt(0, 20, 'Et toi…', { size: 44, fill: '#fff' }) + txt(0, 80, 'à qui tu penses ?', { size: 40, fill: '#f4c430' }));
  return rect(0, 0, W, H, `rgba(20,18,40,${.45 * a})`) + op(a, phoneFrame(inner, 960, 560));
}
function chatMamie(t, k, fin) {
  const a = clamp(fin / .5);
  let inner = rect(-182, -350, 364, 90, '#2f9e62', 34) + rect(-182, -290, 364, 30, '#2f9e62') + txt(0, -292, 'Mamie ❤', { size: 36, fill: '#fff' });
  inner += op(clamp((fin - .5) / .3), rect(-20, -200, 186, 70, '#3e7bd6', 20) + txt(73, -155, 'Je pense à toi.', { size: 24, fill: '#fff' }));
  const k2 = clamp((fin - 2.6) / .3);
  inner += op(k2, rect(-166, -100, 300, 140, '#fff', 20, 'stroke="#ddd" stroke-width="2"') + `<text x="-16" y="-20" font-size="40" text-anchor="middle" font-family="'Noto Color Emoji',sans-serif">❤❤❤❤❤</text><text x="-16" y="28" font-size="40" text-anchor="middle" font-family="'Noto Color Emoji',sans-serif">❤❤❤❤❤❤</text>`);
  return rect(0, 0, W, H, `rgba(20,18,40,${.4 * a})`) + op(a, phoneFrame(inner, 960, 560));
}
function vibe(t, k, fin, f, hp) { // vibration lines around phone in hand
  const on = Math.sin(fin * 20) > 0 ? 1 : .4;
  return op(on, tr(hp.x + (f.dx || 80), hp.y + (f.dy || 170), path('M-40,-30 q-10,30 0,60 M40,-30 q10,30 0,60 M-56,-40 q-14,40 0,80 M56,-40 q14,40 0,80', 'none', 'stroke="#8a5cd0" stroke-width="5" stroke-linecap="round"')));
}
SETS.cantine = function (t, o = {}) {
  let s = wallFloor('#f6e9d2', '#cfc6b8', { tiles: true });
  s += rect(0, 180, W, 18, '#e0a050') + windowSvg(140, 240, 300, 240, {}) + windowSvg(1480, 240, 300, 240, {});
  s += rect(560, 300, 800, 300, '#d9dde0', 10) + rect(580, 320, 760, 60, '#2f9e62', 6) + txt(960, 364, 'CANTINE', { size: 44, fill: '#fff' });
  for (let i = 0; i < 5; i++) s += rect(600 + i * 150, 420, 120, 60, '#c0c6cc', 6) + ell(660 + i * 150, 430, 40, 14, ['#f4c430', '#e5484d', '#2f9e62', '#f07a2a', '#8a5cd0'][i]);
  return s;
};
SETS.cantineTables = function (t, o = {}) { let s = ''; for (const x of (o.xs || [480, 1440])) s += rect(x - 300, 780, 600, 26, '#d8a35c', 8) + rect(x - 280, 806, 20, 120, '#888') + rect(x + 260, 806, 20, 120, '#888') + prop('tray', x - 120, 776) + prop('tray', x + 120, 776); return s; };
SETS.mamie = function (t, o = {}) {
  let s = wallFloor('#f3dcc8', '#a8805c', { planks: true });
  for (let i = 0; i < 20; i++) s += circ(60 + i * 100, 200, 12, 'rgba(200,120,100,.25)') + circ(110 + i * 100, 320, 12, 'rgba(200,120,100,.25)');
  s += windowSvg(1260, 230, 340, 280, { curtain: '#e8a0b0' }) + frameArt(400, 280, 160, 200, '#f4e4c0', '#c08040') + frameArt(640, 320, 120, 120, '#dfe9f4', '#5a80b0');
  s += rect(260, 620, 520, 200, '#7a9a6a', 30) + rect(220, 660, 80, 170, '#6a8a5a', 24) + rect(740, 660, 80, 170, '#6a8a5a', 24);
  s += plant(1700, 840, .9) + plant(1100, 840, .7);
  s += rect(900, 700, 140, 140, '#8a6440', 10) + circ(970, 690, 26, '#f4f4f4') + clockSvg(1000, 200, 46, t);
  return s;
};
function split(t, k, fin, f) { // vertical divider for phone call
  return rect(955, 0, 10, H, '#ffffff') + op(.9, rect(0, 0, W, H, 'none', 0, 'stroke="#fff" stroke-width="10"'));
}
SETS.callSplit = function (t, o = {}) {
  return `<svg x="0" y="0" width="960" height="1080" viewBox="200 0 960 1080">${SETS.bedroom(t, { night: true })}</svg><svg x="960" y="0" width="960" height="1080" viewBox="700 0 960 1080">${SETS.mamie(t, {})}</svg>` + rect(952, 0, 16, H, '#fff');
};

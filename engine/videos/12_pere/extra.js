// custom drawings for video 12
function fridgeNote(t, k, fin) {
  const a = clamp(fin / .5);
  let s = rect(0, 0, W, H, `rgba(20,20,30,${.45 * a})`);
  let n = rect(560, 150, 800, 800, '#fff7b8', 10) + rect(900, 130, 120, 40, 'rgba(229,72,77,.8)', 6);
  n += txt(960, 260, 'LES RÈGLES', { size: 62, fill: '#e5484d', family: "'Comic Sans MS','DejaVu Sans',sans-serif" });
  const L = [['1.', '24 heures, jusqu\'à minuit'], ['2.', 'Personne ne doit savoir'], ['3.', 'Chacun vit la journée'], ['', 'de l\'autre. Pas de triche !']];
  L.forEach((l, i) => { const ki = clamp((fin - 1 - i * 2.2) / .5); n += op(ki, txt(640, 400 + i * 120, l[0] + ' ' + l[1], { size: 50, fill: '#333', anchor: 'start', weight: 700, family: "'Comic Sans MS','DejaVu Sans',sans-serif" })); });
  return s + op(a, tr(0, (1 - easeOut(a)) * 80, n));
}
function badgeCard(t, k, fin) {
  const a = clamp(fin / .4);
  let c = rect(-300, -190, 600, 380, '#fff', 24, 'stroke="#3e7bd6" stroke-width="8"') + rect(-300, -190, 600, 90, '#3e7bd6', 24) + rect(-300, -130, 600, 30, '#3e7bd6');
  c += txt(0, -128, 'ENTREPÔT LOGIS NORD', { size: 40, fill: '#fff' });
  c += rect(-250, -60, 160, 190, '#dfe6ea', 10) + circ(-170, 0, 44, C.skinC) + path('M-214,-10 Q-214,-60 -170,-62 Q-126,-60 -126,-10 Q-150,-36 -170,-36 Q-190,-36 -214,-10Z', C.hairK) + path('M-214,10 Q-210,56 -170,58 Q-130,56 -126,10 Q-150,30 -170,30 Q-190,30 -214,10Z', C.hairK) + rect(-230, 60, 120, 60, '#6a7f9a', 20);
  c += txt(-50, -10, 'Préparateur', { size: 36, anchor: 'start', fill: '#333' }) + txt(-50, 50, 'Prise de poste :', { size: 32, anchor: 'start', fill: '#666', weight: 600 }) + txt(-50, 110, '6 h 45', { size: 58, anchor: 'start', fill: '#e5484d', weight: 900 });
  return rect(0, 0, W, H, `rgba(20,20,30,${.4 * a})`) + op(a, tr(960, 540, c, Math.max(.01, easeBack(a))));
}
function carnet(t, k, fin, f) {
  const a = clamp(fin / .5);
  let s = rect(0, 0, W, H, `rgba(20,20,30,${.55 * a})`);
  let p = rect(460, 110, 1000, 880, '#fbfaf4', 14) + rect(460, 110, 40, 880, '#2a2a2a', 10);
  for (let i = 0; i < 12; i++) p += line(540, 230 + i * 64, 1420, 230 + i * 64, 'rgba(60,110,200,.25)', 3);
  const hand = "'Comic Sans MS','DejaVu Sans',sans-serif";
  const rows = [['Loyer', '640 €'], ['Électricité', '78 €'], ['Courses', '310 €'], ['Bus (mois)', '75 €']];
  rows.forEach((r, i) => { const ki = clamp((fin - .6 - i * .5) / .4); p += op(ki, txt(560, 216 + i * 64, r[0], { size: 42, anchor: 'start', fill: '#333', weight: 600, family: hand }) + txt(1380, 216 + i * 64, r[1], { size: 42, anchor: 'end', fill: '#333', weight: 600, family: hand })); });
  const k2 = clamp((fin - (f.red || 4)) / .6);
  p += op(k2, ell(930, 600, 420, 70, 'none', 'stroke="#e5484d" stroke-width="7"') + txt(930, 590, 'Anniversaire du petit : 45 €', { size: 44, fill: '#c62828', weight: 800, family: hand }) + txt(930, 640, 'NE PAS TOUCHER', { size: 38, fill: '#c62828', weight: 900, family: hand }));
  const k3 = clamp((fin - (f.red2 || 9)) / .6);
  p += op(k3, txt(930, 780, 'Pas de resto avec les collègues ce mois-ci.', { size: 38, fill: '#333', weight: 600, family: hand }));
  return s + op(a, tr(0, (1 - easeOut(a)) * 100, p));
}
function alarm(t, k, fin) {
  const a = clamp(fin / .3), sh = Math.sin(t * 60) * 6 * (fin < 3 ? 1 : 0);
  return op(a, tr(1500 + sh, 240, rect(-170, -80, 340, 160, '#1d1f24', 30) + txt(0, 30, '05:45', { size: 96, fill: '#ff5a5a', weight: 900, family: "'DejaVu Sans Mono', monospace" })));
}
function scanner(t, k, fin, f, hp) { return ''; }
function clock2359(t, k, fin) {
  const a = clamp(fin / .4);
  const mm = fin > (window.__midnight || 99) ? '00:00' : '23:59';
  return op(a, tr(960, 170, rect(-200, -80, 400, 150, '#1d1f24', 30) + txt(0, 34, mm, { size: 100, fill: mm === '00:00' ? '#7fd0ff' : '#ff5a5a', weight: 900, family: "'DejaVu Sans Mono', monospace" })));
}
function quota(t, k, fin) {
  const v = Math.min(300, Math.floor(fin * 9));
  return op(clamp(fin / .4), tr(1560, 150, rect(-230, -70, 460, 140, 'rgba(255,255,255,.95)', 24, 'stroke="#f07a2a" stroke-width="6"') + txt(0, -10, 'COLIS', { size: 30, fill: '#f07a2a' }) + txt(0, 50, `${v} / 300`, { size: 60, fill: '#222', weight: 900 })));
}
function sneakers(t, k, fin) {
  const a = clamp(fin / .4);
  let s = path('M-140,20 Q-150,-40 -90,-50 L-20,-60 Q20,-40 60,-30 L140,-10 Q160,10 150,30 Z', '#ffffff', 'stroke="#222" stroke-width="5"') + rect(-150, 20, 305, 24, '#e5484d', 10) + path('M-60,-50 L-40,-10 M-30,-55 L-10,-15', 'none', 'stroke="#3e7bd6" stroke-width="8"');
  return op(a, tr(960, 420, s + txt(0, 140, '120 €', { size: 90, fill: '#e5484d', stroke: '#fff', sw: 12 }), Math.max(.01, easeBack(a)) * 1.4));
}

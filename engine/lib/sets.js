// Backgrounds. Each returns full-frame SVG. Floor line FLOOR = 860 by default (feet go ~ 900-960).
const FLOOR = 840;
function wallFloor(wall, floor, o = {}) {
  let s = rect(0, 0, W, H, wall) + rect(0, FLOOR, W, H - FLOOR, floor);
  if (o.planks) for (let i = 0; i < 12; i++) s += line(i * 190 - 200, H, i * 190 + 40, FLOOR, 'rgba(0,0,0,.06)', 3);
  if (o.tiles) { for (let i = 0; i < 14; i++) s += line(i * 150 - 100, H, i * 150 + 10, FLOOR, 'rgba(0,0,0,.07)', 3); for (let j = 0; j < 4; j++) s += line(0, FLOOR + 30 + j * j * 22 + j * 30, W, FLOOR + 30 + j * j * 22 + j * 30, 'rgba(0,0,0,.06)', 3); }
  s += rect(0, FLOOR - 14, W, 14, o.skirting || 'rgba(0,0,0,.08)');
  return s;
}
function windowSvg(x, y, w, h, o = {}) {
  const sky = o.night ? '#22305a' : (o.sky || '#9fd0ef');
  let s = rect(x - 12, y - 12, w + 24, h + 24, o.frame || '#ffffff', 6) + rect(x, y, w, h, sky, 2);
  if (o.night) { s += circ(x + w * .75, y + h * .3, 22, '#f3efd0'); for (let i = 0; i < 6; i++) s += circ(x + hash('s' + i) * w, y + hash('k' + i) * h * .7, 2.4, '#fff'); }
  else { s += ell(x + w * .3, y + h * .35, 50, 18, 'rgba(255,255,255,.8)') + ell(x + w * .7, y + h * .6, 40, 14, 'rgba(255,255,255,.6)'); }
  s += rect(x + w / 2 - 5, y, 10, h, o.frame || '#ffffff') + rect(x, y + h / 2 - 5, w, 10, o.frame || '#ffffff');
  if (o.curtain) s += path(`M${x - 30},${y - 30} L${x + 40},${y - 30} Q${x + 10},${y + h / 2} ${x + 30},${y + h + 30} L${x - 30},${y + h + 30}Z`, o.curtain) + path(`M${x + w + 30},${y - 30} L${x + w - 40},${y - 30} Q${x + w - 10},${y + h / 2} ${x + w - 30},${y + h + 30} L${x + w + 30},${y + h + 30}Z`, o.curtain);
  return s;
}
function frameArt(x, y, w, h, c1, c2) { return rect(x - 8, y - 8, w + 16, h + 16, '#7a5a3a', 4) + rect(x, y, w, h, c1) + circ(x + w * .3, y + h * .35, Math.min(w, h) * .15, c2) + poly([[x, y + h], [x + w * .45, y + h * .45], [x + w, y + h]], c2); }
function doorSvg(x, y, w = 170, h = 380, c = '#a8774a', open = 0) {
  let s = rect(x - 10, y - 10, w + 20, h + 10, '#e8dcc8') + rect(x, y, w, h, '#3a2c22');
  const ow = w * (1 - open * .8);
  s += rect(x, y, ow, h, c) + rect(x + 16, y + 20, ow - 32, h * .38, 'rgba(0,0,0,.08)', 4) + rect(x + 16, y + h * .5, ow - 32, h * .42, 'rgba(0,0,0,.08)', 4);
  s += circ(x + ow - 22, y + h * .52, 8, '#e8c66a');
  return s;
}
function clockSvg(x, y, r, t = 0, o = {}) {
  const a1 = (o.h != null ? o.h : 10) * 30 + t * .02, a2 = (o.m != null ? o.m : 10) * 6 + t * 6;
  return circ(x, y, r + 6, o.rim || '#8b3a4a') + circ(x, y, r, '#fff') + line(x, y, x + Math.sin(a1 * Math.PI / 180) * r * .5, y - Math.cos(a1 * Math.PI / 180) * r * .5, '#333', 6) + line(x, y, x + Math.sin(a2 * Math.PI / 180) * r * .8, y - Math.cos(a2 * Math.PI / 180) * r * .8, '#333', 4) + circ(x, y, 5, '#333');
}
function plant(x, y, s = 1) { return tr(x, y, rect(-40, -80, 80, 80, '#c8643c', 10) + path('M0,-80 Q-70,-160 -40,-230 Q-10,-170 0,-80Z', '#3f9e5a') + path('M0,-80 Q60,-180 30,-250 Q0,-180 0,-80Z', '#2f8a4c') + path('M0,-80 Q90,-120 90,-170 Q40,-150 0,-80Z', '#4fb06a'), s); }
function shelf(x, y, w = 260) {
  let s = rect(x, y, w, 14, '#8a6440');
  const cols = ['#e5484d', '#3e7bd6', '#f4c430', '#2f9e62', '#8a5cd0'];
  let cx = x + 10; for (let i = 0; i < 7; i++) { const bw = 18 + hash('b' + i + x) * 16, bh = 50 + hash('h' + i + x) * 34; s += rect(cx, y - bh, bw, bh, cols[i % 5], 2); cx += bw + 4; }
  return s;
}
function sky(top, bot, id = 'sk') { return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs>` + rect(0, 0, W, H, `url(#${id})`); }
function cloud(x, y, s = 1, o = .9) { return tr(x, y, ell(0, 0, 90, 34, `rgba(255,255,255,${o})`) + ell(-50, 10, 60, 26, `rgba(255,255,255,${o})`) + ell(55, 12, 66, 26, `rgba(255,255,255,${o})`), s); }
function tree(x, y, s = 1, c = '#3f9e5a') { return tr(x, y, rect(-18, -200, 36, 200, '#7a5236', 6) + circ(0, -260, 110, c) + circ(-70, -210, 70, c) + circ(70, -210, 74, c) + circ(20, -330, 70, c), s); }
function building(x, y, w, h, c, win = '#a9d2ef', o = {}) {
  let s = rect(x, y - h, w, h, c);
  const cols = Math.max(1, Math.floor(w / 70)), rows = Math.max(1, Math.floor(h / 90));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s += rect(x + 18 + i * (w - 36) / cols, y - h + 22 + j * (h - 40) / rows, (w - 36) / cols - 18, (h - 40) / rows - 26, o.night && hash(i + '_' + j + x) > .5 ? '#f6d77a' : win, 3);
  return s;
}

const SETS = {
  bedroom(t, o = {}) {
    let s = wallFloor(o.wall || '#cfe0ea', '#b59a7c', { planks: true });
    s += windowSvg(1240, 190, 300, 260, { night: o.night, curtain: '#f2a7a0' });
    s += rect(150, 560, 520, 190, '#f1f1f1', 20) + rect(150, 520, 120, 240, '#7a5a3a', 14) + rect(270, 600, 400, 100, o.blanket || '#5b8fd6', 18) + ell(330, 590, 70, 32, '#fff');
    s += rect(130, 740, 560, 20, '#7a5a3a') + rect(140, 760, 24, 80, '#6a4a2a') + rect(656, 760, 24, 80, '#6a4a2a');
    s += shelf(820, 300) + frameArt(880, 380, 140, 100, '#ffe3a0', '#e07a5a');
    s += rect(1640, 640, 160, 200, '#d8b48a', 8) + rect(1650, 650, 140, 60, '#c79f72', 6) + rect(1650, 720, 140, 60, '#c79f72', 6);
    s += rect(1700, 600, 40, 40, '#f4c430', 8);
    if (o.night) s += rect(0, 0, W, H, 'rgba(20,30,70,.35)');
    return s;
  },
  kitchen(t, o = {}) {
    let s = wallFloor(o.wall || '#f3e3c4', '#d9cbb6', { tiles: true });
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) s += rect(1060 + i * 90, 420 + j * 60, 88, 58, 'rgba(255,255,255,.5)', 2);
    s += rect(1040, 600, 860, 240, '#7fa8c4') + rect(1040, 590, 860, 20, '#e9e9e9') + rect(1080, 640, 180, 170, '#6d97b4', 8) + rect(1300, 640, 180, 170, '#6d97b4', 8) + rect(1520, 640, 340, 170, '#6d97b4', 8);
    s += rect(1060, 180, 380, 200, '#7fa8c4', 8) + rect(1480, 180, 380, 200, '#7fa8c4', 8);
    s += windowSvg(300, 200, 360, 280, { night: o.night, curtain: '#f6c56b' });
    s += clockSvg(820, 240, 50, t);
    // table
    s += rect(360, 690, 560, 26, '#a0703f', 8) + rect(390, 716, 22, 130, '#8a5c30') + rect(870, 716, 22, 130, '#8a5c30');
    if (o.night) s += rect(0, 0, W, H, 'rgba(20,30,70,.3)');
    return s;
  },
  living(t, o = {}) {
    let s = wallFloor(o.wall || '#e7d6ef', '#b89c80', { planks: true });
    s += windowSvg(1300, 180, 380, 300, { night: o.night, curtain: '#9fc79a' });
    s += frameArt(420, 260, 220, 150, '#bfe3f0', '#4a8fc0') + frameArt(700, 300, 120, 120, '#ffd6c0', '#d45a5a');
    // sofa
    s += rect(240, 600, 760, 200, '#d0644a', 30) + rect(200, 640, 90, 190, '#b8523a', 26) + rect(950, 640, 90, 190, '#b8523a', 26) + rect(290, 690, 660, 80, '#e07a5e', 20);
    s += rect(280, 820, 22, 30, '#5a3a22') + rect(940, 820, 22, 30, '#5a3a22');
    s += plant(1780, 840, 1.1);
    s += rect(1120, 760, 260, 20, '#8a6440', 6) + rect(1140, 780, 16, 60, '#6a4a2a') + rect(1344, 780, 16, 60, '#6a4a2a');
    if (o.night) s += rect(0, 0, W, H, 'rgba(20,30,70,.32)');
    return s;
  },
  classroom(t, o = {}) {
    let s = wallFloor('#f0e6c8', '#c9b38f', { planks: true });
    s += rect(420, 160, 1080, 420, '#8a6440', 10) + rect(440, 180, 1040, 380, '#2f5a46', 6);
    if (o.board) s += txt(960, 330, o.board, { size: 64, fill: '#f3f3e8', family: "'Comic Sans MS', 'DejaVu Sans', sans-serif", weight: 600 });
    if (o.board2) s += txt(960, 430, o.board2, { size: 54, fill: '#f3f3e8', family: "'Comic Sans MS', 'DejaVu Sans', sans-serif", weight: 500 });
    s += rect(440, 560, 1040, 14, '#c9b38f');
    s += windowSvg(110, 200, 200, 300, {}) + windowSvg(1620, 200, 200, 300, {});
    s += clockSvg(960, 110, 36, t);
    return s;
  },
  desks(t, o = {}) { // foreground desks row (draw after people)
    let s = '';
    for (const x of (o.xs || [260, 760, 1260, 1760])) s += rect(x - 150, 780, 300, 24, '#d8a35c', 6) + rect(x - 136, 804, 18, 120, '#7a7a7a') + rect(x + 118, 804, 18, 120, '#7a7a7a');
    return s;
  },
  schoolFront(t, o = {}) {
    let s = sky('#8fc8ee', '#cfeaf8', 'skS') + circ(1720, 140, 70, '#fbe27a');
    s += cloud(400 + Math.sin(t * .05) * 30, 140) + cloud(1200, 90, .8);
    s += rect(100, 220, 1720, 600, '#f1d7b0') + rect(80, 200, 1760, 40, '#b0566a');
    s += txt(960, 300, o.sign || 'COLLÈGE JEAN MOULIN', { size: 64, fill: '#8a2f44' });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) if (!(j === 1 && (i === 2 || i === 3))) s += rect(180 + i * 270, 380 + j * 200, 160, 130, '#a9d2ef', 4);
    s += rect(800, 600, 320, 240, '#7a4a32') + clockSvg(960, 470, 50, t);
    s += rect(0, 820, W, 260, '#c8c0b4');
    for (let i = 0; i < 26; i++) s += rect(i * 76, 690, 10, 150, '#3a4660');
    s += rect(0, 690, W, 12, '#3a4660') + rect(0, 760, W, 10, '#3a4660');
    return s;
  },
  schoolyard(t, o = {}) {
    let s = sky('#8fc8ee', '#d5eef9', 'skY') + cloud(500, 160) + cloud(1400, 110, .7);
    s += rect(0, 380, W, 460, '#f1d7b0') + rect(0, 370, W, 24, '#b0566a');
    for (let i = 0; i < 8; i++) s += rect(80 + i * 240, 450, 150, 140, '#a9d2ef', 4);
    s += rect(0, 820, W, 260, '#b7b0a6') + rect(0, 820, W, 6, 'rgba(0,0,0,.1)');
    s += tree(1720, 840, .9) + rect(140, 760, 300, 20, '#8a6440', 4) + rect(160, 780, 14, 50, '#555') + rect(406, 780, 14, 50, '#555');
    s += path('M700,960 L1300,960', 'none', 'stroke="#fff" stroke-width="8" stroke-dasharray="40 30"');
    return s;
  },
  hallway(t, o = {}) {
    let s = wallFloor('#dfe6ea', '#b7b9bd', { tiles: true });
    for (let i = 0; i < 9; i++) { const x = 40 + i * 210; s += rect(x, 360, 190, 480, i % 2 ? '#5b8fd6' : '#4a7cc4', 4) + rect(x + 16, 400, 158, 12, 'rgba(0,0,0,.18)') + rect(x + 16, 430, 158, 12, 'rgba(0,0,0,.18)') + rect(x + 150, 600, 14, 40, '#d0d0d0', 4); }
    s += rect(0, 200, W, 16, '#c0c8cc');
    return s;
  },
  street(t, o = {}) {
    let s = o.night ? sky('#1c2448', '#3a3f6a', 'skN') : sky('#8fc8ee', '#dff1fa', 'skT');
    if (!o.night) s += cloud(300, 150) + cloud(1300, 100, .8);
    s += building(-20, 760, 420, 520, '#e7a46a', '#a9d2ef', o) + building(420, 760, 360, 640, '#9aa9c9', '#d6e6f4', o) + building(800, 760, 460, 480, '#e7c46a', '#a9d2ef', o) + building(1280, 760, 340, 600, '#c98a8a', '#e8eef4', o) + building(1640, 760, 320, 500, '#8fb49a', '#d6e6f4', o);
    s += rect(0, 760, W, 80, '#cfc8bc') + rect(0, 840, W, 240, '#5a5d66');
    for (let i = 0; i < 10; i++) s += rect(i * 220 + 40, 950, 120, 12, '#f2f2f2');
    if (o.night) s += rect(0, 0, W, H, 'rgba(10,15,50,.25)');
    return s;
  },
  park(t, o = {}) {
    let s = sky(o.sunset ? '#f2a46a' : '#8fc8ee', o.sunset ? '#fbe0b0' : '#e3f4ea', 'skP') + circ(1600, 180, 70, o.sunset ? '#ffd27a' : '#fff3b0');
    s += cloud(400 + t * 2 % 200, 150) + cloud(1100, 120, .7);
    s += path('M0,640 Q480,540 960,620 Q1440,700 1920,600 L1920,1080 L0,1080Z', '#9fd08a') + path('M0,760 Q600,700 1200,760 Q1600,800 1920,750 L1920,1080 L0,1080Z', '#7fbf6a');
    s += tree(220, 800, 1) + tree(1700, 780, 1.1, '#4aa862') + tree(1460, 700, .6, '#5bb36f');
    s += path('M700,1080 Q900,900 1000,780 L1100,780 Q1060,900 1180,1080Z', '#e8d6a8');
    s += rect(1200, 780, 260, 18, '#8a6440', 4) + rect(1200, 740, 260, 14, '#8a6440', 4) + rect(1215, 798, 12, 50, '#444') + rect(1433, 798, 12, 50, '#444');
    return s;
  },
  office(t, o = {}) {
    let s = wallFloor('#e9edf0', '#9aa3ad', { tiles: true });
    s += windowSvg(160, 160, 520, 360, { night: o.night }) + windowSvg(1240, 160, 520, 360, { night: o.night });
    s += plant(900, 840, 1);
    s += rect(1000, 640, 700, 28, '#ece7df', 6) + rect(1020, 668, 20, 170, '#777') + rect(1660, 668, 20, 170, '#777');
    s += rect(1240, 500, 220, 140, '#2a2f38', 8) + rect(1252, 512, 196, 112, '#7fb8e6') + rect(1340, 640, 20, 10, '#555');
    return s;
  },
  warehouse(t, o = {}) {
    let s = wallFloor('#c9c4b8', '#8d8a84');
    for (let i = 0; i < 4; i++) { const x = 80 + i * 470; s += rect(x, 260, 22, 580, '#e5484d') + rect(x + 340, 260, 22, 580, '#e5484d'); for (let j = 0; j < 3; j++) { s += rect(x, 420 + j * 150, 362, 14, '#f07a2a'); for (let k = 0; k < 3; k++) s += rect(x + 30 + k * 105, 330 + j * 150, 90, 90, '#c99a5a', 4) + line(x + 75 + k * 105, 330 + j * 150, x + 75 + k * 105, 420 + j * 150, 'rgba(0,0,0,.15)', 4); } }
    s += rect(0, 0, W, 60, '#9a958a');
    for (let i = 0; i < 5; i++) s += rect(160 + i * 380, 60, 140, 20, '#fff8d0');
    return s;
  },
  bus(t, o = {}) {
    let s = rect(0, 0, W, H, '#dfe3e6');
    const sh = (t * 260) % 600;
    for (let i = 0; i < 4; i++) { const x = 120 + i * 440; s += rect(x, 180, 380, 300, '#8fc8ee', 14) + g(tree(x + 200 - sh + 300, 560, .55, '#5bb36f') + tree(x + 500 - sh, 560, .45, '#4aa862'), `clip-path="inset(0)"`); s += rect(x, 180, 380, 300, 'none', 14, 'stroke="#b9bfc4" stroke-width="18"'); }
    s += rect(0, 480, W, 30, '#b9bfc4') + rect(0, 760, W, 320, '#6f7680');
    for (let i = 0; i < 5; i++) s += rect(60 + i * 400, 560, 300, 200, '#3e6fb0', 24) + rect(60 + i * 400, 520, 300, 70, '#335f99', 20);
    s += line(0, 120, W, 120, '#c0c0c0', 10);
    return s;
  },
  bathroom(t, o = {}) {
    let s = wallFloor('#d9eef0', '#e9e9e9', { tiles: true });
    for (let i = 0; i < 14; i++) for (let j = 0; j < 6; j++) s += rect(i * 140, 120 + j * 120, 138, 118, 'rgba(255,255,255,.35)');
    s += rect(700, 160, 520, 420, '#b0b8bc', 16) + rect(716, 176, 488, 388, o.mirror || '#cfe6ee', 10) + path('M760,220 L840,220 L760,320Z', 'rgba(255,255,255,.6)');
    s += rect(660, 640, 600, 40, '#f4f4f4', 10) + rect(700, 680, 520, 160, '#e2e2e2', 10) + rect(940, 600, 40, 40, '#b0b0b0', 6);
    return s;
  },
  stage(t, o = {}) {
    let s = rect(0, 0, W, H, '#2a2440') + rect(0, 0, W, 130, '#7a1a2a');
    for (let i = 0; i < 20; i++) s += path(`M${i * 100},130 q50,40 100,0`, '#5e1220');
    s += path('M0,0 L260,0 Q200,500 280,1080 L0,1080Z', '#9a1f33') + path('M1920,0 L1660,0 Q1720,500 1640,1080 L1920,1080Z', '#9a1f33');
    s += rect(0, 820, W, 260, '#5a3a2a') + rect(0, 820, W, 14, '#7a5a3a');
    if (o.spot !== false) s += path(`M${(o.spotX || 960) - 60},0 L${(o.spotX || 960) + 60},0 L${(o.spotX || 960) + 320},940 L${(o.spotX || 960) - 320},940Z`, 'rgba(255,250,210,.13)') + ell(o.spotX || 960, 920, 320, 50, 'rgba(255,250,210,.18)');
    if (o.banner) s += txt(960, 240, o.banner, { size: 64, fill: '#f4c430' });
    return s;
  },
  airport(t, o = {}) {
    let s = wallFloor('#e8ecef', '#c9ced3', { tiles: true });
    s += rect(0, 120, W, 520, '#a9d6f0') + rect(0, 120, W, 20, '#9aa3ad');
    for (let i = 0; i < 7; i++) s += rect(i * 300, 120, 16, 520, '#9aa3ad');
    const px = ((t * 40) % 2600) - 400;
    s += tr(px, 300, path('M0,0 L260,0 Q300,0 310,20 L0,30Z', '#fff') + poly([[120, 0], [180, -70], [210, -70], [190, 0]], '#e5484d') + poly([[110, 24], [190, 90], [220, 90], [200, 24]], '#d0d6dc'), .9);
    s += rect(0, 620, W, 20, '#9aa3ad');
    s += rect(1300, 220, 460, 130, '#22262e', 8) + txt(1530, 280, o.board || 'DÉPARTS', { size: 40, fill: '#f4c430' }) + txt(1530, 330, o.board2 || 'MONTRÉAL  14:20', { size: 32, fill: '#ffffff', weight: 600 });
    return s;
  },
  car(t, o = {}) { // interior
    let s = sky(o.night ? '#1c2448' : '#8fc8ee', o.night ? '#3a3f6a' : '#e3f4ea', 'skC');
    const sh = (t * 400) % 800;
    for (let i = 0; i < 5; i++) s += tree(i * 500 - sh + 300, 700, .7, '#5bb36f');
    s += rect(0, 640, W, 440, '#3a3d44') + path('M0,0 L1920,0 L1920,140 Q960,90 0,140Z', '#2a2d33') + rect(860, 0, 200, 160, '#2a2d33');
    s += path('M0,520 Q300,460 700,500 L700,1080 L0,1080Z', '#2b2e35') + path('M1220,500 Q1620,460 1920,520 L1920,1080 L1220,1080Z', '#2b2e35');
    return s;
  },
  hospital(t, o = {}) {
    let s = wallFloor('#e3f1ef', '#cfd8d6', { tiles: true });
    s += windowSvg(1300, 200, 360, 280, {});
    s += rect(300, 600, 700, 120, '#fff', 14) + rect(280, 560, 60, 280, '#b9c3c6', 8) + rect(960, 600, 40, 240, '#b9c3c6', 8) + rect(340, 640, 600, 70, '#8fc0e0', 12);
    s += rect(1100, 380, 30, 460, '#b9c3c6') + rect(1060, 380, 110, 70, '#2a2f38', 8) + path('M1070,420 l20,0 l10,-20 l15,40 l10,-20 l35,0', 'none', 'stroke="#4ee08a" stroke-width="4"');
    return s;
  },
  supermarket(t, o = {}) {
    let s = wallFloor('#f4f4f0', '#d8d8d2', { tiles: true });
    const cols = ['#e5484d', '#f4c430', '#2f9e62', '#3e7bd6', '#f07a2a', '#8a5cd0'];
    for (let r = 0; r < 3; r++) { const x = 80 + r * 620; s += rect(x, 300, 520, 540, '#cfd3d6', 6); for (let j = 0; j < 4; j++) { s += rect(x, 400 + j * 110, 520, 12, '#9aa3ad'); for (let k = 0; k < 8; k++) s += rect(x + 12 + k * 63, 330 + j * 110, 50, 70, cols[(k + j + r) % 6], 4); } }
    s += rect(0, 120, W, 70, '#e5484d') + txt(960, 172, o.sign || 'SUPER MARCHÉ', { size: 48, fill: '#fff' });
    return s;
  },
  blank(t, o = {}) { return rect(0, 0, W, H, o.c || '#f3e7d3'); },
  dark(t, o = {}) { return rect(0, 0, W, H, o.c || '#14141c'); },
};

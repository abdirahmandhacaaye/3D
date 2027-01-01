// Flat-style person, front view. Feet at (0,0) in local space, height ~560 at scale 1.
// o: {skin, hair, hairC, shirt, shirt2(sleeve), pants, shoes, kid, old, beard, mustache, glasses, cap, capC, tie, vest, dress,
//     mood, talk, look(-1..1), lookY, pose (name or {l:[a,b], r:[a,b]}), walk (phase or false), blink (bool), hold (svg in right hand), holdL}
const POSES = {
  // [shoulderAngle, elbowAngle] in degrees; 0 = arm straight down; positive = arm swings outward (away from body)
  idle: { l: [8, 4], r: [8, 4] },
  hips: { l: [42, -78], r: [42, -78] },
  wave: { l: [8, 4], r: [150, 30] },
  waveBoth: { l: [150, 30], r: [150, 30] },
  point: { l: [8, 4], r: [80, 0] },
  pointL: { l: [80, 0], r: [8, 4] },
  phone: { l: [8, 4], r: [12, -158] },
  phoneBoth: { l: [14, -140], r: [14, -140] },
  hold: { l: [8, 4], r: [22, -75] },
  holdBoth: { l: [20, -70], r: [20, -70] },
  shrug: { l: [55, -110], r: [55, -110] },
  cheer: { l: [160, 10], r: [160, 10] },
  facepalm: { l: [8, 4], r: [140, -238] },
  think: { l: [24, -100], r: [120, -225] },
  cross: { l: [30, -125], r: [30, -125] },
  hug: { l: [70, -40], r: [70, -40] },
  reach: { l: [8, 4], r: [65, -10] },
  reachBoth: { l: [65, -10], r: [65, -10] },
  cover: { l: [140, -238], r: [140, -238] }, // hands on face (cry/shock)
  raise: { l: [8, 4], r: [170, 0] }, // raise hand in class
  write: { l: [20, -60], r: [26, -80] },
  sitHands: { l: [24, -70], r: [24, -70] },
};
function armPose(p, side) { const P = typeof p === 'string' ? (POSES[p] || POSES.idle) : (p || POSES.idle); return P[side] || POSES.idle[side]; }

function face(o, t, s) {
  const mood = o.mood || 'neutral';
  const lx = (o.look || 0) * 10, ly = (o.lookY || 0) * 6;
  const id = o.id || 'x';
  const ph = hash(id) * 5;
  const blink = o.blink !== false && ((t + ph) % 3.9) < 0.12;
  const eyeY = -6 + ly;
  let out = '';
  const ink = '#2a1f1c';
  // eyes
  if (mood === 'laugh' || mood === 'happy') {
    out += path(`M${-24 + lx},${eyeY + 2} q8,-9 16,0`, 'none', `stroke="${ink}" stroke-width="4" stroke-linecap="round"`);
    out += path(`M${8 + lx},${eyeY + 2} q8,-9 16,0`, 'none', `stroke="${ink}" stroke-width="4" stroke-linecap="round"`);
  } else if (mood === 'tired' || mood === 'sleep') {
    out += line(-24 + lx, eyeY + 2, -8 + lx, eyeY + 2, ink, 4) + line(8 + lx, eyeY + 2, 24 + lx, eyeY + 2, ink, 4);
  } else if (blink) {
    out += line(-22 + lx, eyeY, -10 + lx, eyeY, ink, 4) + line(10 + lx, eyeY, 22 + lx, eyeY, ink, 4);
  } else {
    const er = mood === 'shock' ? 7.5 : 5.5;
    if (mood === 'shock') out += circ(-16 + lx, eyeY, er + 4, '#fff') + circ(16 + lx, eyeY, er + 4, '#fff');
    out += ell(-16 + lx * 1.2, eyeY, er * .85, er, ink) + ell(16 + lx * 1.2, eyeY, er * .85, er, ink);
    out += circ(-14.5 + lx * 1.2, eyeY - 2, 1.6, '#fff') + circ(17.5 + lx * 1.2, eyeY - 2, 1.6, '#fff');
  }
  // brows
  const by = eyeY - 15;
  if (mood === 'angry') out += line(-27 + lx, by - 4, -8 + lx, by + 4, ink, 4.5) + line(8 + lx, by + 4, 27 + lx, by - 4, ink, 4.5);
  else if (mood === 'sad' || mood === 'cry' || mood === 'worry') out += line(-26 + lx, by + 3, -9 + lx, by - 3, ink, 4) + line(9 + lx, by - 3, 26 + lx, by + 3, ink, 4);
  else if (mood === 'shock') out += line(-26 + lx, by - 7, -8 + lx, by - 9, ink, 4) + line(8 + lx, by - 9, 26 + lx, by - 7, ink, 4);
  else if (mood === 'sly') out += line(-26 + lx, by, -8 + lx, by + 1, ink, 4) + line(8 + lx, by - 5, 26 + lx, by - 2, ink, 4);
  else out += line(-26 + lx, by - 1, -9 + lx, by - 2, ink, 3.6) + line(9 + lx, by - 2, 26 + lx, by - 1, ink, 3.6);
  // cheeks
  if (mood === 'happy' || mood === 'laugh' || mood === 'love' || mood === 'shy') out += circ(-27 + lx, 12, 7, 'rgba(240,110,110,.35)') + circ(27 + lx, 12, 7, 'rgba(240,110,110,.35)');
  // mouth
  const mx = lx * 0.8, my = 20 + ly * .5;
  const talking = o.talk && (Math.sin(t * 19 + ph) > -0.2);
  const ta = o.talk ? (0.5 + 0.5 * Math.abs(Math.sin(t * 13 + ph))) : 0;
  if (talking && mood !== 'shock') {
    out += ell(mx, my + 2, 9, 3 + 7 * ta, '#7a2e2e') + ell(mx, my + 5 + 4 * ta, 6, 2 * ta, '#e57b7b');
  } else if (mood === 'smile' || mood === 'love' || mood === 'shy') out += path(`M${mx - 13},${my} q13,12 26,0`, 'none', `stroke="${ink}" stroke-width="4" stroke-linecap="round"`);
  else if (mood === 'happy' || mood === 'laugh') out += path(`M${mx - 15},${my - 2} q15,22 30,0 z`, '#7a2e2e') + path(`M${mx - 10},${my + 6} q10,7 20,0`, '#e57b7b');
  else if (mood === 'sad' || mood === 'cry') out += path(`M${mx - 12},${my + 6} q12,-10 24,0`, 'none', `stroke="${ink}" stroke-width="4" stroke-linecap="round"`);
  else if (mood === 'shock') out += ell(mx, my + 3, 8, 11, '#7a2e2e');
  else if (mood === 'angry') out += path(`M${mx - 12},${my + 5} q12,-7 24,0`, 'none', `stroke="${ink}" stroke-width="4.5" stroke-linecap="round"`);
  else if (mood === 'worry') out += path(`M${mx - 11},${my + 3} q6,-4 11,0 q6,4 11,0`, 'none', `stroke="${ink}" stroke-width="3.6" stroke-linecap="round"`);
  else if (mood === 'sly') out += path(`M${mx - 12},${my + 2} q14,8 24,-4`, 'none', `stroke="${ink}" stroke-width="4" stroke-linecap="round"`);
  else if (mood === 'tired' || mood === 'sleep') out += ell(mx, my + 2, 6, 3, '#7a2e2e');
  else out += line(mx - 9, my + 2, mx + 9, my + 2, ink, 4);
  if (mood === 'cry') { const d = (t * 1.6 + ph) % 1; out += ell(-17 + lx, eyeY + 10 + d * 30, 4, 6, 'rgba(90,170,240,.9)') + ell(17 + lx, eyeY + 10 + ((d + .5) % 1) * 30, 4, 6, 'rgba(90,170,240,.9)'); }
  if (mood === 'love') out += heart(-16 + lx, eyeY, 9, '#e5484d') + heart(16 + lx, eyeY, 9, '#e5484d');
  if (mood === 'sweat' || o.sweat) { const d = (t * .8 + ph) % 1; out += op(1 - d, path(`M${40},${-30 + d * 30} q-6,10 0,14 q6,-4 0,-14z`, 'rgba(110,180,240,.95)')); }
  return out;
}
function heart(x, y, r, fill) { return path(`M${x},${y + r * .9} C${x - r * 1.6},${y - r * .2} ${x - r * .8},${y - r * 1.4} ${x},${y - r * .45} C${x + r * .8},${y - r * 1.4} ${x + r * 1.6},${y - r * .2} ${x},${y + r * .9}z`, fill); }

function hairSvg(o, front) {
  const c = o.hairC || C.hairK, st = o.hair || 'short';
  if (o.cap) {
    if (!front) return '';
    const cc = o.capC || '#2f5fae';
    return path('M-50,-28 Q-50,-78 0,-80 Q50,-78 50,-28 Z', cc) + path('M-8,-36 Q40,-44 78,-30 Q48,-22 -8,-26Z', cc) + rect(-50, -34, 100, 10, 'rgba(0,0,0,.15)');
  }
  if (st === 'bald') return front ? path('M-46,-20 Q-50,-6 -44,4 L-40,-14Z M46,-20 Q50,-6 44,4 L40,-14Z', c) : '';
  if (st === 'long') {
    if (!front) return path('M-54,-30 Q-60,60 -40,100 L40,100 Q60,60 54,-30 Q50,-80 0,-82 Q-50,-80 -54,-30Z', c);
    return path('M-50,-20 Q-46,-74 0,-76 Q46,-74 50,-20 Q30,-52 0,-50 Q-14,-49 -20,-40 Q-34,-44 -50,-20Z', c);
  }
  if (st === 'bun') {
    if (!front) return circ(0, -84, 26, c);
    return path('M-50,-16 Q-48,-74 0,-76 Q48,-74 50,-16 Q40,-48 0,-50 Q-40,-48 -50,-16Z', c);
  }
  if (st === 'ponytail') {
    if (!front) return path('M30,-50 Q86,-30 62,40 Q56,0 30,-20Z', c);
    return path('M-50,-16 Q-48,-74 0,-76 Q48,-74 50,-16 Q36,-50 0,-52 Q-36,-50 -50,-16Z', c);
  }
  if (st === 'spiky') {
    if (!front) return '';
    return path('M-48,-24 L-56,-58 L-36,-56 L-34,-86 L-14,-66 L-4,-98 L12,-68 L30,-90 L34,-60 L56,-66 L48,-24 Q30,-50 0,-48 Q-30,-50 -48,-24Z', c);
  }
  if (st === 'curly') {
    if (!front) return '';
    let s = ''; for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + i / 8); s += circ(Math.cos(a) * 44, -30 + Math.sin(a) * 44, 18, c); }
    return s;
  }
  if (st === 'afro') {
    if (!front) return circ(0, -36, 70, c);
    return '';
  }
  if (st === 'side') {
    if (!front) return '';
    return path('M-50,-18 Q-50,-76 4,-78 Q50,-74 50,-22 Q44,-46 20,-52 Q-10,-38 -50,-18Z', c);
  }
  // short
  if (!front) return '';
  return path('M-50,-18 Q-50,-78 0,-78 Q50,-78 50,-18 Q46,-46 24,-50 Q0,-44 -24,-50 Q-46,-46 -50,-18Z', c);
}

function arm(side, sx, sy, ang, elb, o, s, sleeveC, skin) {
  // side: -1 left (viewer's left), +1 right
  const L1 = 112, L2 = 104;
  const a1 = (ang) * Math.PI / 180, a2 = (ang + elb) * Math.PI / 180;
  const ex = sx + side * Math.sin(a1) * L1, ey = sy + Math.cos(a1) * L1;
  const hx = ex + side * Math.sin(a2) * L2, hy = ey + Math.cos(a2) * L2;
  const w = o.kid ? 26 : 30;
  let s1 = line(sx, sy, ex, ey, sleeveC, w) + line(ex, ey, hx, hy, o.shortSleeve ? skin : sleeveC, w - 3);
  if (o.shortSleeve) s1 = line(sx, sy, ex, ey, skin, w - 3) + line(sx, sy, sx + side * Math.sin(a1) * 46, sy + Math.cos(a1) * 46, sleeveC, w + 2) + line(ex, ey, hx, hy, skin, w - 3);
  s1 += circ(hx, hy, w * 0.62, skin);
  return { svg: s1, hx, hy };
}

function person(o, t = 0) {
  const s = (o.scale || 1) * (o.kid ? 0.72 : 1) * (o.tall || 1);
  const skin = o.skin || C.skinB, shirt = o.shirt || C.blue, sleeve = o.sleeve || shirt, pants = o.pants || C.pants;
  const id = o.id || 'x', ph = hash(id) * 6.28;
  const breathe = Math.sin(t * 2.1 + ph) * 2.2;
  let legs = '', body = '', armsBack = '', armsFront = '';
  const hipY = -250, shY = -460 + breathe * .5;
  // legs
  const wk = o.walk !== undefined && o.walk !== false ? o.walk : null;
  const legSw = wk !== null ? Math.sin(wk * Math.PI * 2) * 22 : 0;
  const bob = wk !== null ? Math.abs(Math.cos(wk * Math.PI * 2)) * 8 : 0;
  const shoe = o.shoes || '#f4f4f4';
  if (o.sit) {
    legs += line(-34, -110, -38, -14, pants, 40) + line(34, -110, 38, -14, pants, 40) + rect(-64, -156, 128, 62, pants, 22) + ell(-34, -112, 26, 18, 'rgba(255,255,255,.10)') + ell(34, -112, 26, 18, 'rgba(255,255,255,.10)');
    legs += ell(-40, -6, 28, 13, shoe) + ell(40, -6, 28, 13, shoe);
  } else if (o.dress) {
    legs += line(-22, hipY + 80, -22 + legSw * .5, -14, skin, 22) + line(22, hipY + 80, 22 - legSw * .5, -14, skin, 22);
    legs += ell(-24 + legSw * .5, -6, 22, 11, shoe) + ell(24 - legSw * .5, -6, 22, 11, shoe);
  } else {
    const lx1 = -26 + legSw, lx2 = 26 - legSw;
    legs += path(`M-56,${hipY} L56,${hipY} L52,${hipY + 50} L-52,${hipY + 50}Z`, pants);
    legs += line(-28, hipY + 20, lx1, -18, pants, 46) + line(28, hipY + 20, lx2, -18, pants, 46);
    legs += ell(lx1 - 4, -8, 30, 14, shoe) + ell(lx2 + 4, -8, 30, 14, shoe);
  }
  // torso
  const tw = 128;
  if (o.dress) body += path(`M${-tw / 2},${shY + 4} Q0,${shY - 10} ${tw / 2},${shY + 4} L${tw / 2 + 38},${hipY + 90} L${-tw / 2 - 38},${hipY + 90}Z`, shirt);
  else body += path(`M${-tw / 2},${shY + 10} Q${-tw / 2},${shY - 6} ${-tw / 2 + 20},${shY - 6} L${tw / 2 - 20},${shY - 6} Q${tw / 2},${shY - 6} ${tw / 2},${shY + 10} L${tw / 2 - 4},${hipY + 6} L${-tw / 2 + 4},${hipY + 6}Z`, shirt);
  if (o.vest) body += path(`M${-tw / 2 + 2},${shY + 4} L-14,${shY + 4} L0,${hipY - 40} L14,${shY + 4} L${tw / 2 - 2},${shY + 4} L${tw / 2 - 4},${hipY + 6} L${-tw / 2 + 4},${hipY + 6}Z`, o.vest);
  if (o.tie) body += poly([[0, shY + 2], [-9, shY + 14], [0, hipY - 50], [9, shY + 14]], o.tie);
  if (o.apron) body += rect(-50, shY + 40, 100, hipY - shY - 20, o.apron, 10);
  if (o.logo) body += circ(0, shY + 70, 18, o.logo);
  body += rect(-15, shY - 26, 30, 30, skin); // neck
  if (!o.dress && !o.noBelt) body += rect(-tw / 2 + 4, hipY - 4, tw - 8, 10, 'rgba(0,0,0,.18)');
  // arms
  const pl = armPose(o.pose, 'l'), pr = armPose(o.pose, 'r');
  const swing = wk !== null ? Math.sin(wk * Math.PI * 2) * 14 : 0;
  const L = arm(-1, -tw / 2 + 8, shY + 14, pl[0] - (o.pose ? 0 : swing), pl[1], o, s, sleeve, skin);
  const R = arm(1, tw / 2 - 8, shY + 14, pr[0] + (o.pose ? 0 : swing), pr[1], o, s, sleeve, skin);
  armsFront = L.svg + R.svg;
  if (o.hold) armsFront += tr(R.hx, R.hy, o.hold);
  if (o.holdL) armsFront += tr(L.hx, L.hy, o.holdL);
  // head
  const hy = shY - 78 + breathe * .3 + (o.headDy || 0);
  const hr = 52;
  let head = hairSvg(o, false);
  head += ell(-hr + 2, 4, 9, 13, skin) + ell(hr - 2, 4, 9, 13, skin); // ears
  head += ell(0, 0, hr - 2, hr + 4, skin);
  if (o.beard) head += path(`M-48,0 Q-46,62 0,64 Q46,62 48,0 Q40,30 22,28 Q0,40 -22,28 Q-40,30 -48,0Z`, o.beardC || o.hairC || C.hairK);
  head += face(o, t, s);
  if (o.mustache) head += path('M-18,16 Q0,6 18,16 Q8,20 0,15 Q-8,20 -18,16Z', o.beardC || o.hairC || C.hairK);
  head += hairSvg(o, true);
  if (o.glasses) head += `<g fill="none" stroke="${o.glassesC || '#2a2a2a'}" stroke-width="4"><circle cx="-17" cy="-6" r="13"/><circle cx="17" cy="-6" r="13"/><line x1="-4" y1="-6" x2="4" y2="-6"/></g>`;
  if (o.old && !o.beard) head += path('M-30,-28 q8,-3 16,0 M14,-28 q8,-3 16,0', 'none', 'stroke="rgba(0,0,0,.25)" stroke-width="2.5"');
  const tilt = (o.tilt || 0) + (o.mood === 'think' ? 6 : 0);
  const headG = tr(0, hy, head, 1, tilt);
  const upper = body + armsFront + headG;
  const inner = legs + (o.sit ? `<g transform="translate(0,110)">${upper}</g>` : upper);
  if (o.lie) { // lying on back, head to the left (flip: to the right)
    const sx = o.flip ? -s : s;
    const bl = o.blanket ? rect(-420, -88, 450, 176, o.blanket, 40) + rect(-420, -88, 60, 176, 'rgba(255,255,255,.35)', 30) : '';
    return `<g transform="scale(${sx.toFixed(3)},${s.toFixed(3)})"><g transform="rotate(-90)">${inner}</g>${bl}</g>`;
  }
  const flip = o.flip ? ' scale(-1,1)' : '';
  const sh = o.noShadow ? '' : shadow(0, 0, 80 * s, .16);
  return sh + `<g transform="translate(0,${(-bob * s).toFixed(1)}) scale(${s.toFixed(3)})${flip}">${inner}</g>`;
}
// convenience: place person at x,y (feet)
const P = (x, y, o, t) => tr(x, y, person(o, t));

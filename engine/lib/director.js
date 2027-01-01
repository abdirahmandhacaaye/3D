// Shot director. Expects globals TL (timeline.json) and VIDEO {cast, shots, badge}
let SHOTS = null;
function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
let _TOK = null;
function toks() { if (!_TOK) { _TOK = []; TL.words.forEach((w, i) => norm(w.w).split(' ').filter(Boolean).forEach(x => _TOK.push({ x, i }))); } return _TOK; }
// find cue token sequence starting at word index >= from; returns {i, t, e, j}
function findCue(cue, from = 0) {
  const target = norm(cue).split(' ').filter(Boolean); const T = toks();
  let start = 0; while (start < T.length && T[start].i < from) start++;
  for (let a = start; a + target.length <= T.length; a++) {
    let ok = true; for (let k = 0; k < target.length; k++) if (T[a + k].x !== target[k]) { ok = false; break; }
    if (ok) { const i = T[a].i, j = T[a + target.length - 1].i; return { i, t: TL.words[i].s, e: TL.words[j].e, j: j + 1 }; }
  }
  return null;
}
function resolve() {
  if (SHOTS) return SHOTS;
  let wi = 0; const out = [];
  const warn = [];
  for (const sh of VIDEO.shots) {
    let t0;
    if (typeof sh.t === 'number') t0 = sh.t;
    else if (sh.at) { const f = findCue(sh.at, wi); if (!f) { warn.push('shot cue not found: ' + sh.at); t0 = out.length ? out[out.length - 1].t0 + 2 : 0; } else { t0 = Math.max(0, f.t - (sh.lead != null ? sh.lead : 0.08)); wi = f.i; } }
    else t0 = out.length ? out[out.length - 1].t0 + 3 : 0;
    const S = Object.assign({}, sh, { t0, wi });
    out.push(S);
  }
  out.forEach((S, i) => { S.t1 = i + 1 < out.length ? out[i + 1].t0 : TL.duration; });
  // resolve inner cues (fx at/until, beats, walkTo)
  const rc = (S, cue, def) => { if (cue == null) return def; if (typeof cue === 'number') return S.t0 + cue; const f = findCue(cue, S.wi); if (!f) { warn.push('cue not found: ' + cue); return def; } return f.t; };
  const rce = (S, cue, def) => { if (cue == null) return def; if (typeof cue === 'number') return S.t0 + cue; const f = findCue(cue, S.wi); if (!f) { warn.push('cue not found: ' + cue); return def; } return f.e; };
  for (const S of out) {
    S.fxr = (S.fx || []).map(f => Object.assign({}, f, { ta: rc(S, f.at, S.t0 + (f.delay || 0)), tb: f.until != null ? rce(S, f.until, S.t1) : (f.dur ? rc(S, f.at, S.t0) + f.dur : S.t1) }));
    S.castr = (S.cast || []).map(c => Object.assign({}, c, {
      beatsr: (c.beats || []).map(b => Object.assign({}, b, { tb: rc(S, b.at, S.t0) })).sort((a, b) => a.tb - b.tb),
      walkT: c.walkTo ? [rc(S, c.walkTo[1], S.t0), c.walkTo[2] || 1.6] : null,
      talkR: Array.isArray(c.talk) ? [rc(S, c.talk[0], S.t0), rce(S, c.talk[1], S.t1)] : null,
    }));
  }
  window.__warn = warn;
  SHOTS = out; return out;
}
function speaking(t) { // is a word being spoken at time t
  const ws = TL.words; let lo = 0, hi = ws.length - 1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (ws[m].e < t) lo = m + 1; else if (ws[m].s > t) hi = m - 1; else return true; }
  return false;
}
function castState(c, S, t) {
  const base = Object.assign({}, (VIDEO.cast || {})[c.c] || {}, c);
  const st = Object.assign({}, base);
  for (const b of c.beatsr) if (t >= b.tb) Object.assign(st, b);
  st.id = c.c + (c.id || '');
  // position
  let x = c.x != null ? c.x : 960, y = c.y != null ? c.y : 950;
  if (c.enter) {
    const from = c.enter === 'L' ? -260 : 2180, d = c.enterDur || 1.6, k = prog(t, S.t0 + (c.enterAt || 0), S.t0 + (c.enterAt || 0) + d);
    if (k < 1) { st.walk = t * 1.7; st.flip = c.enter === 'R'; st.pose = undefined; }
    x = lerp(from, x, ease(k));
  }
  if (c.walkT) {
    const [ta, d] = c.walkT, k = prog(t, ta, ta + d);
    if (k > 0 && k < 1) { st.walk = t * 1.7; st.pose = undefined; st.flip = c.walkTo[0] < x; }
    x = lerp(x, c.walkTo[0], ease(k));
  }
  if (c.exit) {
    const d = c.exitDur || 1.4, ta = c.exitAt != null ? (typeof c.exitAt === 'number' ? S.t0 + c.exitAt : (findCue(c.exitAt, S.wi) || { t: S.t1 - d }).t) : S.t1 - d;
    const k = prog(t, ta, ta + d);
    if (k > 0) { st.walk = t * 1.7; st.pose = undefined; st.flip = c.exit === 'L'; }
    x = lerp(x, c.exit === 'L' ? -260 : 2180, ease(k));
  }
  if (c.jump) { const k = prog(t, S.t0 + (typeof c.jump === 'number' ? c.jump : 0), S.t0 + (typeof c.jump === 'number' ? c.jump : 0) + .6); y -= Math.sin(k * Math.PI) * 120; }
  if (c.bounce) y -= Math.abs(Math.sin(t * 6)) * 24;
  if (c.shake && t >= (c.shakeAt != null ? S.t0 + c.shakeAt : S.t0)) x += Math.sin(t * 50) * 5;
  // talking
  if (st.talk === true) st.talk = speaking(t);
  else if (c.talkR) st.talk = t >= c.talkR[0] && t <= c.talkR[1] && speaking(t);
  st.x = x; st.y = y;
  if (st.hold && typeof st.hold === 'string') st.hold = (PROPS[st.hold] || (() => ''))(st.holdO || {});
  if (st.holdL && typeof st.holdL === 'string') st.holdL = (PROPS[st.holdL] || (() => ''))({});
  return st;
}
function headPos(st) { const s = (st.scale || 1) * (st.kid ? 0.72 : 1) * (st.tall || 1); return { x: st.x, y: st.y - (st.sit ? 540 : 650) * s, s }; }

function drawShot(S, t) {
  const lt = t - S.t0, dur = S.t1 - S.t0, k = clamp(lt / dur);
  const states = S.castr.map(c => castState(c, S, t));
  const byId = {}; states.forEach(st => byId[st.c] = st);
  // camera
  let cam = S.cam || {};
  if (typeof cam === 'string') cam = { type: cam };
  let z = cam.z || 1, cx = cam.x || 960, cy = cam.y || 540;
  if (cam.type === 'MS' || cam.type === 'CU') {
    const tgt = cam.on ? byId[cam.on] : states[0];
    if (tgt) { const hp = headPos(tgt); z = cam.type === 'CU' ? (cam.z || 2.1) : (cam.z || 1.4); cx = cam.x || tgt.x; cy = cam.y || (cam.type === 'CU' ? hp.y + 60 * hp.s : hp.y + 260 * hp.s); }
  }
  const push = cam.push != null ? cam.push : 0.045;
  z *= 1 + push * ease(k);
  if (cam.pan) cx += cam.pan * (ease(k) - .5);
  const settle = 1 + 0.03 * (1 - easeOut(clamp(lt / .35)));
  z *= settle;
  // keep frame filled
  const hw = 960 / z, hh = 540 / z; cx = clamp(cx, hw, W - hw); cy = clamp(cy, hh, H - hh);
  let world = (SETS[S.set] || SETS.blank)(t, S.so || {});
  for (const it of (S.items || [])) { if (it.at != null && lt < it.at) continue; world += prop(it.n, it.x, it.y, it.o || {}, it.s || 1, it.r || 0); }
  const sorted = states.slice().sort((a, b) => (a.z || 0) - (b.z || 0) || a.y - b.y);
  for (const st of sorted) world += tr(st.x, st.y, person(st, t));
  if (S.fg) world += (SETS[S.fg] || (() => ''))(t, S.fgo || {});
  for (const it of (S.fgItems || [])) world += prop(it.n, it.x, it.y, it.o || {}, it.s || 1, it.r || 0);
  // world-attached fx
  let wfx = '', sfx = ''; const SPEECH = [];
  for (const f of S.fxr) {
    if (t < f.ta || t > f.tb + (f.k === 'speech' ? 0 : 0)) continue;
    const fk = clamp((t - f.ta) / Math.max(.01, f.tb - f.ta)), fin = t - f.ta;
    const st = f.c ? byId[f.c] : null; const hp = st ? headPos(st) : null;
    switch (f.k) {
      case 'power': wfx += powerTag(f.x || hp.x, f.y || hp.y, f.v, Object.assign({ t }, f.o || {}), clamp(fin / .5)); break;
      case 'speech': { const wx = f.x || hp.x + (f.dx || 0), wy = f.y || hp.y - 10; SPEECH.push([wx, wy, f]); break; }
      case 'thought': wfx += thought(f.x || hp.x + 90, f.y || hp.y - 10, f.e ? `<text x="0" y="30" font-size="${f.size || 90}" text-anchor="middle" font-family="'Noto Color Emoji', sans-serif">${f.e}</text>` : txt(0, 14, f.text || '', { size: 36 }), f.w || 260, f.h || 170, clamp(fin / .4)); break;
      case 'sparkle': wfx += sparkles(f.x || hp.x, f.y || hp.y + 40, t, f.r || 110, f.color); break;
      case 'zzz': wfx += zzz(f.x || hp.x + 60, f.y || hp.y + 20, t); break;
      case 'emojiW': wfx += emoji(f.x || hp.x, f.y || hp.y - 20, f.e, f.size || 90, clamp(fin / .4)); break;
      case 'glow': wfx += glowRing(f.x || hp.x, f.y || hp.y + 120 * hp.s, f.r || 200 * hp.s, t, f.color); break;
      case 'item': wfx += op(clamp(fin / .3), prop(f.n, f.x, f.y, f.o || {}, f.s || 1, f.r || 0)); break;
      case 'big': sfx += bigNumber(f.x || 960, f.y || 560, f.v, clamp(fin / .6), f.o || {}); break;
      case 'emoji': sfx += emoji(f.x || 960, f.y || 520, f.e, f.size || 160, clamp(fin / .4)); break;
      case 'title': sfx += titleCard(f.text, f.sub, fk, f.o || {}); break;
      case 'fact': sfx += factCard(f.title || 'Dans la vraie vie', f.lines, fk, { source: f.source, boldFirst: true }); break;
      case 'phone': sfx += phoneScreen(f.x || 960, f.y || 560, f.msgs, clamp(fin / 2.5), f.o || {}); break;
      case 'rewind': sfx += rewindFx(t, clamp(fin / .3) * clamp((f.tb - t) / .3)); break;
      case 'tint': sfx += tint(f.color || '#000', (f.a || .3) * clamp(fin / .5)); break;
      case 'flash': sfx += flash(fin / .4); break;
      case 'vignette': sfx += vignette(f.a || .4); break;
      case 'text': sfx += op(clamp(fin / .3), txt(f.x || 960, f.y || 160, f.text, Object.assign({ size: 72, fill: '#fff', stroke: '#222', sw: 12 }, f.o || {}))); break;
      case 'chapter': sfx += chapterCard(f.n, f.name, fk); break;
      case 'draw': sfx += window[f.fn](t, fk, fin, f); break;
      case 'drawW': wfx += window[f.fn](t, fk, fin, f, hp); break;
      case 'counter': sfx += counterBar(f.x || 660, f.y || 80, f.w || 600, typeof f.v === 'number' ? f.v : lerp(f.v[0], f.v[1], ease(fk)), f.label || '', f.color); break;
    }
  }
  const camT = `translate(960,540) scale(${z.toFixed(4)}) translate(${(-cx).toFixed(1)},${(-cy).toFixed(1)})`;
  let spx = '';
  for (const [wx, wy, f] of SPEECH) { let sx = 960 + (wx - cx) * z, sy = 540 + (wy - cy) * z; const lines = wrap(f.text, (f.o || {}).max || 22).length; const need = lines * 46 + 90; sy = clamp(sy, need + 10, 1040); spx += speech(sx, sy, f.text, f.o || {}, clamp((t - f.ta) / .4)); }
  let out = `<g transform="${camT}">${world}${wfx}</g>` + spx + sfx;
  const bd = S.badge || VIDEO.badgeFor && VIDEO.badgeFor(S, t);
  if (bd) out += badge(bd[0], bd[1]);
  // fade from black at start / end
  if (t < .6) out += rect(0, 0, W, H, '#000', 0, `opacity="${(1 - t / .6).toFixed(3)}"`);
  if (S.fadeIn) out += rect(0, 0, W, H, '#000', 0, `opacity="${clamp(1 - lt / S.fadeIn).toFixed(3)}"`);
  if (TL.duration - t < 1.2) out += rect(0, 0, W, H, '#000', 0, `opacity="${clamp(1 - (TL.duration - t) / 1.2).toFixed(3)}"`);
  return out;
}
function frame(t) {
  const shots = resolve();
  let S = shots[0];
  for (const s of shots) { if (t >= s.t0) S = s; else break; }
  return drawShot(S, t);
}

---
name: stickman
description: >-
  Comedic stick figure animation for YouTube explainers, built in Remotion: a clean white page, thick hand-drawn black
  lines, one red accent, and Steve, a rigged stick figure with a real walk (contact, down, passing, up: planted feet, a
  hip that rises and dips, arms that swing with follow-through), pose-to-pose acting with anticipation and
  follow-through, blinks, glances, hands, hats and speech/thought bubbles. Marker punch words written on with
  underlines, word-by-word captions, hard cuts and comedic zoom punches, an ominous "..." beat, a hand-drawn chart the
  figure rides and falls off, a versus split, a labelled diagram with arrows, drawn pictogram lists. Use it for "stick figure", "stickman", "casually explained style", "doodle explainer", "whiteboard comedy",
  "hand-drawn explainer", "dry humour explainer" edits, to turn a script into funny drawn scenes, or to put
  motion graphics next to a talking-head webcam.
---

# Stickman

A clean white page, thick black ink, ONE red accent, and a stick figure who suffers so your viewer doesn't have to.
Dry, deadpan, pose-to-pose comedy: strong key poses, smooth eased moves between them (anticipation before, follow-through
after), holds where he still breathes and blinks, hard cuts, zoom punches.

## The look
- **Page:** `#FCFBF8` (white with an invisible warm tint), a faint paper tooth multiplied over everything (`PaperTooth`:
  a seamless tile painted once with fine tooth, soft formation clouds, rare specks and fibres; ink stays pure black)
  and a whisper of STATIC film grain (two noise layers baked once, plus-lighter + difference, strength 0.42), so it
  reads as real drawing paper, never as flat screen white.
- **Ink:** every line is `#141414`, 9 px, round caps and joins (close-ups get a heavier line, never s times heavier).
  Accent `#E8352E` (punch words, data lines, ticks); at most ONE blue `#2D7FF9` prop per scene (phone, sweat drop).
- **Line:** hand-drawn, never ruled: every vertex wobbles +-1.2 px, seeded per drawing part, and stays put
  (`BOIL.every = 0`, so a held drawing is perfectly still; set `every: 4` for a classic boiling line). Lines are
  re-sampled at fixed steps, so a growing line never re-wobbles.
- **Steve:** a round head with a hair tuft that flicks after his moves, dot eyes that blink every few seconds and glance,
  face presets (happy, focus, worry, shock, joy, tired), hands drawn only when they act (open, pointing, fist), and
  looks you can swap: glasses, a bowler hat with a red band (`glasses`, `hat`; a second Steve gets the hat so the viewer
  tells them apart). A flat contact shadow under the feet that shrinks as he jumps; at a desk the far arm is drawn
  behind the desk and the body in front (`part='far'` / `'body'`).
- **Type:** Permanent Marker for punch words (black or red), Patrick Hand for captions, labels and speech.
- **Text reveals:** punch words are written on: a soft-edged wipe crosses them at marker speed (the letters never move,
  scale or shake), then the underline draws in 0.25 s; they leave by the same wipe. Captions fade in word by word
  (6 frames each, 0.12 s apart; laid out from frame one, so they never shift). Speech/thought bubbles and pictograms
  grow in (0.55 or 0.82 -> 1, ease-out, 10 frames), no overshoot anywhere.
- **Motion:** continuous (on ones; fractional frames render correctly) and pose-to-pose: every channel of a pose runs
  through its keys on a monotone cubic (`track`), so a move through several keys never stops at each one, a repeated key
  is a still hold, a reversal (anticipation -> action) turns at its key, and nothing overshoots. Forearms trail the upper
  arms (follow-through), the hair flicks after the head. An FK rig with constant limb lengths; 2-bone IK plants feet and
  hands. The walk: contact, down, passing, up, a heel-toe roll, the hip as high as both planted legs allow (it dips on
  the down), a double-pendulum arm swing (the forearm lags the upper arm), a small head nod. A profile <-> front turn is
  ONE eased move on the spot (`turnOnSpot`: the hip rises to straight legs mid-turn, the far foot turns through, the
  look swings round). On holds he breathes (`idle`: a slow weight shift with the feet re-planted, no drift). Camera:
  hard cuts, perfectly still on holds, zoom punches (x1.15 in 10 frames, eased, no overshoot), rare slow eased moves.
- **No motion blur, no smears:** fast moves are clean poses close enough together to read; speed lines only on a fall.

## Setup
1. `npx create-video@latest --blank` (or the user's Remotion project, v4).
2. `npm i @remotion/google-fonts @remotion/layout-utils @remotion/paths`.
3. Put the kit below in `src/stickman/kit/` and the scenes in `src/stickman/scenes/`. Composition: 1920x1080, 50 fps,
   duration = the sum of the beats (if you turn the boil on, keep it a multiple of 4 frames so a loop keeps its beat).
4. Fonts load in `theme.ts`; mount text only after `useFontsReady()` is true (a measurement taken earlier is cached
   with the fallback font).

## The kit
Theme, easings and fonts, layout, beat timeline, the hand-drawn line, the rig (FK, IK, walk, pose tracks, idle), the
figure (faces, hands, looks, shadow), ink marks and arrows, punch words and captions, bubbles, the camera, the grain.
#### `kit/theme.ts`
```ts
// Stickman theme: palette, line weight, fonts, easing and the font-ready gate.
import {loadFont as loadMarker} from '@remotion/google-fonts/PermanentMarker';
import {loadFont as loadHand} from '@remotion/google-fonts/PatrickHand';
import {useEffect, useState} from 'react';
import {continueRender, delayRender, Easing} from 'remotion';

const marker = loadMarker('normal', {weights: ['400'], subsets: ['latin']});
const hand = loadHand('normal', {weights: ['400'], subsets: ['latin']});
export const MARKER = marker.fontFamily; // big punch words (black or red)
export const HAND = hand.fontFamily; // captions, labels, speech

// paper = white with an invisible warm tint, ink = every line, red = the ONE accent, blue = at most one prop per scene
export const C = {paper: '#FCFBF8', ink: '#141414', red: '#E8352E', blue: '#2D7FF9'};
export const LW = 9; // line weight at scale 1 (round caps, round joins)

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
/**
 * Every move is eased (slow in, slow out); nothing is linear, nothing overshoots.
 * inOut = a pose-to-pose glide, out = an arrival (fast start, long soft landing), in = a departure / a fall,
 * soft = a gentle sway, snap = a fast move that still lands softly (a zoom punch, arms flying up).
 */
export const EASE = {
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  soft: Easing.bezier(0.45, 0, 0.55, 1),
  snap: Easing.bezier(0.2, 0.9, 0.25, 1),
};
/** 0..1 progress of the window [from, from + len] (frames), eased */
export const prog = (t: number, from: number, len: number, ease: (x: number) => number = EASE.inOut) => ease(clamp01((t - from) / Math.max(1, len)));
/** A 0 -> 1 -> 0 bump over [from, from + len] (smooth both ways): blinks, nods, a gulp. */
export const bump = (t: number, from: number, len: number) => {
  const u = clamp01((t - from) / Math.max(1, len));
  return Math.sin(Math.PI * u) ** 2;
};
/** Seeded blink: 0 open .. 1 shut, a 9-frame close-and-open about every `period` frames (never on a fixed beat). */
export const blinkAt = (t: number, seed: number, period = 170) => {
  const p = period + (seed % 7) * 11, ph = (((t + seed * 53) % p) + p) % p;
  return ph < 9 ? Math.sin((Math.PI * ph) / 9) ** 1.5 : 0;
};

let isReady = false;
const ready = Promise.all([marker.waitUntilDone(), hand.waitUntilDone()]).then(() => void (isReady = true));
/** Mount text only once the fonts are in: a measurement taken earlier is cached with the fallback font. */
export const useFontsReady = () => {
  const [handle] = useState(() => (isReady ? null : delayRender('stickman fonts')));
  const [ok, setOk] = useState(isReady);
  useEffect(() => void (ok || ready.then(() => setOk(true))), [ok]);
  useEffect(() => void (ok && handle !== null && continueRender(handle)), [ok, handle]);
  return ok;
};
```
#### `kit/layout.ts`
```ts
// Talking-head mode: the webcam card sits top-right (x 1520-1880, y 40-490). Content is centred on x = 760 and nothing
// important goes in x > 1470 && y < 530. Without the webcam, centre on x = 960 and use the whole frame.
export type Layout = {cx: number; cy: number; maxW: number; webcam: boolean};
export const getLayout = (webcam: boolean): Layout => ({cx: webcam ? 760 : 960, cy: 540, maxW: webcam ? 1340 : 1728, webcam});
```
#### `kit/timeline.ts`
```ts
// Beats -> frames. Every animation is keyed to a beat start, so changing one beat's `sec` re-times everything after it.
export type BeatLike = {id: string; sec: number};
export const makeTimeline = (beats: BeatLike[], fps: number) => {
  const starts: Record<string, number> = {};
  let acc = 0;
  for (const b of beats) [starts[b.id], acc] = [Math.round(acc * fps), acc + b.sec];
  const total = Math.round(acc * fps);
  const index = (id: string) => {
    const i = beats.findIndex((b) => b.id === id);
    if (i < 0) throw new Error(`Unknown beat "${id}"`);
    return i;
  };
  const start = (id: string) => starts[beats[index(id)].id];
  const end = (id: string) => (index(id) + 1 < beats.length ? starts[beats[index(id) + 1].id] : total);
  return {start, end, dur: (id: string) => end(id) - start(id), total, fps, sec: (s: number) => Math.round(s * fps)};
};
export type Timeline = ReturnType<typeof makeTimeline>;
```
#### `kit/boil.ts`
```ts
// The HAND-DRAWN LINE: every vertex of every drawing sits +-1.2 px off true (seeded), so lines look drawn by hand.
// The drawing holds STILL (every = 0): a premium hold never shimmers. A classic line boil is one setting away
// (every = 4: 3 seeded variants switch every 4 frames; keep the total length a multiple of it so a loop keeps the beat).
import {createContext, useContext} from 'react';
import {random} from 'remotion';

export type P = [number, number];
export const BOIL = {amp: 1.2, every: 0, variants: 3};
/** Which variant is on screen at a GLOBAL frame (always 0 while the line holds still). */
export const boilAt = (frame: number) => (BOIL.every > 0 ? Math.floor(frame / BOIL.every) % BOIL.variants : 0);
export const BoilCtx = createContext(0);
export const useBoil = () => useContext(BoilCtx);

const r = (k: string) => random(k) * 2 - 1;
/** The seeded offset of one point in variant v. */
export const wob = (seed: string, v: number, amp = BOIL.amp): P => [r(`${seed}|${v}|x`) * amp, r(`${seed}|${v}|y`) * amp];
export const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
export const lerpP = (a: P, b: P, u: number): P => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
export const dist = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const n2 = (v: number) => Math.round(v * 100) / 100;
const pt = (p: P) => `${n2(p[0])},${n2(p[1])}`;

/** Catmull-Rom through the points -> one smooth cubic path. `move` = start with M (false continues a path). */
export const curve = (pts: P[], closed = false, move = true): string => {
  const n = pts.length;
  if (n < 2) return n ? `M${pt(pts[0])}` : '';
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = move ? `M${pt(pts[0])}` : '';
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    d += ` C${pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${pt(p2)}`;
  }
  return closed ? d + ' Z' : d;
};

/** Points spaced `step` px apart along a polyline (fixed steps, so a growing shape never re-wobbles). */
export const resample = (pts: P[], step: number, closed = false): P[] => {
  const src = closed ? [...pts, pts[0]] : pts;
  const out: P[] = [src[0]];
  let carry = 0;
  for (let i = 0; i < src.length - 1; i++) {
    const a = src[i], b = src[i + 1], len = dist(a, b);
    let d = step - carry;
    while (d <= len) {
      out.push(lerpP(a, b, d / len));
      d += step;
    }
    carry = len - (d - step);
  }
  const end = src[src.length - 1];
  if (!closed && dist(out[out.length - 1], end) > step * 0.3) out.push(end);
  if (closed && dist(out[out.length - 1], src[0]) < step * 0.5) out.pop();
  return out;
};

/**
 * A hand-drawn path that boils. Vertices stay corners (unless smooth); every edge is cut at a fixed step and each cut
 * point wobbles in the current variant. Same seed + variant = the same drawing, so it is stable between boils.
 */
export const rough = (pts: P[], seed: string, v: number, o: {closed?: boolean; smooth?: boolean; step?: number; amp?: number} = {}): string => {
  const step = o.step ?? 36, amp = o.amp ?? BOIL.amp;
  if (o.smooth) {
    const rs = resample(pts, step, o.closed);
    return curve(rs.map((p, i) => add(p, wob(`${seed}.${i}`, v, amp))), o.closed);
  }
  const src = o.closed ? [...pts, pts[0]] : pts;
  const vert = (i: number) => add(src[i], wob(`${seed}.v${o.closed ? i % pts.length : i}`, v, amp));
  let d = '';
  for (let e = 0; e < src.length - 1; e++) {
    const a = src[e], b = src[e + 1], n = Math.max(1, Math.round(dist(a, b) / step));
    const seg: P[] = [vert(e)];
    for (let k = 1; k < n; k++) seg.push(add(lerpP(a, b, k / n), wob(`${seed}.e${e}.${k}`, v, amp)));
    seg.push(vert(e + 1));
    d += curve(seg, false, e === 0);
  }
  return o.closed ? d + ' Z' : d;
};

/** Points of an ellipse (for rough(..., {smooth: true, closed: true})). */
export const ellipse = (cx: number, cy: number, rx: number, ry = rx, n = 48, from = 0): P[] =>
  Array.from({length: n}, (_, i) => {
    const a = from + (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
/** A rectangle with its corners (x, y = top-left). */
export const rect = (x: number, y: number, w: number, h: number): P[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
```
#### `kit/rig.ts`
```ts
// The stick-figure RIG: forward kinematics with constant limb lengths, 2-bone IK for planted feet and holding hands,
// a real walk (contact / down / passing / up) whose hip travel comes from the planted feet, and pose-to-pose tracks
// that flow through their keys (monotone cubic: no stop-and-go at every key, no overshoot, still on a held key).
import type {P} from './boil';
import {clamp01, EASE, mix} from './theme';

/** Limb lengths at scale 1 (px). */
export const DIM = {head: 34, neck: 8, torso: 118, drop: 14, upper: 62, fore: 60, thigh: 82, shin: 80, foot: 18};
const LEG = DIM.thigh + DIM.shin;
const REACH = 0.993; // the most a leg ever stretches (knees keep ~12 deg of softness)

/**
 * Angles in degrees. Limbs are absolute, measured from straight down, + = towards the side the figure faces.
 * forearm = shoulder + elbow bend;  shin = hip - knee bend (so + knee bend = knee points forward).
 * Feet: 0 = pointing forward, 180 = pointing back (front views: one foot each way), - = toe down. aFl / bFl = how
 * much of the foot shows (1 = profile, 0 = pointing at the camera): a turn shrinks a foot through 0 and flips it.
 */
export type Pose = {
  x: number; y: number; // hip
  lean: number; tilt: number; bow: number; // torso lean, head tilt (relative), hunch of the spine (px)
  aS: number; aE: number; bS: number; bE: number; // arm A (near) and arm B (far)
  aH: number; aK: number; bH: number; bK: number; // leg A and leg B
  aF: number; bF: number; aFl: number; bFl: number; // feet: angle + visible length
};
export const POSE0: Pose = {x: 0, y: 0, lean: 0, tilt: 0, bow: 0, aS: -4, aE: 10, bS: 5, bE: 12, aH: 2, aK: 3, bH: -2, bK: 3, aF: 0, bF: 0, aFl: 1, bFl: 1};
export const pose = (p: Partial<Pose>, base: Pose = POSE0): Pose => ({...base, ...p});

const RAD = Math.PI / 180;
const down = (deg: number): P => [Math.sin(deg * RAD), Math.cos(deg * RAD)];
export type Joints = {
  hip: P; neck: P; sh: P; spine: P; head: P; ang: number; // spine = control point of the (bowed) torso curve
  eA: P; hA: P; eB: P; hB: P; kA: P; nA: P; tA: P; kB: P; nB: P; tB: P; f: 1 | -1; s: number;
};

/** Pose -> joint positions. f = facing (1 right, -1 left), s = scale. */
export const solve = (p: Pose, f: 1 | -1 = 1, s = 1): Joints => {
  const at = (o: P, deg: number, len: number): P => {
    const d = down(deg);
    return [o[0] + d[0] * len * s * f, o[1] + d[1] * len * s];
  };
  const hip: P = [p.x, p.y];
  const L = DIM.torso * s, b = p.bow * s;
  const chord = L - (8 * b * b) / (3 * L); // a bowed spine keeps its length
  const neck = at(hip, 180 - p.lean, chord / s);
  const nx = -Math.cos(p.lean * RAD) * f, ny = -Math.sin(p.lean * RAD); // normal pointing to the figure's back
  const spine: P = [(hip[0] + neck[0]) / 2 + nx * 2 * b, (hip[1] + neck[1]) / 2 + ny * 2 * b];
  const u = 1 - (DIM.drop * s) / chord;
  const q = (a: number, c: number, e: number) => (1 - u) * (1 - u) * a + 2 * u * (1 - u) * c + u * u * e;
  const sh: P = [q(hip[0], spine[0], neck[0]), q(hip[1], spine[1], neck[1])];
  const head = at(neck, 180 - p.lean - p.tilt, DIM.neck + DIM.head);
  const eA = at(sh, p.aS, DIM.upper), eB = at(sh, p.bS, DIM.upper);
  const kA = at(hip, p.aH, DIM.thigh), kB = at(hip, p.bH, DIM.thigh);
  const nA = at(kA, p.aH - p.aK, DIM.shin), nB = at(kB, p.bH - p.bK, DIM.shin);
  const toe = (n: P, a: number, l: number): P => [n[0] + Math.cos(a * RAD) * DIM.foot * l * s * f, n[1] - Math.sin(a * RAD) * DIM.foot * l * s];
  return {
    hip, neck, sh, spine, head, ang: (p.lean + p.tilt) * f, f, s,
    eA, hA: at(eA, p.aS + p.aE, DIM.fore), eB, hB: at(eB, p.bS + p.bE, DIM.fore),
    kA, nA, tA: toe(nA, p.aF, p.aFl), kB, nB, tB: toe(nB, p.bF, p.bFl),
  };
};

/**
 * 2-bone IK in the figure's own space: [root angle, end angle] that put the end of a (l1, l2) chain on `target`.
 * dir +1 = the middle joint points forward (knees), -1 = it points back/down (elbows reaching forward).
 */
export const ik = (root: P, target: P, l1: number, l2: number, f: 1 | -1, s: number, dir: 1 | -1 = 1): [number, number] => {
  const dx = ((target[0] - root[0]) * f) / s, dy = (target[1] - root[1]) / s;
  const d = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, Math.hypot(dx, dy)));
  const th = Math.atan2(dx, dy) / RAD;
  const a = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)) / RAD;
  const c = Math.acos((l2 * l2 + d * d - l1 * l1) / (2 * l2 * d)) / RAD;
  return [th + dir * a, th - dir * c];
};
/** Put both ankles exactly on these points (planted feet: limb lengths stay constant, the hip does the moving). */
export const plant = (p: Pose, ankA: P, ankB: P, f: 1 | -1 = 1, s = 1, dirA: 1 | -1 = 1, dirB: 1 | -1 = 1): Pose => {
  const [aH, aE] = ik([p.x, p.y], ankA, DIM.thigh, DIM.shin, f, s, dirA);
  const [bH, bE] = ik([p.x, p.y], ankB, DIM.thigh, DIM.shin, f, s, dirB);
  return {...p, aH, aK: aH - aE, bH, bK: bH - bE};
};
/** Put a hand on a point (arm A or B); the elbow points down/back. */
export const reach = (p: Pose, which: 'a' | 'b', target: P, f: 1 | -1 = 1, s = 1, dir: 1 | -1 = -1): Pose => {
  const j = solve(p, f, s);
  const [r, e] = ik(j.sh, target, DIM.upper, DIM.fore, f, s, dir);
  return which === 'a' ? {...p, aS: r, aE: e - r} : {...p, bS: r, bE: e - r};
};
/** Hip y that keeps both feet flat on the ground `spread` px to each side of the hip (knees a little soft). */
export const standY = (ground: number, s = 1, spread = 0, reachK = REACH) => ground - Math.sqrt(Math.pow(reachK * LEG * s, 2) - spread * spread);
/** Where the ankles of a solved pose are (to keep feet exactly where they stand). */
export const anklesOf = (p: Pose, f: 1 | -1 = 1, s = 1): [P, P] => {
  const j = solve(p, f, s);
  return [j.nA, j.nB];
};

export const lerpPose = (a: Pose, b: Pose, u: number): Pose => {
  const o = {...a};
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => (o[k] = mix(a[k], b[k], u)));
  return o;
};

// ---------------------------------------------------------------- pose-to-pose tracks
/** A key: at frame t the figure is in pose p. e = an explicit ease for the move INTO this key (else: the flow curve). */
export type Key = {t: number; p: Pose; e?: (x: number) => number};
/** Monotone cubic tangent at key j of a scalar series (Fritsch-Butland): 0 at the ends, at extremes and on holds. */
const mono = (xs: number[], ys: number[], j: number) => {
  const n = xs.length;
  if (j <= 0 || j >= n - 1) return 0;
  const h0 = xs[j] - xs[j - 1], h1 = xs[j + 1] - xs[j];
  const a = (ys[j] - ys[j - 1]) / Math.max(1e-6, h0), b = (ys[j + 1] - ys[j]) / Math.max(1e-6, h1);
  if (a * b <= 0) return 0;
  const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
  return (w1 + w2) / (w1 / a + w2 / b);
};
const herm = (y0: number, y1: number, m0: number, m1: number, h: number, u: number) => {
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * m0 * h + (-2 * u3 + 3 * u2) * y1 + (u3 - u2) * m1 * h;
};
/** One value through timed keys [[t, v], ...]: slow in at the first key, slow out at the last, flowing between. */
export const keys1 = (t: number, ks: [number, number][]): number => {
  const n = ks.length;
  if (t <= ks[0][0]) return ks[0][1];
  if (t >= ks[n - 1][0]) return ks[n - 1][1];
  let i = 0;
  while (i < n - 2 && t > ks[i + 1][0]) i++;
  const xs = ks.map((k) => k[0]), ys = ks.map((k) => k[1]);
  const h = xs[i + 1] - xs[i];
  return herm(ys[i], ys[i + 1], mono(xs, ys, i), mono(xs, ys, i + 1), h, (t - xs[i]) / h);
};
/**
 * Pose-to-pose: every channel flows through the keys on a monotone cubic, so a move through several keys never stops at
 * each one, a reversal (anticipation -> action) turns at its key, a repeated key is a still hold, nothing overshoots.
 */
export const track = (t: number, ks: Key[]): Pose => {
  const n = ks.length;
  if (t <= ks[0].t) return ks[0].p;
  if (t >= ks[n - 1].t) return ks[n - 1].p;
  let i = 0;
  while (i < n - 2 && t > ks[i + 1].t) i++;
  const a = ks[i], b = ks[i + 1], h = b.t - a.t, u = (t - a.t) / h;
  if (b.e) return lerpPose(a.p, b.p, b.e(u));
  const xs = ks.map((k) => k.t), o = {...a.p};
  (Object.keys(a.p) as (keyof Pose)[]).forEach((c) => {
    const ys = ks.map((k) => k.p[c]);
    o[c] = herm(ys[i], ys[i + 1], mono(xs, ys, i), mono(xs, ys, i + 1), h, u);
  });
  return o;
};
/**
 * Life on a hold without drift: a slow weight shift (hip +-amp px) with the head and torso answering it, around the same
 * spot. t = frames since the hold began: it eases in from nothing, so starting a hold never jumps. Re-plant the feet
 * after it (the legs take the shift).
 */
export const idle = (p: Pose, t: number, seed = 0, amp = 1.6): Pose => {
  const k = amp * EASE.inOut(clamp01(t / 30));
  const ph = (t / (180 + (seed % 5) * 13)) * Math.PI * 2;
  return {...p, x: p.x + k * Math.sin(ph), tilt: p.tilt - 0.6 * k * Math.sin(ph - 0.6), lean: p.lean + 0.3 * k * Math.sin(ph + 0.4)};
};

// ---------------------------------------------------------------- the walk
/**
 * A walk from hip x0 to x1 in `steps` steps of `dur` frames, starting at frame t0, feet on `ground` (ankle y). It starts
 * with the feet at x0 -+ w and ends with them at x1 -+ w; with lead 'a' foot A starts behind and ends in front when
 * `steps` is odd (lead 'b' swaps the sides), so pick them to match the stand before / after it.
 */
export type Walk = {t0: number; steps: number; dur: number; x0: number; x1: number; ground: number; s?: number; w?: number; lift?: number; swing?: number; lead?: 'a' | 'b'};
export const walkEnd = (w: Walk) => w.t0 + w.steps * w.dur;
export type WalkOut = {pose: Pose; f: 1 | -1; tau: number; speed: number; sway: number};

/**
 * The walk at frame t (continuous: sample it at any fractional frame). Plants are fixed points on the ground: each foot
 * stays exactly where it landed until it lifts (heel first, then the toe); the hip glides between the midpoints of the
 * planted feet and is as high as both legs reach (low at contact, high at passing) minus a small "down" after each
 * contact. The arms swing as a double pendulum against the legs (the forearm drags behind the upper arm), the torso
 * leans into the speed, the head nods with the steps; `sway` is the hair's follow-through (degrees).
 */
export const walk = (t: number, wk: Walk, upper: Partial<Pose> = {}): WalkOut => {
  const s = wk.s ?? 1, f: 1 | -1 = wk.x1 >= wk.x0 ? 1 : -1, N = Math.max(2, wk.steps);
  const w = (wk.w ?? 8) * s, D = Math.abs(wk.x1 - wk.x0), foot = DIM.foot * s, lift = (wk.lift ?? 24) * s;
  const S = (D - 2 * w) / (N - 1.5);
  // landing k (1..N) is made by foot A when k is odd, B when even; -1 / 0 = where A / B start
  const L = (k: number) => (k <= -1 ? -w : k === 0 ? w : w + (k - 0.5) * S);
  const land = (k: number) => (k >= N ? L(N - 1) + 2 * w : L(k)); // the last step closes the feet together
  const H = (k: number) => (k <= 0 ? 0 : k >= N ? D : (land(k - 1) + land(k)) / 2);
  const tau = Math.min(N, Math.max(0, (t - wk.t0) / wk.dur));
  const hipAt = (x: number) => {
    const k = Math.min(N - 1, Math.floor(x)), u = x - k;
    const m = (i: number) => (i <= 0 || i >= N ? 0 : (H(i + 1) - H(i - 1)) / 2);
    return (2 * u ** 3 - 3 * u ** 2 + 1) * H(k) + (u ** 3 - 2 * u ** 2 + u) * m(k) + (-2 * u ** 3 + 3 * u ** 2) * H(k + 1) + (u ** 3 - u ** 2) * m(k + 1);
  };
  const hipU = hipAt(tau);
  const speed = Math.min(1, Math.abs(hipAt(Math.min(N, tau + 0.05)) - hipAt(Math.max(0, tau - 0.05))) / (0.1 * Math.max(1, S)));
  const step = Math.min(N, Math.floor(tau) + 1), u = tau >= N ? 1 : tau - (step - 1);
  const LIFT = 0.16, HEEL = 0.72, P0 = -14, P1 = -32;
  const heelOff = (plantU: number, pitch: number): [number, number, number] => [plantU + foot * (1 - Math.cos(pitch * RAD)), wk.ground + foot * Math.sin(pitch * RAD), pitch];
  const lastLanding = (isA: boolean, done: number) => {
    for (let k = done; k >= 1; k--) if ((k % 2 === 1) === isA) return k;
    return isA ? -1 : 0;
  };
  // ankle [u, y, pitch] of one foot
  const footAt = (isA: boolean): [number, number, number] => {
    if (tau >= N) return [land(lastLanding(isA, N)), wk.ground, 0];
    const moving = (step % 2 === 1) === isA;
    if (!moving) {
      const k = lastLanding(isA, step - 1);
      const willMove = step + 1 <= N;
      return u > HEEL && willMove ? heelOff(land(k), P0 * ((u - HEEL) / (1 - HEEL))) : [land(k), wk.ground, 0];
    }
    const from = land(lastLanding(isA, step - 2)), to = land(step);
    if (u < LIFT) return heelOff(from, step === 1 ? P1 * (u / LIFT) * 0.6 : mix(P0, P1, u / LIFT));
    const q = (u - LIFT) / (1 - LIFT);
    const [x0, y0] = heelOff(from, step === 1 ? P1 * 0.6 : P1);
    const e = EASE.inOut(q);
    const pitch = q < 0.3 ? mix(P1, -6, q / 0.3) : q < 0.82 ? mix(-6, 12, (q - 0.3) / 0.52) : mix(12, 0, (q - 0.82) / 0.18);
    return [mix(x0, to, e), mix(y0, wk.ground, e) - lift * Math.sin(Math.PI * q) * (1 - 0.25 * q), pitch];
  };
  const fa = footAt(true), fb = footAt(false);
  // hip height: as high as both legs reach, so it is low at contact and high at passing
  const reachLen = REACH * LEG * s;
  let hgt = reachLen;
  for (const [fu, fy] of [fa, fb]) hgt = Math.min(hgt, wk.ground - fy + Math.sqrt(Math.max(0, reachLen * reachLen - (fu - hipU) ** 2)));
  const dip = Math.sin(Math.PI * Math.min(1, u / 0.5)) * (tau < N ? 1 : 0);
  hgt -= 5 * s * speed * dip; // the "down" after contact
  const base = pose({...upper});
  const p: Pose = {
    ...base, x: wk.x0 + f * hipU, y: wk.ground - hgt, aF: fa[2], bF: fb[2],
    lean: base.lean + speed * (5 + 1.4 * dip), // leans into the walk, a touch more on each "down"
    tilt: base.tilt + speed * (-3 + 2.2 * Math.sin(2 * Math.PI * (tau - 0.12))), // the head stays level-ish and nods
  };
  const planted = plant(p, [wk.x0 + f * fa[0], fa[1]], [wk.x0 + f * fb[0], fb[1]], f, s);
  // arms: a double pendulum against the legs. Arm A is forward when leg B lands (tau even), back when leg A lands;
  // the upper arm lags the legs a little, the forearm lags the upper arm more (it drags, then whips through)
  const A = (wk.swing ?? 30) * speed, ph = (lag: number) => Math.cos(Math.PI * (tau - lag));
  const sA = A * ph(0.08), foreA = 12 + 1.3 * A * ph(0.22);
  const aS = (upper.aS ?? -2) + sA, bS = (upper.bS ?? 2) - sA;
  const aE = (upper.aE ?? 0) + Math.max(4, foreA - sA), bE = (upper.bE ?? 0) + Math.max(4, 12 - 1.3 * A * ph(0.22) + sA);
  const o: Pose = {...planted, aS, bS, aE, bE};
  // lead 'b' = the other foot takes the first step (the near leg starts in front): swap the two sides
  const out: Pose = wk.lead === 'b' ? {...o, aH: o.bH, bH: o.aH, aK: o.bK, bK: o.aK, aF: o.bF, bF: o.aF, aFl: o.bFl, bFl: o.aFl, aS: o.bS, bS: o.aS, aE: o.bE, bE: o.aE} : o;
  return {pose: out, f, tau, speed, sway: speed * 7 * Math.sin(2 * Math.PI * (tau - 0.32))};
};

/** 0..1 eased progress through [from, to] frames (shorthand for turns and blends). */
export const span = (t: number, from: number, to: number, ease: (x: number) => number = EASE.inOut) => ease(clamp01((t - from) / Math.max(1, to - from)));
```
#### `kit/Stick.tsx`
```tsx
// The stick figure: hand-drawn limbs on the rig, a circle head with expressions that blink and look around, a hair
// tuft that follows through, simple ink hands for the big gestures, and a split render for depth (the far arm can go
// behind a desk or a laptop while the rest of him is in front of it).
import React from 'react';
import {add, ellipse, lerpP, type P, rough, useBoil, wob} from './boil';
import {DIM, type Joints, type Pose, solve} from './rig';
import {C, LW} from './theme';

export type Eyes = 'dot' | 'wide' | 'happy' | 'x' | 'half' | 'spiral';
export type Mouth = 'line' | 'smile' | 'grin' | 'o' | 'frown' | 'wavy' | 'open';
export type Face = {eyes: Eyes; mouth: Mouth; brows?: 'worry' | 'angry' | 'up'; look?: number; lookY?: number; sweat?: number};
/** Expressions swap like a new drawing. look: -1..1 (+ = towards the facing side, 0 = camera); lookY + = down. */
export const FACE: Record<'neutral' | 'happy' | 'joy' | 'shock' | 'worry' | 'tired' | 'dizzy' | 'smug' | 'focus', Face> = {
  neutral: {eyes: 'dot', mouth: 'line'},
  happy: {eyes: 'dot', mouth: 'smile'},
  joy: {eyes: 'happy', mouth: 'grin'},
  shock: {eyes: 'wide', mouth: 'o', brows: 'up'},
  worry: {eyes: 'dot', mouth: 'wavy', brows: 'worry'},
  tired: {eyes: 'half', mouth: 'line'},
  dizzy: {eyes: 'spiral', mouth: 'wavy'},
  smug: {eyes: 'half', mouth: 'smile', brows: 'up'},
  focus: {eyes: 'dot', mouth: 'line', brows: 'angry'},
};
/** Hands: none = the line just ends (the default), open = three fingers fanned (a wave, a shrug, jazz hands),
 *  point = one finger, fist = a small ball. Drawn along the forearm, so they turn with it. */
export type Hand = 'none' | 'open' | 'point' | 'fist';

/**
 * A flat contact shadow on the ground under a figure (a plain ellipse a shade darker than the paper, no blur). It shrinks
 * and fades as he leaves the ground, so a jump reads without any effect lines.
 */
export const Shadow: React.FC<{x: number; ground: number; s?: number; w?: number; lift?: number}> = ({x, ground, s = 1, w = 62, lift = 0}) => {
  const k = Math.max(0.4, 1 - lift / (300 * s));
  return <ellipse cx={x} cy={ground + 6 * s} rx={w * s * k} ry={8 * s * k} fill={C.ink} opacity={0.075 * k} />;
};

const f2 = (v: number) => v.toFixed(2);
const pt = (p: P) => `${f2(p[0])},${f2(p[1])}`;

export type StickProps = {
  pose: Pose; f?: 1 | -1; s?: number; face?: Face; look?: number; hair?: boolean; feet?: boolean; seed?: string; lw?: number;
  /** 0 open .. 1 shut (use blinkAt) */
  blink?: number;
  /** the hair tuft's follow-through, degrees (+ = swept back) */
  sway?: number;
  /** [near hand A, far hand B] */
  hands?: [Hand, Hand];
  /** glasses: two round frames; hat: a bowler with a red band (a new look for a second character) */
  glasses?: boolean;
  hat?: boolean;
  /** 'far' = only the far arm (draw it BEFORE a desk), 'body' = everything but the far arm (draw it after) */
  part?: 'all' | 'far' | 'body';
  behind?: (j: Joints) => React.ReactNode; front?: (j: Joints) => React.ReactNode;
};

export const Stick: React.FC<StickProps> = ({pose, f = 1, s = 1, face = FACE.neutral, look, hair = true, feet = true, seed = 'steve', lw, blink = 0, sway = 0, hands, glasses, hat, part = 'all', behind, front}) => {
  const v = useBoil();
  const j = solve(pose, f, s);
  const w = lw ?? LW * Math.min(2.2, Math.max(0.8, Math.sqrt(s))); // close-ups get a heavier line, never s times heavier
  const R = DIM.head * s;
  const J = (p: P, k: string): P => add(p, wob(`${seed}.${k}`, v));
  const chain = (pts: [P, string][]) => {
    const q = pts.map(([p, k]) => J(p, k));
    let d = `M${pt(q[0])}`;
    for (let i = 1; i < q.length; i++) d += ` Q${pt(add(lerpP(q[i - 1], q[i], 0.5), wob(`${seed}.${pts[i][1]}.m`, v, 2.4)))} ${pt(q[i])}`;
    return d;
  };
  const up: P = [Math.sin((j.ang * Math.PI) / 180), -Math.cos((j.ang * Math.PI) / 180)];
  const chin: P = [j.head[0] - up[0] * R, j.head[1] - up[1] * R];
  const neck = J(j.neck, 'neck');
  const torso = `M${pt(J(j.hip, 'hip'))} Q${pt(add(j.spine, wob(`${seed}.sp`, v, 2.4)))} ${pt(neck)} L${pt(J(chin, 'chin'))}`;
  const leg = (k: 'A' | 'B') => chain([[j.hip, 'hip'], [j[`k${k}`], `k${k}`], [j[`n${k}`], `n${k}`], ...(feet ? [[j[`t${k}`], `t${k}`] as [P, string]] : [])]);
  const arm = (k: 'A' | 'B') => chain([[j.sh, 'sh'], [j[`e${k}`], `e${k}`], [j[`h${k}`], `h${k}`]]);
  const line = {fill: 'none', stroke: C.ink, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

  // ---- hands: short strokes from the wrist along the forearm
  const hs = Math.min(s, 1.5 * Math.sqrt(s)); // hands grow slower than the figure in close-ups
  const hand = (k: 'A' | 'B', kind: Hand) => {
    if (kind === 'none') return null;
    const e = J(j[`e${k}`], `e${k}`), h = J(j[`h${k}`], `h${k}`);
    const L0 = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, dx = (h[0] - e[0]) / L0, dy = (h[1] - e[1]) / L0;
    const ray = (deg: number, len: number) => {
      const a = (deg * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
      return `M${pt(h)} L${pt([h[0] + (dx * c - dy * sn) * len, h[1] + (dx * sn + dy * c) * len])}`;
    };
    if (kind === 'fist') return <circle key={k} cx={h[0] + dx * 3 * hs} cy={h[1] + dy * 3 * hs} r={Math.max(5, 7 * hs)} fill={C.ink} />;
    if (kind === 'point') return <path key={k} d={ray(0, 15 * hs)} {...line} strokeWidth={w * 0.8} />;
    return <path key={k} d={[ray(-40, 11 * hs), ray(0, 13 * hs), ray(40, 11 * hs)].join(' ')} {...line} strokeWidth={w * 0.72} />;
  };
  const [hA, hB] = hands ?? ['none', 'none'];

  if (part === 'far')
    return (
      <g>
        <path d={arm('B')} {...line} />
        {hand('B', hB)}
      </g>
    );
  return (
    <g>
      {behind?.(j)}
      {part === 'all' ? <path d={arm('B')} {...line} /> : null}
      {part === 'all' ? hand('B', hB) : null}
      <path d={leg('B')} {...line} />
      <path d={torso} {...line} />
      <path d={leg('A')} {...line} />
      <path d={rough(ellipse(j.head[0], j.head[1], R, R, 32, -Math.PI / 2), `${seed}.head`, v, {smooth: true, closed: true, step: Math.max(20, R * 0.75)})} fill={C.paper} stroke={C.ink} strokeWidth={w} />
      <g transform={`translate(${f2(j.head[0])} ${f2(j.head[1])}) rotate(${f2(j.ang)}) scale(${f} 1)`}>
        <FaceDraw face={face} look={look ?? face.look ?? 0} R={R} w={w} hair={hair && !hat} seed={seed} v={v} blink={blink} sway={sway} glasses={glasses} hat={hat} />
      </g>
      <path d={arm('A')} {...line} />
      {hand('A', hA)}
      {front?.(j)}
    </g>
  );
};

/** The face in head space (x+ = the side the figure faces, origin = head centre). */
const FaceDraw: React.FC<{face: Face; look: number; R: number; w: number; hair: boolean; seed: string; v: number; blink: number; sway: number; glasses?: boolean; hat?: boolean}> = ({face, look, R, w, hair, seed, v, blink, sway, glasses, hat}) => {
  const fw = Math.max(3.5, w * 0.62);
  const stroke = {fill: 'none', stroke: C.ink, strokeWidth: fw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const fx = look * 0.36 * R, fy = (face.lookY ?? 0) * 0.18 * R, ey = fy - 0.1 * R, mx = fx, my = fy + 0.34 * R;
  const eyes = [fx - 0.2 * R, fx + 0.2 * R];
  const J = (x: number, y: number, k: string): string => pt(add([x, y], wob(`${seed}.f.${k}`, v, 0.5)));
  const shut = blink > 0.62; // a closed eye is a short line
  const eye = (ex: number, i: number) => {
    if (shut && face.eyes !== 'x' && face.eyes !== 'spiral' && face.eyes !== 'happy')
      return <path key={i} d={`M${pt([ex - 0.13 * R, ey + 0.02 * R])} Q${pt([ex, ey + 0.07 * R])} ${pt([ex + 0.13 * R, ey + 0.02 * R])}`} {...stroke} strokeWidth={fw * 0.85} />;
    const sq = 1 - 0.7 * blink;
    switch (face.eyes) {
      case 'wide':
        return <g key={i}><ellipse cx={ex} cy={ey - 0.04 * R} rx={0.25 * R} ry={0.25 * R * sq} fill={C.paper} stroke={C.ink} strokeWidth={fw * 0.8} /><circle cx={ex + 0.07 * R * Math.max(-1, Math.min(1, look * 2))} cy={ey - 0.02 * R} r={0.085 * R * Math.min(1, sq * 1.2)} fill={C.ink} /></g>;
      case 'happy':
        return <path key={i} d={`M${J(ex - 0.12 * R, ey + 0.04 * R, `e${i}a`)} Q${pt([ex, ey - 0.15 * R])} ${J(ex + 0.12 * R, ey + 0.04 * R, `e${i}b`)}`} {...stroke} />;
      case 'x':
        return <path key={i} d={`M${pt([ex - 0.1 * R, ey - 0.1 * R])} L${pt([ex + 0.1 * R, ey + 0.1 * R])} M${pt([ex + 0.1 * R, ey - 0.1 * R])} L${pt([ex - 0.1 * R, ey + 0.1 * R])}`} {...stroke} />;
      case 'half': // a closed lid over the lower half of the pupil
        return <g key={i}><path d={`M${pt([ex - 0.13 * R, ey])} A${f2(0.13 * R)} ${f2(0.13 * R * sq)} 0 0 0 ${pt([ex + 0.13 * R, ey])} Z`} fill={C.ink} /><path d={`M${pt([ex - 0.17 * R, ey])} L${pt([ex + 0.17 * R, ey])}`} {...stroke} strokeWidth={fw * 0.8} /></g>;
      case 'spiral': {
        const pts = Array.from({length: 22}, (_, k) => pt([ex + Math.cos((k / 21) * Math.PI * 3.4) * (0.03 + (k / 21) * 0.13) * R, ey + Math.sin((k / 21) * Math.PI * 3.4) * (0.03 + (k / 21) * 0.13) * R]));
        return <path key={i} d={`M${pts.join(' L')}`} {...stroke} strokeWidth={fw * 0.7} />;
      }
      default: {
        const r = Math.max(3.6, 0.135 * R);
        return <ellipse key={i} cx={ex} cy={ey} rx={r * (1 + 0.15 * blink)} ry={r * sq} fill={C.ink} />;
      }
    }
  };
  const brow = (ex: number, i: number) => {
    const sg = i === 0 ? -1 : 1;
    if (face.brows === 'worry') return <path key={`b${i}`} d={`M${pt([ex + sg * 0.15 * R, ey - 0.2 * R])} L${pt([ex - sg * 0.12 * R, ey - 0.31 * R])}`} {...stroke} strokeWidth={fw * 0.8} />;
    if (face.brows === 'angry') return <path key={`b${i}`} d={`M${pt([ex + sg * 0.15 * R, ey - 0.31 * R])} L${pt([ex - sg * 0.12 * R, ey - 0.19 * R])}`} {...stroke} strokeWidth={fw * 0.8} />;
    if (face.brows === 'up') return <path key={`b${i}`} d={`M${pt([ex - 0.14 * R, ey - 0.36 * R])} Q${pt([ex, ey - 0.46 * R])} ${pt([ex + 0.14 * R, ey - 0.36 * R])}`} {...stroke} strokeWidth={fw * 0.8} />;
    return null;
  };
  let mouth: React.ReactNode = null;
  switch (face.mouth) {
    case 'smile':
      mouth = <path d={`M${J(mx - 0.19 * R, my - 0.04 * R, 'm1')} Q${pt([mx, my + 0.16 * R])} ${J(mx + 0.19 * R, my - 0.04 * R, 'm2')}`} {...stroke} />;
      break;
    case 'grin':
      mouth = <path d={`M${pt([mx - 0.22 * R, my - 0.06 * R])} Q${pt([mx, my + 0.4 * R])} ${pt([mx + 0.22 * R, my - 0.06 * R])} Z`} fill={C.ink} stroke={C.ink} strokeWidth={fw * 0.6} strokeLinejoin="round" />;
      break;
    case 'open':
      mouth = <path d={`M${pt([mx - 0.15 * R, my - 0.04 * R])} Q${pt([mx, my - 0.1 * R])} ${pt([mx + 0.15 * R, my - 0.04 * R])} Q${pt([mx + 0.12 * R, my + 0.22 * R])} ${pt([mx, my + 0.22 * R])} Q${pt([mx - 0.12 * R, my + 0.22 * R])} ${pt([mx - 0.15 * R, my - 0.04 * R])} Z`} fill={C.ink} stroke={C.ink} strokeWidth={fw * 0.5} strokeLinejoin="round" />;
      break;
    case 'o':
      mouth = <ellipse cx={mx} cy={my + 0.02 * R} rx={0.08 * R} ry={0.11 * R} fill={C.ink} />;
      break;
    case 'frown':
      mouth = <path d={`M${J(mx - 0.17 * R, my + 0.07 * R, 'm1')} Q${pt([mx, my - 0.1 * R])} ${J(mx + 0.17 * R, my + 0.07 * R, 'm2')}`} {...stroke} />;
      break;
    case 'wavy': {
      const pts = Array.from({length: 13}, (_, k) => pt([mx - 0.21 * R + (k / 12) * 0.42 * R, my + Math.sin((k / 12) * Math.PI * 4) * 0.045 * R]));
      mouth = <path d={`M${pts.join(' L')}`} {...stroke} strokeWidth={fw * 0.85} />;
      break;
    }
    default:
      mouth = <path d={`M${J(mx - 0.17 * R, my, 'm1')} L${J(mx + 0.17 * R, my, 'm2')}`} {...stroke} />;
  }
  // hair tuft: three strokes from the crown, swept back in profile, fanned out from the front; sway = follow-through
  const tuft = hair
    ? [-0.22, 0, 0.22].map((dx, i) => {
        const bx = dx * R + fx * 0.35, by = -Math.sqrt(Math.max(0, R * R - bx * bx)) + 0.06 * R;
        const fan = (i - 1) * 0.42, sweep = -0.42;
        const lean = fan * (1 - Math.abs(look)) + sweep * Math.abs(look) - (sway * Math.PI) / 180;
        const tip: P = [bx + lean * R * 0.55, by - 0.42 * R + Math.abs(lean) * 0.08 * R];
        const ctl: P = [bx + lean * R * 0.12, by - 0.3 * R];
        return <path key={`h${i}`} d={`M${pt([bx, by])} Q${pt(ctl)} ${J(tip[0], tip[1], `h${i}`)}`} {...stroke} strokeWidth={fw * 0.95} />;
      })
    : null;
  const specs = glasses ? (
    <g>
      {eyes.map((ex, i) => <circle key={i} cx={ex} cy={ey} r={0.19 * R} fill="none" stroke={C.ink} strokeWidth={fw * 0.75} />)}
      <path d={`M${pt([eyes[0] + 0.19 * R, ey])} Q${pt([fx, ey - 0.06 * R])} ${pt([eyes[1] - 0.19 * R, ey])}`} {...stroke} strokeWidth={fw * 0.7} />
    </g>
  ) : null;
  // a bowler hat sitting on the crown: a solid ink dome, a red band, a brim that turns with the head
  const bowler = hat ? (
    <g transform={`translate(${f2(look * 0.1 * R)} 0)`}>
      <path d={`M${pt([-0.74 * R, -0.66 * R])} C${pt([-0.74 * R, -1.62 * R])} ${pt([0.74 * R, -1.62 * R])} ${pt([0.74 * R, -0.66 * R])} Z`} fill={C.ink} stroke={C.ink} strokeWidth={fw * 0.6} strokeLinejoin="round" />
      <path d={`M${pt([-0.73 * R, -0.8 * R])} L${pt([0.73 * R, -0.8 * R])}`} stroke={C.red} strokeWidth={Math.max(4, 0.15 * R)} strokeLinecap="butt" />
      <path d={`M${pt([-1.22 * R, -0.6 * R])} Q${pt([0, -0.74 * R])} ${pt([1.22 * R, -0.6 * R])}`} {...stroke} strokeWidth={fw * 1.15} />
    </g>
  ) : null;
  const sweat = face.sweat !== undefined ? (
    <g transform={`translate(${f2(-0.98 * R)} ${f2(-0.28 * R + face.sweat * 0.62 * R)})`}>
      <path d={`M0,${f2(-0.24 * R)} C${f2(0.15 * R)},${f2(-0.02 * R)} ${f2(0.15 * R)},${f2(0.13 * R)} 0,${f2(0.13 * R)} C${f2(-0.15 * R)},${f2(0.13 * R)} ${f2(-0.15 * R)},${f2(-0.02 * R)} 0,${f2(-0.24 * R)} Z`} fill={C.blue} stroke={C.ink} strokeWidth={fw * 0.55} strokeLinejoin="round" />
    </g>
  ) : null;
  return (
    <>
      {tuft}
      {eyes.map(eye)}
      {specs}
      {eyes.map(brow)}
      {mouth}
      {bowler}
      {sweat}
    </>
  );
};
```
#### `kit/Ink.tsx`
```tsx
// Hand-drawn props and marks: any boiling line or shape, draw-on strokes, arrows, scribbles, scribble underlines.
import {evolvePath} from '@remotion/paths';
import React from 'react';
import {add, lerpP, type P, rough, useBoil} from './boil';
import {C, clamp01, EASE, LW} from './theme';

export type InkProps = {
  pts: P[]; seed: string; closed?: boolean; smooth?: boolean; step?: number; amp?: number;
  w?: number; color?: string; fill?: string; p?: number; opacity?: number;
};
/** A boiling line or shape. p < 1 draws it on along its path (the fill appears once it is complete). */
export const Ink: React.FC<InkProps> = ({pts, seed, closed, smooth, step, amp, w = LW, color = C.ink, fill, p = 1, opacity}) => {
  const v = useBoil();
  if (p <= 0) return null;
  const d = rough(pts, seed, v, {closed, smooth, step, amp});
  const ev = p < 1 ? evolvePath(p, d) : null;
  return (
    <path d={d} fill={p >= 1 && fill ? fill : 'none'} stroke={w > 0 ? color : 'none'} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray={ev?.strokeDasharray} strokeDashoffset={ev?.strokeDashoffset} opacity={opacity} />
  );
};

/** Points along a quadratic curve a -> b that bows `bend` px to the side (for arrows and swooshes). */
export const bowPts = (a: P, b: P, bend = 0, n = 14): P[] => {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  const c = add(lerpP(a, b, 0.5), [(-dy / len) * bend * 2, (dx / len) * bend * 2]);
  return Array.from({length: n + 1}, (_, i) => {
    const u = i / n;
    return [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]];
  });
};

/** A hand-drawn arrow a -> b. Draws on with p: the shaft in the first 75 %, then the two head strokes. */
export const Arrow: React.FC<{a: P; b: P; bend?: number; seed: string; p?: number; w?: number; color?: string; head?: number}> = ({a, b, bend = 0, seed, p = 1, w = LW * 0.8, color = C.ink, head = 26}) => {
  const pts = bowPts(a, b, bend);
  const e = pts[pts.length - 1], q = pts[pts.length - 3], ang = Math.atan2(e[1] - q[1], e[0] - q[0]);
  const wing = (s: number): P[] => [e, [e[0] - Math.cos(ang + s * 0.5) * head, e[1] - Math.sin(ang + s * 0.5) * head]];
  const ph = clamp01((p - 0.75) / 0.25);
  return (
    <g>
      <Ink pts={pts} seed={seed} smooth step={30} p={clamp01(p / 0.75)} w={w} color={color} />
      <Ink pts={wing(1)} seed={`${seed}.h1`} p={ph} w={w} color={color} step={60} />
      <Ink pts={wing(-1)} seed={`${seed}.h2`} p={ph} w={w} color={color} step={60} />
    </g>
  );
};

/** A tangled scribble (a mind in a knot) inside a w x h box: a seeded looping line, smooth and dense. */
export const tangle = (cx: number, cy: number, w: number, h: number, turns = 9, n = 220): P[] =>
  Array.from({length: n}, (_, i) => {
    const t = (i / (n - 1)) * Math.PI * 2 * turns * 0.25;
    const x = 0.62 * Math.sin(3.1 * t + 0.4) + 0.38 * Math.sin(7.3 * t + 1.9);
    const y = 0.6 * Math.cos(2.3 * t + 0.2) + 0.4 * Math.sin(5.9 * t + 2.7);
    return [cx + (x * w) / 2, cy + (y * h) / 2];
  });

/** The scribble underline under a punch word: a fast stroke to the right, a tight turn, back under the first half. */
export const underlinePts = (x0: number, x1: number, y: number): P[] => {
  const L = x1 - x0;
  return [[x0, y + 3], [x0 + L * 0.5, y - 2], [x1, y - 3], [x1 - L * 0.06, y + 7], [x0 + L * 0.55, y + 10], [x0 + L * 0.18, y + 13]];
};

/** Draw-on progress for a stroke that takes `len` frames from `at` (in-out, like a real hand). */
export const drawP = (t: number, at: number, len: number) => EASE.inOut(clamp01((t - at) / Math.max(1, len)));
```
#### `kit/Type.tsx`
```tsx
// Text the stickman way: punch words are WRITTEN ON left to right like a marker stroke (a soft-edged wipe, the letters
// never move), then their scribble underline draws; captions build word by word (each word fades in, 0.12 s apart).
import {measureText} from '@remotion/layout-utils';
import React, {useId} from 'react';
import {drawP, Ink, underlinePts} from './Ink';
import {C, clamp01, EASE, HAND, LW, MARKER} from './theme';

/** Measured width (call only after useFontsReady() is true). */
export const textW = (text: string, font: string, size: number) => measureText({text, fontFamily: font, fontSize: size, fontWeight: '400'}).width;
const T = {textRendering: 'geometricPrecision' as const, style: {whiteSpace: 'pre' as const}};
const visible = (t: number, at: number, out?: number) => t >= at && (out === undefined || t < out);
const cleanId = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, '');

/** Frames a marker takes to write a word of this many letters. */
export const writeLen = (text: string) => Math.round(Math.min(18, Math.max(9, 4 + text.length * 1.3)));

/**
 * A punch word (Permanent Marker). Written on from `at` (left to right, soft edge, `len` frames), then its scribble
 * underline draws in 0.25 s. x = centre, y = baseline. It leaves at `out` (wiped off left to right in 8 frames).
 */
export const Punch: React.FC<{
  text: string; x: number; y: number; size: number; t: number; at: number; out?: number; color?: string;
  line?: string | null; lineAt?: number; seed?: string; len?: number;
}> = ({text, x, y, size, t, at, out, color = C.ink, line = null, lineAt, seed, len}) => {
  const uid = cleanId(useId());
  const off = out !== undefined ? clamp01((t - out) / 8) : 0;
  if (t < at || off >= 1) return null;
  const wd = textW(text, MARKER, size), L = len ?? writeLen(text);
  const p = EASE.soft(clamp01((t - at) / L));
  const F = size * 0.55, x0 = x - wd / 2 - 4, x1 = x + wd / 2 + 4;
  const edge = x0 - F + (x1 - x0 + F) * p; // white until the edge, then a soft fade to nothing over F px
  const gone = x0 - F + (x1 - x0 + F) * EASE.inOut(off); // leaving: the same wipe, from the left
  const masked = p < 1 || off > 0;
  const la = lineAt ?? L - 2;
  return (
    <g>
      {masked ? (
        <defs>
          <linearGradient id={`g${uid}`} gradientUnits="userSpaceOnUse" x1={off > 0 ? gone : edge} y1={0} x2={off > 0 ? gone + F : edge + F} y2={0}>
            <stop offset={0} stopColor={off > 0 ? '#000' : '#fff'} />
            <stop offset={1} stopColor={off > 0 ? '#fff' : '#000'} />
          </linearGradient>
          <mask id={`m${uid}`} maskUnits="userSpaceOnUse" x={x0 - F - 20} y={y - size * 1.3} width={x1 - x0 + 2 * F + 40} height={size * 1.9}>
            <rect x={x0 - F - 20} y={y - size * 1.3} width={x1 - x0 + 2 * F + 40} height={size * 1.9} fill={`url(#g${uid})`} />
          </mask>
        </defs>
      ) : null}
      <g mask={masked ? `url(#m${uid})` : undefined}>
        <text x={x} y={y} textAnchor="middle" fontFamily={MARKER} fontSize={size} fill={color} {...T}>
          {text}
        </text>
        {line ? (
          <Ink pts={underlinePts(x - wd / 2 - 6, x + wd / 2 + 8, y + size * 0.17)} seed={seed ?? `ul.${text}`} smooth step={34}
            p={drawP(t, at + la, 12)} w={LW * Math.min(1.3, Math.max(0.8, size / 130))} color={line} />
        ) : null}
      </g>
    </g>
  );
};

/**
 * A caption (Patrick Hand): its words fade in one by one (6 frames each, `stagger` apart). *word* = red. The whole line is
 * laid out from the first frame (hidden words keep their place), so it is centred exactly on x and never shifts.
 */
export const Caption: React.FC<{
  text: string; x: number; y: number; t: number; at: number; out?: number; size?: number; color?: string;
  accent?: string; stagger?: number; anchor?: 'start' | 'middle' | 'end'; font?: string;
}> = ({text, x, y, t, at, out, size = 56, color = C.ink, accent = C.red, stagger = 6, anchor = 'middle', font = HAND}) => {
  const fade = out !== undefined ? 1 - clamp01((t - out) / 8) : 1;
  if (t < at || fade <= 0) return null;
  const words = text.split(' ');
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={size} fill={color} opacity={fade < 1 ? EASE.inOut(fade) : undefined} {...T}>
      {words.map((w, i) => {
        const red = w.includes('*');
        return (
          <tspan key={i} fill={red ? accent : undefined} fillOpacity={EASE.out(clamp01((t - at - i * stagger) / 6))}>
            {w.replace(/\*/g, '') + (i < words.length - 1 ? ' ' : '')}
          </tspan>
        );
      })}
    </text>
  );
};

/** A plain label that fades in at `at` (6 frames) and out at `out`. */
export const Label: React.FC<{text: string; x: number; y: number; t: number; at: number; out?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; font?: string}> = ({
  text, x, y, t, at, out, size = 48, color = C.ink, anchor = 'middle', font = HAND,
}) => {
  if (!visible(t, at, out !== undefined ? out + 8 : undefined)) return null;
  const op = EASE.out(clamp01((t - at) / 6)) * (out !== undefined ? 1 - clamp01((t - out) / 8) : 1);
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={size} fill={color} opacity={op} {...T}>
      {text}
    </text>
  );
};
```
#### `kit/Bubble.tsx`
```tsx
// Speech and thought bubbles: hand-drawn outlines merged with their tails; they grow out of the tail (speech) or their
// centre (thought) in 10 frames, a fast start and a soft landing, no overshoot.
import React from 'react';
import {ellipse, lerpP, type P, rough, useBoil} from './boil';
import {C, clamp01, EASE, LW} from './theme';

/** Bubble scale k frames after it appears (0.55 -> 1, eased out, never past 1). */
export const popScale = (k: number) => 0.55 + 0.45 * EASE.out(clamp01(k / 10));

const blob = (x: number, y: number, rx: number, ry: number): P[] =>
  Array.from({length: 44}, (_, i) => {
    const a = (i / 44) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    return [x + rx * Math.sign(c) * Math.pow(Math.abs(c), 0.62), y + ry * Math.sign(s) * Math.pow(Math.abs(s), 0.62)];
  });

/**
 * (x, y) = centre, w x h = size, tail = where it points (the speaker's mouth / head). Speech bubbles grow from the
 * tail tip, thought bubbles from their centre. Strokes are drawn first and fills on top, so the tail and the body (or
 * the cloud bumps) melt into one outline.
 */
export const Bubble: React.FC<{
  x: number; y: number; w: number; h: number; tail: P; t: number; at: number; out?: number;
  kind?: 'speech' | 'thought'; seed: string; children?: React.ReactNode;
}> = ({x, y, w, h, tail, t, at, out, kind = 'speech', seed, children}) => {
  const v = useBoil();
  const shrink = out !== undefined ? clamp01((t - out) / 8) : 0;
  if (t < at || shrink >= 1) return null;
  const sc = popScale(t - at) * (1 - 0.45 * EASE.in(shrink)), o: P = kind === 'speech' ? tail : [x, y];
  const op = EASE.out(clamp01((t - at) / 5)) * (1 - EASE.in(shrink));
  const sw = LW * 1.7; // half of it shows: the fill covers the inner half
  const shapes: string[] = [];
  if (kind === 'speech') {
    shapes.push(rough(blob(x, y, w / 2, h / 2), `${seed}.b`, v, {smooth: true, closed: true, step: 46}));
    const dx = tail[0] - x, dy = tail[1] - y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, base = Math.min(w, h) * 0.16;
    const root: P = [x + dx * 0.35, y + dy * 0.35];
    shapes.push(rough([[root[0] + nx * base, root[1] + ny * base], tail, [root[0] - nx * base, root[1] - ny * base]], `${seed}.t`, v, {closed: true, step: 40}));
  } else {
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.3, r = Math.min(w, h) * (0.24 + 0.05 * Math.sin(i * 2.7));
      shapes.push(rough(ellipse(x + Math.cos(a) * (w / 2 - r * 0.75), y + Math.sin(a) * (h / 2 - r * 0.75), r, r, 28), `${seed}.c${i}`, v, {smooth: true, closed: true, step: 28}));
    }
    shapes.push(rough(ellipse(x, y, w / 2 - Math.min(w, h) * 0.2, h / 2 - Math.min(w, h) * 0.2, 36), `${seed}.core`, v, {smooth: true, closed: true, step: 40}));
    // the trail of little thought circles towards the head
    [0.78, 0.9].forEach((u, i) => {
      const c = lerpP([x, y + h * 0.42], tail, u), r = Math.min(w, h) * (i ? 0.05 : 0.08);
      shapes.push(rough(ellipse(c[0], c[1], r, r, 16), `${seed}.d${i}`, v, {smooth: true, closed: true, step: 14}));
    });
  }
  return (
    <g transform={`translate(${o[0]} ${o[1]}) scale(${sc.toFixed(4)}) translate(${-o[0]} ${-o[1]})`} opacity={op < 1 ? op : undefined}>
      {shapes.map((d, i) => <path key={`s${i}`} d={d} fill="none" stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" />)}
      {shapes.map((d, i) => <path key={`f${i}`} d={d} fill={C.paper} />)}
      {children}
    </g>
  );
};
```
#### `kit/Camera.tsx`
```tsx
// The shot camera. Shots change with HARD CUTS. A hold is perfectly STILL (a slow drift makes lines and text shimmer);
// the camera only moves on purpose: an eased creep (moves) or a comedic zoom punch (x1.15 in 10 frames, a fast start
// and a soft landing, no overshoot), and it stays in until the next cut.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp01, EASE} from './theme';

export type ZoomPunch = {at: number; to?: number; len?: number; x?: number; y?: number};
export const punchScale = (t: number, p: ZoomPunch) => 1 + ((p.to ?? 1.15) - 1) * EASE.snap(clamp01((t - p.at) / (p.len ?? 10)));
/** A deliberate camera move: from frame `at`, over `len` frames, scale by `to` (eased in and out), then hold. */
export type CamMove = {at: number; len: number; to: number; x?: number; y?: number};
export const moveScale = (t: number, m: CamMove) => 1 + (m.to - 1) * EASE.inOut(clamp01((t - m.at) / Math.max(1, m.len)));

/** t = frames since the shot began; (x, y) = what moves and punches close in on. */
export const Camera: React.FC<{t: number; dur?: number; x: number; y: number; moves?: CamMove[]; punches?: ZoomPunch[]; children: React.ReactNode}> = ({
  t, x, y, moves = [], punches = [], children,
}) => {
  const layers = [...moves.map((m) => ({k: moveScale(t, m), x: m.x ?? x, y: m.y ?? y})), ...punches.map((p) => ({k: punchScale(t, p), x: p.x ?? x, y: p.y ?? y}))];
  return layers.reduceRight<React.ReactNode>(
    (acc, l, i) => (
      <AbsoluteFill key={i} style={{transformOrigin: `${l.x}px ${l.y}px`, transform: `scale(${l.k.toFixed(5)})`}}>
        {acc}
      </AbsoluteFill>
    ),
    <AbsoluteFill>{children}</AbsoluteFill>,
  ) as React.ReactElement;
};

/** A full-frame SVG drawing surface (1920 x 1080 user units). */
export const Sheet: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {children}
  </svg>
);
```
#### `kit/Paper.tsx`
```tsx
// A faint paper tooth over the whole frame, so the white page reads as real drawing paper, not screen white. Painted
// ONCE on a canvas (seamless 512 px tile: per-pixel tooth, 3 px grain, soft 40 px formation clouds, rare specks and a
// few short fibres), then multiplied over everything: ink stays pure black, the page stays white, just never flat.
import React from 'react';

let tile = '';
const rng = (seed: number) => () => {
  let t = Math.imul((seed = (seed + 0x6d2b79f5) | 0) ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** Periodic value noise in [-1, 1], wrapping at `size` (so the tile repeats without seams). */
const noise = (r: () => number, size: number, cell: number) => {
  const n = size / cell, v = Array.from({length: n * n}, () => r() * 2 - 1), at = (i: number, j: number) => v[((j + n) % n) * n + ((i + n) % n)];
  const s = (u: number) => u * u * (3 - 2 * u);
  return (x: number, y: number) => {
    const fx = x / cell, fy = y / cell, i = Math.floor(fx), j = Math.floor(fy), u = s(fx - i), w = s(fy - j);
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - w) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * w;
  };
};
const paperTooth = () => {
  if (tile || typeof document === 'undefined') return tile;
  const S = 512, r = rng(907);
  const cv = Object.assign(document.createElement('canvas'), {width: S, height: S});
  const g = cv.getContext('2d');
  if (!g) return '';
  const grain = noise(r, S, 4), cloud = noise(r, S, 64);
  const im = g.createImageData(S, S), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const x = (i / 4) % S, y = Math.floor(i / 4 / S);
    const dark = 4.2 * r() + 2.6 * (grain(x, y) * 0.5 + 0.5) + 3.4 * (cloud(x, y) * 0.5 + 0.5); // 0 .. ~10 levels
    d[i] = 255 - dark * 0.9;
    d[i + 1] = 255 - dark * 0.95;
    d[i + 2] = 255 - dark * 1.15; // a hair warmer in the darker tooth
    d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  // rare specks and short fibres, drawn on all 9 wrap positions so they cross the tile edges cleanly
  const marks: (() => void)[] = [];
  for (let k = 0; k < 26; k++) {
    const x = r() * S, y = r() * S, rad = 0.5 + r() * 0.8, a = 0.1 + r() * 0.12;
    marks.push(() => {
      g.fillStyle = `rgba(90,80,70,${a.toFixed(3)})`;
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.fill();
    });
  }
  for (let k = 0; k < 14; k++) {
    const x = r() * S, y = r() * S, ang = r() * Math.PI, len = 10 + r() * 22, bend = (r() - 0.5) * 8, a = 0.05 + r() * 0.05;
    marks.push(() => {
      g.strokeStyle = `rgba(110,100,90,${a.toFixed(3)})`;
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(ang) * len * 0.5 - Math.sin(ang) * bend, y + Math.sin(ang) * len * 0.5 + Math.cos(ang) * bend, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      g.stroke();
    });
  }
  [-S, 0, S].forEach((dx) =>
    [-S, 0, S].forEach((dy) => {
      g.save();
      g.translate(dx, dy);
      marks.forEach((m) => m());
      g.restore();
    }),
  );
  tile = cv.toDataURL('image/png');
  return tile;
};

/** Put it right before FilmGrain, straight inside the root (no transformed wrapper: it must multiply with the frame). */
export const PaperTooth: React.FC<{strength?: number}> = ({strength = 1}) => {
  const src = paperTooth();
  if (!src) return null;
  return (
    <div
      style={{position: 'absolute', inset: 0, backgroundImage: `url(${src})`, backgroundSize: '512px 512px', mixBlendMode: 'multiply', opacity: Math.min(0.999, strength), pointerEvents: 'none'}}
    />
  );
};
```
#### `kit/Grain.tsx`
```tsx
// A whisper of STATIC film grain over the whole frame, so the white reads as a print, never as flat screen white.
// Two noise layers baked ONCE (canvas -> PNG): one lifts light specks (plus-lighter), one presses dark specks
// (difference). Never per-frame noise, never a CSS repeating gradient (it aliases into bands).
import React from 'react';
import {Img} from 'remotion';

const cache = new Map<number, string>();
/** One 1920x1080 layer of seeded gaussian grain (value = max(0, g * gain)), painted once and cached as a PNG. */
const grainLayer = (seed: number, gain: number) => {
  const key = seed * 1000 + gain;
  if (cache.has(key)) return cache.get(key) as string;
  if (typeof document === 'undefined') return '';
  const c = Object.assign(document.createElement('canvas'), {width: 1920, height: 1080});
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(1920, 1080), d = img.data;
  let s = seed >>> 0;
  const rnd = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < d.length; i += 4) {
    const g = Math.sqrt(-2 * Math.log(Math.max(1e-9, rnd()))) * Math.cos(2 * Math.PI * rnd());
    d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.round(g * gain - 0.15));
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  cache.set(key, c.toDataURL('image/png'));
  return cache.get(key) as string;
};

/** Put it LAST, straight inside the root (no wrapper with opacity or transform: it must blend with the frame). */
export const FilmGrain: React.FC<{strength?: number}> = ({strength = 0.42}) => {
  const pos = grainLayer(1187, 6); // light specks: they show on the ink
  const neg = grainLayer(2963, 9); // dark specks: they show on the white
  if (!pos || !neg) return null;
  const st: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(0.999, strength), pointerEvents: 'none'};
  return (
    <>
      <Img src={pos} style={{...st, mixBlendMode: 'plus-lighter'}} />
      <Img src={neg} style={{...st, mixBlendMode: 'difference'}} />
    </>
  );
};
```

## Example scenes
Shared scene props, stands and the turn on the spot, the opening (Steve walks in on the real walk, settles, turns to us
in one move, waves; the title is written on above him) and the ominous close-up (three dots, a blink, then the take with
the zoom punch). Copy their patterns.
#### `kit/../scenes/common.ts`
```ts
// Shared scene props and Steve's base poses (all with planted feet: the legs are solved onto fixed ankle points), the
// solid turn on the spot (profile <-> front, no swap drawing) and life on a hold (weight shift + blinks, no drift).
import {lerpP, type P} from '../kit/boil';
import {DIM, idle, lerpPose, plant, pose, type Pose, standY} from '../kit/rig';
import type {Face, Hand} from '../kit/Stick';
import {mix} from '../kit/theme';

export type SceneProps = {t: number; dur: number; cx: number; webcam: boolean};
export const GROUND = 900; // ankle line of the wide shots

/** A drawing of Steve: the pose, which way he faces, the face, where he looks, blink, hair sway, hands. */
export type Drawing = {pose: Pose; f: 1 | -1; face: Face; look: number; blink?: number; sway?: number; hands?: [Hand, Hand]};

/** Profile, facing f, feet planted at x +- 8 (front foot = A). */
export const sideStand = (x: number, ground = GROUND, s = 1, extra: Partial<Pose> = {}, f: 1 | -1 = 1): Pose => {
  const p = pose({x, y: standY(ground, s, 8 * s), aS: -4, aE: 12, bS: 5, bE: 14, ...extra});
  return plant(p, [x + 8 * s * f, ground], [x - 8 * s * f, ground], f, s);
};
/** Facing the camera: feet planted at x +- spread, knees pointing outward, toes out. */
export const frontStand = (x: number, ground = GROUND, s = 1, extra: Partial<Pose> = {}, spread = 22): Pose => {
  const p = pose({x, y: standY(ground, s, spread * s), aS: 13, aE: -9, bS: -13, bE: 9, aF: 0, bF: 180, ...extra});
  return plant(p, [x + spread * s, ground], [x - spread * s, ground], 1, s, 1, -1);
};
/** Re-plant a pose's feet on fixed ankle points (after blending upper-body keys). */
export const feetOn = (p: Pose, a: P, b: P, s = 1, f: 1 | -1 = 1, front = false): Pose => plant(p, a, b, f, s, 1, front ? -1 : 1);
/** A front stand with life on it: a slow weight shift (the feet stay on their spots, the knees take it). */
export const frontIdle = (p: Pose, t: number, ground: number, s: number, spread: number, seed = 0, amp = 1.6): Pose => {
  const q = idle(p, t, seed, amp);
  return plant(q, [p.x + spread * s, ground], [p.x - spread * s, ground], 1, s, 1, -1);
};

/**
 * Turn on the spot between a profile stand (u = 0, facing right, feet `sideA` / `sideB`) and a front stand (u = 1, feet
 * `frontA` / `frontB`). One continuous move, no in-between swap: the poses blend, the far foot shrinks to "pointing at
 * the camera" and flips round, the feet pivot on their spots, the hip rises to straight legs at the middle (so the
 * far knee can change sides unseen), and the face comes round (look 0.75 -> 0). u should already be eased.
 */
export const turnOnSpot = (side: Pose, front: Pose, u: number, ground: number, s: number, sideA: P, sideB: P, frontA: P, frontB: P): {pose: Pose; look: number} => {
  const p = lerpPose(side, front, u);
  const a = lerpP(sideA, frontA, u), b = lerpP(sideB, frontB, u); // the feet pivot on the spot
  const spread = Math.abs(a[0] - b[0]) / 2, leg = (DIM.thigh + DIM.shin) * s;
  const yTop = ground - Math.sqrt(Math.max(0, leg * leg - spread * spread));
  const y = mix(p.y, yTop, Math.sin(Math.PI * u) ** 2);
  const q: Pose = {...p, y, aF: 0, aFl: 1, bF: u < 0.5 ? 0 : 180, bFl: Math.abs(1 - 2 * u)};
  return {pose: plant(q, a, b, 1, s, 1, u < 0.5 ? 1 : -1), look: 0.75 * (1 - u)};
};
```
#### `kit/../scenes/Open.tsx`
```tsx
// open: an empty page. Steve walks in from the left on a real walk (contact, down, passing, up: planted feet, hip bob,
// arms on a lagging swing), slows into the centre, settles (knees give, upper body and hair carry on a little), turns to
// camera in one move and waves (a small dip first). The title is written on above him while he walks.
import React from 'react';
import {Camera, Sheet} from '../kit/Camera';
import {anklesOf, plant, type Pose, track, walk, walkEnd, type Walk} from '../kit/rig';
import {FACE, Shadow, Stick} from '../kit/Stick';
import {blinkAt, bump, C, clamp01, EASE, prog} from '../kit/theme';
import {Caption, Punch} from '../kit/Type';
import {type Drawing, frontIdle, frontStand, type SceneProps, turnOnSpot} from './common';

export const OPEN_S = 1.35; // Steve's scale in the wide shots
export const OPEN_G = 956; // ankle line of the wide shots
const SPREAD = 20; // front stand: feet at +-20 (x scale)
/** From far off-screen left to the centre: 8 steps of 0.36 s (the first ones happen off-screen, so he enters at speed). */
export const openWalk = (cx: number): Walk => ({t0: 2, steps: 8, dur: 18, x0: -220, x1: cx, ground: OPEN_G, s: OPEN_S, lead: 'b'});

const steveAt = (t: number, cx: number): Drawing => {
  const s = OPEN_S, G = OPEN_G, wk = openWalk(cx), end = walkEnd(wk); // end = 146
  const turn0 = end + 8, turn1 = end + 26, w0 = turn1 + 6, w1 = w0 + 30;
  const blink = Math.max(blinkAt(t, 3), bump(t, turn0 + 5, 9) ** 1.5);
  // ---- walking in, then the settle
  const fin = walk(end, wk).pose;
  const [fa, fb] = anklesOf(fin, 1, s);
  const settled = (u: number): Pose => {
    const k = bump(u, end - 2, 14), k2 = bump(u, end, 18);
    const p: Pose = {...fin, y: fin.y + 2.6 * s * k, lean: fin.lean + 3 * k, aS: fin.aS + 9 * k2, aE: fin.aE + 8 * k2, bS: fin.bS + 5 * k2, bE: fin.bE + 6 * k2};
    return plant(p, fa, fb, 1, s);
  };
  if (t < turn0) {
    if (t <= end) {
      const w = walk(t, wk);
      return {pose: w.pose, f: 1, face: FACE.neutral, look: 0.75, blink, sway: w.sway};
    }
    return {pose: settled(t), f: 1, face: FACE.neutral, look: 0.75, blink, sway: -9 * bump(t, end - 2, 18)};
  }
  // ---- the turn to camera (one continuous move: no in-between drawing)
  const F = frontStand(cx, G, s, {}, SPREAD);
  const fA: [number, number] = [cx + SPREAD * s, G], fB: [number, number] = [cx - SPREAD * s, G];
  if (t < turn1) {
    const u = EASE.inOut(clamp01((t - turn0) / (turn1 - turn0)));
    const r = turnOnSpot(settled(t), F, u, G, s, fa, fb, fA, fB);
    return {pose: r.pose, f: 1, face: u > 0.4 ? FACE.happy : FACE.neutral, look: r.look, blink, sway: 4 * Math.sin(Math.PI * u)};
  }
  // ---- the wave: a small dip, the elbow leads the arm up (the forearm trails, already pointing up), the forearm waves
  // twice (eased in and out), and the arm comes back down forearm last
  const ANT: Pose = {...F, aS: 6, aE: -16, tilt: 1};
  const RISE: Pose = {...F, aS: 72, aE: 80, tilt: 4, lean: 1};
  const UP: Pose = {...F, aS: 118, aE: 32, tilt: 6, lean: 1.5};
  const DROP: Pose = {...F, aS: 64, aE: 52, tilt: 2, lean: 0.5};
  let p = track(t, [
    {t: turn1, p: F},
    {t: w0, p: ANT},
    {t: w0 + 5, p: RISE},
    {t: w0 + 10, p: UP},
    {t: w1, p: UP},
    {t: w1 + 6, p: DROP},
    {t: w1 + 14, p: F},
  ]);
  const env = prog(t, w0 + 6, 6) * (1 - prog(t, w1 - 6, 6));
  p = {...p, aE: p.aE + 22 * env * Math.sin(((t - (w0 + 6)) / 12) * Math.PI * 2)};
  p = frontIdle(p, t - turn1, G, s, SPREAD, 2, 1.2);
  const waving = t >= w0 + 4 && t < w1 + 8;
  return {pose: p, f: 1, face: waving ? {...FACE.happy, eyes: 'happy'} : FACE.happy, look: 0, blink: waving ? 0 : blink, hands: waving ? ['open', 'none'] : undefined, sway: 0};
};

export const Open: React.FC<SceneProps> = ({t, dur, cx}) => {
  const d = steveAt(t, cx);
  const T1 = Math.round(dur * 0.41); // the title is written on (92 at 4.5 s)
  return (
    <Camera t={t} dur={dur} x={cx} y={560}>
      <Sheet>
        <Shadow x={d.pose.x} ground={OPEN_G} s={OPEN_S} />
        <Stick pose={d.pose} f={d.f} s={OPEN_S} face={d.face} look={d.look} blink={d.blink} sway={d.sway} hands={d.hands} />
        <Punch text="HOW TO BE" x={cx} y={184} size={68} t={t} at={T1} />
        <Punch text="PRODUCTIVE" x={cx} y={330} size={148} t={t} at={T1 + 10} line={C.red} seed="ul.open" />
        <Caption text="(a guide by someone who isn't)" x={cx} y={412} size={54} t={t} at={T1 + 34} />
      </Sheet>
    </Camera>
  );
};
```
#### `kit/../scenes/Punch.tsx`
```tsx
// punch: a still close-up of Steve. An ominous "..." appears dot by dot and his eyes slide over to it; he looks back at
// us, his shoulders drop (anticipation), and on the zoom punch his arms fly up (the forearms whip up a moment later),
// his hair flicks, shock lines burst out and DEADLINE: TODAY is written on in red. He gulps before the cut.
import React from 'react';
import {Easing} from 'remotion';
import {ellipse, type P} from '../kit/boil';
import {Camera, Sheet} from '../kit/Camera';
import {drawP, Ink} from '../kit/Ink';
import {pose, type Pose, track} from '../kit/rig';
import {FACE, type Face, Stick} from '../kit/Stick';
import {blinkAt, bump, C, clamp01, EASE, LW, mix, prog} from '../kit/theme';
import {Punch as Slam} from '../kit/Type';
import type {SceneProps} from './common';

const TAKE = Easing.bezier(0.45, 0, 0.25, 1); // the arms fly up: a quick, smooth raise (fastest in the middle, soft landing)

export const Punch: React.FC<SceneProps> = ({t, dur, cx}) => {
  const s = 4.2, hit = Math.round(dur * 0.373); // the zoom punch (56 at 3 s)
  const fx = cx - 300, fy = 540; // face centre
  const R = 34 * s;
  const hipY = fy + R + 8 * s + 118 * s;
  // ---- the arms: hanging -> shoulders drop (anticipation) -> arms fly up beside his head, hands open
  const REST: Pose = pose({x: fx, y: hipY, tilt: 3, aS: 17, aE: -6, bS: -17, bE: 6});
  const TUCK: Pose = {...REST, y: hipY + 10, tilt: 5, aS: 10, aE: -12, bS: -10, bE: 12};
  const UP: Pose = {...REST, y: hipY - 14, tilt: -2, aS: 150, aE: 20, bS: -150, bE: -20};
  const SET: Pose = {...UP, y: hipY - 8, tilt: 0, aS: 146, aE: 18, bS: -146, bE: -18};
  const keys = [
    {t: 0, p: REST},
    {t: hit - 9, p: REST},
    {t: hit - 1, p: TUCK},
    {t: hit + 9, p: UP, e: TAKE},
    {t: hit + 28, p: SET},
  ];
  const p0 = track(t, keys), lag = track(t - 2.5, keys); // the forearms trail the upper arms
  const breath = clamp01((t - hit - 30) / 20) * Math.sin(((t - hit - 30) / 64) * Math.PI * 2);
  const gulp = bump(t, dur - 28, 16);
  const p: Pose = {...p0, aE: lag.aE, bE: lag.bE, aS: p0.aS - 1.5 * breath, bS: p0.bS + 1.5 * breath, tilt: p0.tilt + 4 * gulp, y: p0.y + 3 * gulp};
  const shocked = t >= hit;
  // ---- the face: worried and still, eyes slide to the dots, back to us, a blink, then the shock
  const side = prog(t, 14, 9) * (1 - prog(t, 38, 9));
  const face: Face = shocked
    ? {...FACE.shock, mouth: t >= dur - 30 ? 'wavy' : 'o', sweat: clamp01((t - hit - 10) / 70)}
    : {eyes: 'dot', mouth: 'line', brows: 'worry', lookY: mix(0.1, 0.05, side)};
  const look = shocked ? 0 : mix(0.1, 0.62, side);
  const blink = shocked ? blinkAt(t, 5, 120) * (t > hit + 30 ? 1 : 0) : Math.max(bump(t, hit - 12, 8) ** 1.5, 0);
  const sway = 16 * bump(t, hit, 18);
  // ---- shock lines burst out from the head on the punch
  const lines = shocked
    ? [-160, -128, -98, -70, -40, -14, 194].map((a, i) => {
        const r0 = R * 1.3, r1 = R * (1.6 + 0.07 * (i % 2)), ang = (a * Math.PI) / 180;
        const k = EASE.out(clamp01((t - hit - (i % 3)) / 6));
        const pts: P[] = [[fx + Math.cos(ang) * r0, fy + Math.sin(ang) * r0], [fx + Math.cos(ang) * mix(r0, r1, k), fy + Math.sin(ang) * mix(r0, r1, k)]];
        return k > 0 ? <Ink key={i} pts={pts} seed={`pu.l${i}`} w={LW * 1.3} step={60} /> : null;
      })
    : null;
  const dots = !shocked
    ? [0, 1, 2].map((i) => {
        const at = Math.round(hit * (0.16 + i * 0.2));
        const k = EASE.out(clamp01((t - at) / 7));
        return k > 0 ? <Ink key={i} pts={ellipse(fx + R + 76 + i * 56, fy - 30, 12 * mix(0.4, 1, k), 12 * mix(0.4, 1, k), 12)} smooth closed seed={`pu.d${i}`} fill={C.ink} w={LW * 0.6} step={10} opacity={k} /> : null;
      })
    : null;
  const tx = cx + 330; // clear of his raised hand even after the punch (x1.15 about his face)
  return (
    <>
      <Camera t={t} dur={dur} x={fx} y={fy} punches={[{at: hit, to: 1.15, len: 10, x: fx, y: fy}]}>
        <Sheet>
          <Stick pose={p} s={s} face={face} look={look} blink={blink} sway={sway} lw={LW * 2} hands={t >= hit + 2 ? ['open', 'open'] : undefined} />
          {lines}
          {dots}
        </Sheet>
      </Camera>
      {/* the words sit outside the camera: they are written on crisply while the face punches in behind them */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0}}>
        <Slam text="DEADLINE:" x={tx} y={448} size={96} t={t} at={hit + 1} len={9} />
        <Slam text="TODAY" x={tx} y={652} size={200} t={t} at={hit + 7} len={11} color={C.red} line={C.ink} seed="pu.ul" />
      </svg>
    </>
  );
};
```

## Wiring a video (the skeleton)
```tsx
const BEATS = [{id: 'open', sec: 4.5}, {id: 'punch', sec: 3}, {id: 'chart', sec: 6}, {id: 'outro', sec: 4.5}];
export const MyVideo: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const ready = useFontsReady();
  const {cx} = getLayout(webcam);
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const scenes: Record<string, React.FC<SceneProps>> = {open: Open, punch: Punch, chart: MyChart, outro: MyOutro};
  return (
    <BoilCtx.Provider value={boilAt(frame)}>
      <AbsoluteFill style={{backgroundColor: C.paper, overflow: 'hidden'}}>
        {ready ? BEATS.map((b) => {
          const S = scenes[b.id];
          return (
            <Sequence key={b.id} from={T.start(b.id)} durationInFrames={T.dur(b.id)} layout="none">
              <S t={frame - T.start(b.id)} dur={T.dur(b.id)} cx={cx} webcam={webcam} />
            </Sequence>
          );
        }) : null}
        <PaperTooth strength={0.85} />
        <FilmGrain strength={0.42} />
      </AbsoluteFill>
    </BoilCtx.Provider>
  );
};
```
A scene gets `SceneProps` (`t` = frames since its beat began, `dur`, `cx`, `webcam`), wraps its drawing in
`<Camera t dur x y>` + `<Sheet>` (a 1920x1080 SVG), and keys every event to `t` or to a fraction of `dur` (so a beat can
be stretched 0.75x-1.5x). Pose with `track(t, keys)` (key poses, a repeated key = a hold) and `idle()` on holds.
Two beats that are one continuous shot (land -> celebrate -> walk off) go in ONE Sequence spanning both.

## Recipes
- **Title / open:** Steve walks in with `walk()` (8 steps of 18 frames, hip from off-screen to `cx`), settles (the
  hip dips, the arms swing on and come to rest), turns to us in one 18-frame `turnOnSpot` with a blink, then waves:
  the arm dips first (anticipation), the elbow leads it up, the open hand waves +-22 deg on a 12-frame cycle, the arm
  drops back. Title: a small Marker line (68 px) + the big word (148 px, red underline) + a Patrick Hand aside in
  brackets (54 px), each written on.
- **Caption beat:** a side-view figure sitting ON an office chair at a desk (`plant` the feet, `reach` the hands onto
  the keyboard, the far arm behind the desk); each hand types on its own seeded, uneven taps, faster as it gets worse;
  a glance at us with a nod; the laptop's tab strip fills up (12 -> 47). Two caption lines build word by word, the joke
  word in `*red*`. A thought bubble grows in 1.2 s in with a `tangle()` scribble drawing on. End the beat on a freeze
  (hands lift, he sits back, eyes to us).
- **Ominous zoom:** a close-up (s about 4.2, a still camera), three "..." dots grow in one by one while his eyes slide
  to them, a blink, then at ~37 % of the beat the take: a small tuck (anticipation), the arms fly up in 9 frames (the
  forearms trail), shock face (wide eyes, raised brows), shock lines grow out, a sweat drop, a zoom punch x1.15 (`punches` on the Camera), and the
  punch words are written on OUTSIDE the camera (so they stay crisp). He breathes on the hold; last 0.5 s: a gulp.
- **Diagram:** "FIG. 1: <NAME>" (Marker, ink underline) top-left; the figure big (s about 1.8) slouched (`bow`,
  `lean`, tilted head, tired eyes, a slow tired sway); 2-3 labels in Patrick Hand (64 px) with a red bracketed aside
  (52 px) and an `Arrow` (bend 20-26) to the body part, one every ~1 s; living details (steam over his head, a sip: the
  cup comes up, the eyes close, it goes down) and a story prop (empty takeaway cups at his feet).
- **Chart the figure rides:** axes draw on, ticks and labels (36 px), a real data series drawn on as a red spline
  (re-sampled every 6 px, the tip advances with a power curve). The figure pushes off with a crouch and rides the tip
  on a board (feet planted on the deck by IK, tangent from the line), sails off when the line crashes (the board flies
  on and falls away under gravity), hangs in mid-air and looks at the camera (16 frames), falls (gravity, k^2) tipping
  90 deg about the hip with speed lines, lands flat (a small zoom punch), the limbs flop and settle, a leg twitches;
  THEN the red annotation explains the crash.
- **Comparison (versus):** a hand-drawn divider broken by a red Marker "VS"; left: the panicking version (hands on head
  by IK, elbows out, eyes darting on uneven seeded keys, sweat), right: "ALSO <NAME>" (the same figure with glasses and
  the hat) + a red "(WITH A PLAN)" holding a checklist, pen to box, tick drawn on at ~60 %, a satisfied nod. Both
  breathe on their holds. Arrows + one-word labels under each. Hand-over: the left one stares across.
- **List of pictograms:** "THE PLAN" with a red underline; 2-4 drawn objects 500 px apart (scale 1.3), each growing in
  and doing ONE thing (a drawer slides open, a phone hovers and drops in, it slides shut and buzz marks fade in and out,
  never a shake; a stopwatch's crown is pressed and it counts down 25:00 -> 24:59 with a ring that empties; a browser
  with one tab gets a red tick); two-line numbered captions with the number in red.
- **Payoff:** tick the last box with a finger, toss the list (the arm swings up over 10 frames, the list leaves the
  hand halfway with the hand's own speed and spin and tumbles off-frame, the arm follows through), crouch 12 frames
  (anticipation, the arms swing back), launch (heels up, toes last, the arms swing up), a real ballistic jump (v0 13.2
  px/frame, gravity 1 px/frame^2, the legs tuck), toes first, the knees absorb on the same spots, two fist pumps, then
  the arms come down with the forearms trailing; the red word is written on at the top of the jump.
- **Outro / loop:** turn in one move (`turnOnSpot`, front -> profile), walk off right with `walk()` timed to END 28
  frames before the last frame (shorter beat = quicker steps), a caption callback builds and fades; the last frames are
  the empty page = frame 0.

## Workflow
1. Split the script into beats (one idea, 3-6 s each) and write `BEATS` with what is on screen. Keep it dry: the
   figure suffers, the text states the obvious, the punch word lands on a cut or a zoom punch.
2. Pick a recipe per beat. One punch word or one caption pair per beat; Steve in every beat.
3. Build scenes. Measure the widest text with `textW()` against the frame (96 px margins) and the webcam zone.
4. QA with stills: `npx remotion still <id> out/f.png --frame=N` every second, both sides of every cut, the last and
   first 3 frames; walks, turns, jumps and falls at 1-frame steps (check the stance foot stays on the same pixel and
   nothing jumps between two frames).
5. Fix, re-check, and render the video only when the user says so.

## Talking-head mode (`webcam: true`)
Webcam card top-right (x 1520-1880, y 40-490). Centre content on x = 760 (`getLayout(true).cx`), nothing important in
x > 1470 && y < 530. Figures may walk out under the card on an exit.

## Rules
- [ ] Limb lengths never change; knees bend forward, elbows bend back; planted feet never slide (solve the legs with
      `plant` onto fixed ankle points and move the hip). Check walks at 2-frame steps on a grid.
- [ ] A thigh angle under 90 deg points DOWN (angles are from straight down): on a lying figure use 90-130 deg.
- [ ] Pose-to-pose on `track` keys, every move eased (slow in, slow out; never linear, never overshooting); anticipation
      before big actions, follow-through after; never tween a whole figure as one rotating "paper doll".
- [ ] Turn a figure with `turnOnSpot`, never by swapping drawings; flip its facing (`f`) only on a pose that looks the
      same both ways (straight legs, arms up).
- [ ] No smears, no motion blur, no gradients, no drop shadows, no confetti; the only shadow is the flat contact ellipse.
- [ ] Holds keep the camera still (no push, no drift) and the figure alive (`idle` breathing, blinks); no beat opens on
      an empty page or ends frozen (give it a hand-over).
- [ ] Text >= 44 px (labels >= 36 px), readable >= 1.3 s; punch words are written on, the letters never move, scale or
      shake; no flashing faster than 3/s.
- [ ] Grain is static and baked once; never per-frame noise, never a CSS repeating gradient.
- [ ] Deterministic, a pure function of the frame (fractional frames too): `random(seed)` only, seeds per drawing part.
- [ ] No real brands or logos; the sample content is obviously invented (Steve, 47 tabs).

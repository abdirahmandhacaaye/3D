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

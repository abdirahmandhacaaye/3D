import React from 'react';
import {C} from './theme';

// The original hero, drawn as a cel silhouette (ink body + a rim of light on one side): spiky hair, a long scarf, a coat
// and a sword. Joint-based, so limbs keep their length: knees and elbows come from 2-bone IK and bend the right way.
// Units: feet on y = 0, up is negative, about 620 tall.

export type V = [number, number];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
const unit = (a: V): V => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
const perp = (a: V): V => [-a[1], a[0]];
const P = (p: V[]) => 'M' + p.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L') + 'Z';

/** Two-bone IK: the middle joint for a chain a -> target with lengths l1, l2; bend +1 / -1 picks the side. */
export const ik = (a: V, t: V, l1: number, l2: number, bend: 1 | -1): V => {
  const dx = t[0] - a[0], dy = t[1] - a[1];
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const c = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const ang = Math.atan2(dy, dx) + bend * Math.acos(c);
  return [a[0] + l1 * Math.cos(ang), a[1] + l1 * Math.sin(ang)];
};

export type Pose = {
  head: V; neck: V; chest: V; hip: V;
  shA: V; elA: V; haA: V; shB: V; elB: V; haB: V; // A = far side, B = near side
  hpA: V; knA: V; ftA: V; hpB: V; knB: V; ftB: V;
  face: 1 | -1; // which way the hero looks (+1 = right)
  coat: V[]; // coat outline
  hair: number; // how far the hair is swept back (0..1)
  scarf: {from: V; dir: number; len: number; wave: number; phase: number}[];
  sword?: {grip: V; ang: number};
};

/** Standing hero, three-quarter view facing left, sword resting on the shoulder; breathes and the coat flaps. */
export const standPose = (t: number, wind = 1): Pose => {
  const br = Math.sin((t * 2 * Math.PI) / 3.2) * 3;
  const fl = Math.sin(t * 5.1) * 7 * wind, fl2 = Math.sin(t * 6.3 + 1) * 9 * wind;
  const hip: V = [0, -305], chest: V = [-4, -440 + br * 0.5], neck: V = [-8, -492 + br * 0.7], head: V = [-14, -542 + br * 0.8];
  const shA: V = [50, -466 + br * 0.6], shB: V = [-64, -462 + br * 0.6];
  const haA: V = [36, -434 + br * 0.6], haB: V = [-94, -298];
  const hpA: V = [32, -300], hpB: V = [-30, -300];
  const ftA: V = [60, -2], ftB: V = [-88, -2];
  return {
    head, neck, chest, hip, face: -1,
    shA, elA: ik(shA, haA, 100, 96, -1), haA, shB, elB: ik(shB, haB, 100, 96, -1), haB,
    hpA, knA: ik(hpA, ftA, 152, 150, 1), ftA, hpB, knB: ik(hpB, ftB, 152, 150, 1), ftB,
    coat: [
      [shB[0] - 4, shB[1] - 2], [shA[0] + 6, shA[1] - 4], [60, -350], [74, -300], [104 + fl2, -150], [52 + fl, -168], [20, -200],
      [-14, -196], [-60 + fl * 0.5, -156], [-84, -170], [-70, -300], [-62, -350],
    ],
    hair: 0.55 + 0.1 * Math.sin(t * 4.4) * wind,
    scarf: [
      {from: [6, -488], dir: -0.18, len: 330, wave: 26 * wind, phase: t * 7.5},
      {from: [4, -480], dir: 0.12, len: 250, wave: 22 * wind, phase: t * 7.5 + 1.7},
    ],
    sword: {grip: haA, ang: -0.95},
  };
};

/**
 * Side-view sprint facing right: a real cycle (stance, toe-off, heel kick, knee drive, reach), hip bob, forward lean,
 * arms opposite the legs. Feed it time on twos (onTwos) for the anime feel.
 */
export const runPose = (t: number, T = 0.5): Pose => {
  const p = (((t / T) % 1) + 1) % 1;
  const bob = 9 * Math.cos(4 * Math.PI * (p - 0.19));
  const lean = 0.28;
  const hip: V = [0, -226 + bob];
  const up = (k: number): V => [hip[0] + Math.sin(lean) * k, hip[1] - Math.cos(lean) * k];
  const chest = up(140), neck = up(192), head = add(up(238), [6, 0]);
  const shA = add(chest, [-8, -14]), shB = add(chest, [4, -12]);
  const foot = (q: number): V => {
    if (q < 0.38) return [62 - (120 * q) / 0.38, 0];
    const K: V[] = [[-58, 0], [-74, -104], [-6, -138], [72, -78], [62, 0]];
    const u = ((q - 0.38) / 0.62) * 4, i = Math.min(3, Math.floor(u)), f = u - i;
    const p0 = K[Math.max(0, i - 1)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(4, i + 2)];
    const cr = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (-a + 3 * b - 3 * c + d) * f * f * f);
    return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
  };
  const fA = foot(p), fB = foot((p + 0.5) % 1);
  const hpA = add(hip, [-6, 0]), hpB = add(hip, [6, 0]);
  const ftA: V = [hip[0] + fA[0] - 6, fA[1]], ftB: V = [hip[0] + fB[0] + 6, fB[1]];
  const arm = (sh: V, sw: number): [V, V] => {
    const d: V = [Math.sin(sw), Math.cos(sw)];
    const el = add(sh, mul(d, 96));
    const a = Math.atan2(d[1], d[0]) - 1.75;
    return [el, add(el, [Math.cos(a) * 88, Math.sin(a) * 88])];
  };
  const sw = Math.sin(2 * Math.PI * p) * 0.95;
  const [elA, haA] = arm(shA, sw), [elB, haB] = arm(shB, -sw);
  const fl = Math.sin(t * 31) * 10;
  return {
    head, neck, chest, hip, face: 1,
    shA, elA, haA, shB, elB, haB,
    hpA, knA: ik(hpA, ftA, 132, 132, -1), ftA, hpB, knB: ik(hpB, ftB, 132, 132, -1), ftB,
    coat: [add(shA, [-10, -6]), add(shB, [16, -4]), add(chest, [30, 20]), add(hip, [26, 4]), add(hip, [10, 40]), add(hip, [-74 - fl, 30 + fl * 0.4]), add(hip, [-30, -10]), add(chest, [-34, 10])],
    hair: 1,
    scarf: [
      {from: add(neck, [-6, 4]), dir: Math.PI + 0.08, len: 300, wave: 18, phase: t * 16},
      {from: add(neck, [-4, 10]), dir: Math.PI - 0.06, len: 230, wave: 16, phase: t * 16 + 1.9},
    ],
  };
};

const limb = (a: V, b: V, wa: number, wb: number) => {
  const n = perp(unit(sub(b, a)));
  return P([add(a, mul(n, wa / 2)), add(b, mul(n, wb / 2)), add(b, mul(n, -wb / 2)), add(a, mul(n, -wa / 2))]);
};
const dot = (c: V, r: number) => `M${(c[0] - r).toFixed(1)} ${c[1].toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/**
 * Every shape of the silhouette, each as its own path. They must stay separate: joined into one path, overlapping
 * shapes with opposite winding cancel out (nonzero rule) and cut holes that show the rim through the body.
 */
const shapes = (q: Pose): string[] => {
  const s: string[] = [];
  const j = q.face;
  const legs: [V, V, V][] = [[q.hpA, q.knA, q.ftA], [q.hpB, q.knB, q.ftB]];
  legs.forEach(([h, k, f]) => {
    s.push(limb(h, k, 64, 46), limb(k, f, 46, 32), dot(k, 23), dot(h, 32));
    const toe: V = [f[0] + j * 54, f[1]];
    s.push(P([[f[0] - j * 20, f[1] - 40], [f[0] + j * 12, f[1] - 44], [toe[0] - j * 6, f[1] - 18], [toe[0], f[1] - 4], [toe[0] - j * 4, f[1] + 3], [f[0] - j * 24, f[1] + 3]]));
  });
  const arms: [V, V, V][] = [[q.shA, q.elA, q.haA], [q.shB, q.elB, q.haB]];
  arms.forEach(([sh, el, ha]) => s.push(limb(sh, el, 44, 36), limb(el, ha, 36, 28), dot(el, 18), dot(sh, 24), dot(ha, 19)));
  // torso with shoulder pads, so the shoulders read broad
  const u = unit(sub(q.shB, q.shA)), sg = Math.sign(u[0]) || 1;
  const pa = add(q.shA, mul(u, -26)), pb = add(q.shB, mul(u, 26));
  s.push(P([add(pa, [0, -6]), add(pb, [0, -6]), add(pb, [0, 26]), add(q.hip, [sg * 40, 0]), add(q.hip, [-sg * 40, 0]), add(pa, [0, 26])]));
  s.push(P(q.coat));
  s.push(limb(q.neck, q.chest, 34, 50));
  // head with a jaw toward the face
  s.push(dot(q.head, 42));
  s.push(P([add(q.head, [j * 31, 4]), add(q.head, [j * 36, 30]), add(q.head, [j * 12, 48]), add(q.head, [-j * 20, 36])]));
  // hair: one mass with bangs over the forehead and long spikes swept back (angles for a hero facing right,
  // 0 = front, -90 = up, -180 = back; mirrored by j). Wind (q.hair) sweeps the spikes further back.
  const H: [number, number, number, number][] = [
    // base angle, length, sweep, half width (deg)
    [-12, 30, 40, 13], [-40, 44, 26, 14], [-72, 66, -34, 15], [-102, 92, -40, 16], [-132, 104, -36, 16], [-160, 92, -28, 15], [-188, 70, -18, 14], [-214, 42, -10, 12],
  ];
  const R0 = 46, wind = q.hair;
  const at = (deg: number, r: number): V => {
    const a = (deg * Math.PI) / 180;
    return add(q.head, [j * Math.cos(a) * r, Math.sin(a) * r]);
  };
  const hair: V[] = [add(q.head, [j * 20, 14])];
  H.forEach(([b, L, sw, w], i) => {
    const sweep = sw - (i > 1 ? wind * 14 : 0);
    hair.push(at(b + w, R0), at(b + sweep, R0 + L * (0.92 + 0.12 * wind)), at(b - w, R0));
  });
  hair.push(add(q.head, [-j * 30, 30]));
  s.push(P(hair));
  // scarf tails: ribbons along a waving centre line, tapering
  q.scarf.forEach((sc) => {
    const n = 14, L: V[] = [], R: V[] = [];
    for (let i = 0; i <= n; i++) {
      const uu = i / n;
      const base: V = add(sc.from, [Math.cos(sc.dir) * sc.len * uu, Math.sin(sc.dir) * sc.len * uu]);
      const w: V = mul(perp([Math.cos(sc.dir), Math.sin(sc.dir)]), sc.wave * uu * Math.sin(sc.phase - uu * 5.2));
      const c = add(base, w);
      const hw = 18 * (1 - uu) + 7 * uu;
      const nn = perp([Math.cos(sc.dir), Math.sin(sc.dir)]);
      L.push(add(c, mul(nn, hw)));
      R.push(add(c, mul(nn, -hw)));
    }
    s.push(P([...L, ...R.reverse()]));
  });
  if (q.sword) {
    const {grip, ang} = q.sword;
    const d: V = [Math.cos(ang), Math.sin(ang)], n = perp(d);
    const g0 = add(grip, mul(d, -62)), g1 = add(grip, mul(d, 18)), tip = add(grip, mul(d, 340));
    s.push(limb(g0, g1, 17, 17));
    s.push(P([add(g1, mul(n, 28)), add(g1, mul(n, -28)), add(add(g1, mul(d, 10)), mul(n, -28)), add(add(g1, mul(d, 10)), mul(n, 28))]));
    s.push(P([add(add(g1, mul(d, 10)), mul(n, 10)), add(add(tip, mul(d, -40)), mul(n, 8)), tip, add(add(g1, mul(d, 10)), mul(n, -9))]));
  }
  return s;
};

/**
 * Draw the hero. `rim` is the light colour on the edge facing the light (`light` = direction it comes from); `glint`
 * lights one eye (0..1, a small slash with a fixed-radius glow).
 */
export const Hero: React.FC<{pose: Pose; x: number; y: number; s: number; color?: string; rim?: string; light?: V; rimW?: number; glint?: number; opacity?: number}> = ({
  pose, x, y, s, color = C.ink, rim, light = [-1, -0.6], rimW = 6, glint = 0, opacity = 1,
}) => {
  const parts = shapes(pose);
  const L = unit(light);
  const eye = add(pose.head, [pose.face * 22, -2]);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(4)})`} opacity={opacity}>
      {rim ? (
        <g fill={rim} transform={`translate(${(L[0] * rimW).toFixed(2)} ${(L[1] * rimW).toFixed(2)})`}>
          {parts.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      ) : null}
      <g fill={color}>
        {parts.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      {glint > 0 ? (
        <g opacity={glint}>
          <ellipse cx={eye[0]} cy={eye[1]} rx={30} ry={14} fill={C.yellow} opacity={0.35} filter="url(#hero-glow)" />
          <path d={P([add(eye, [-12, -3]), add(eye, [12, -6]), add(eye, [12, 0]), add(eye, [-12, 3])])} fill={C.yellow} />
        </g>
      ) : null}
    </g>
  );
};

/** Put once in any <svg> that draws a Hero with a glint. */
export const HeroDefs: React.FC = () => (
  <defs>
    <filter id="hero-glow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
  </defs>
);

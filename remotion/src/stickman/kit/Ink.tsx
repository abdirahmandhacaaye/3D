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

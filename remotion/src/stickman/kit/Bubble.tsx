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

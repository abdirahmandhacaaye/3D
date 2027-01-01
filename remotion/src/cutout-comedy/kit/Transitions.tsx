// Scene changes the paper way. TablePan: the rostrum camera glides (smooth, 50 fps, eased) from one set sheet to the
// next one lying beside it on a green cutting mat, lifting a touch mid-move (no blur: the sheets stay crisp).
// Tear: the old sheet is ripped in two (white torn fibres on both edges) and the halves are pulled away ON FOURS.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Pt, ptsPath, tornLine} from './paper';
import {clamp01, EASE} from './theme';

const W = 1920, H = 1080, GAP = 96;
const mat = (
  <AbsoluteFill style={{background: '#22463C'}}>
    <svg width={W} height={H}>
      <rect width={W} height={H} fill="url(#cc-t2)" />
      {Array.from({length: 49}, (_, i) => <rect key={`v${i}`} x={i * 40} y={0} width={i % 5 ? 1.2 : 2.4} height={H} fill="#6FA595" opacity={0.45} />)}
      {Array.from({length: 28}, (_, i) => <rect key={`h${i}`} x={0} y={i * 40} width={W} height={i % 5 ? 1.2 : 2.4} fill="#6FA595" opacity={0.45} />)}
    </svg>
  </AbsoluteFill>
);
/** t = frames since the pan started (len = its length), dir = where the NEW sheet comes from. */
export const TablePan: React.FC<{t: number; len: number; dir: 'right' | 'left' | 'down' | 'up'; from: React.ReactNode; to: React.ReactNode}> = ({t, len, dir, from, to}) => {
  const horiz = dir === 'right' || dir === 'left', sgn = dir === 'right' || dir === 'down' ? 1 : -1, span = (horiz ? W : H) + GAP;
  const ease = (x: number) => EASE.inOut(clamp01(x / len));
  const p = ease(t), lift = 1 - 0.07 * Math.sin(Math.PI * p); // the camera lifts a touch mid-move: the mat shows
  const at = (k: number) => (horiz ? `translate(${(sgn * span * (k - p)).toFixed(1)}px, 0)` : `translate(0, ${(sgn * span * (k - p)).toFixed(1)}px)`);
  const sheet = (node: React.ReactNode, k: number) => (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, overflow: 'hidden', transform: at(k), boxShadow: '0 0 0 1px rgba(255,250,235,0.35), 6px 10px 26px rgba(10,20,15,0.55)'}}>{node}</div>
  );
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {mat}
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${lift.toFixed(4)})`, transformOrigin: '50% 50%'}}>
        {sheet(from, 0)}
        {sheet(to, 1)}
      </div>
    </AbsoluteFill>
  );
};

const PULL = [0, 5, 18, 48, 104, 196, 340, 560, 880, 1300, 1900];
/** Rip the old sheet (from) down a ragged line (x0 at the top to x1 at the bottom; keep it off faces); the halves pull
 *  apart on fours, revealing `to` underneath. ts = stepped frames since the rip started. */
export const Tear: React.FC<{ts: number; from: React.ReactNode; to: React.ReactNode; seed?: number; x0?: number; x1?: number}> = ({ts, from, to, seed = 77, x0 = 1010, x1 = 880}) => {
  const k = Math.max(0, Math.floor(ts / 4));
  if (k >= PULL.length - 1) return <>{to}</>;
  const line = tornLine(seed, [x0, -40], [x1, H + 40], 16, 12);
  const core = tornLine(seed + 1, [x0, -40], [x1, H + 40], 10, 7);
  const edge = (x: number, pts: Pt[]): Pt[] => [[x, -40], ...pts, [x, H + 40]], shift = (dx: number) => core.map(([x, y]): Pt => [x + dx, y]);
  const L = edge(-200, line), Lc = edge(-200, shift(9)), R = edge(W + 200, line), Rc = edge(W + 200, shift(-9)); // + the white fibrous core
  const poly = (pts: Pt[]) => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
  const d = PULL[k], lift = Math.min(1, k / 4);
  const half = (pts: Pt[], corePts: Pt[], side: -1 | 1) => (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `translate(${(side * d).toFixed(1)}px, ${(side * d * -0.12 + d * 0.05).toFixed(1)}px) rotate(${(side * k * 1.1).toFixed(2)}deg)`, transformOrigin: side < 0 ? '0% 100%' : '100% 0%', filter: `drop-shadow(${(4 + lift * 10).toFixed(1)}px ${(6 + lift * 14).toFixed(1)}px ${(6 + lift * 8).toFixed(1)}px rgba(30,18,6,0.42))`}}>
      <div style={{position: 'absolute', inset: 0, clipPath: poly(corePts), background: '#FBF6EA'}}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><path d={ptsPath(corePts)} fill="url(#cc-t3)" /></svg>
      </div>
      <div style={{position: 'absolute', inset: 0, clipPath: poly(pts), overflow: 'hidden'}}>{from}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      {to}
      {half(L, Lc, -1)}
      {half(R, Rc, 1)}
    </AbsoluteFill>
  );
};

import React from 'react';
import {C, lerp} from './theme';

// A dramatic anime eye in SVG, about 1000 x 700 around its centre: arched upper lid with a thick liner and an outer
// flick, lashes, a lid shadow on the white, a big gradient iris with a dark rim and fine radial fibres, a pupil that can
// shrink in shock, two fixed highlights and a bottom reflection. `mono` draws it in ink + screentone for manga panels.

type V = [number, number];
const IN: V = [-470, 34], OUT: V = [468, -26];
const lower: [V, V] = [[-250, 176], [250, 168]];
const upOpen: [V, V] = [[-330, -250], [250, -300]];
const upShut: [V, V] = [[-250, 150], [250, 140]];
const bez = (a: V, b: V, c: V, d: V, u: number): V => {
  const m = 1 - u;
  return [m * m * m * a[0] + 3 * m * m * u * b[0] + 3 * m * u * u * c[0] + u * u * u * d[0], m * m * m * a[1] + 3 * m * m * u * b[1] + 3 * m * u * u * c[1] + u * u * u * d[1]];
};
const f = (p: V) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

export const Eye: React.FC<{
  id: string; x: number; y: number; s: number; open: number; pupil?: number; look?: V; spin?: number; mono?: boolean; brow?: number; jitter?: V;
}> = ({id, x, y, s, open, pupil = 1, look = [0, 0], spin = 0, mono = false, brow = 1, jitter = [0, 0]}) => {
  const up: [V, V] = [
    [lerp(upShut[0][0], upOpen[0][0], open), lerp(upShut[0][1], upOpen[0][1], open)],
    [lerp(upShut[1][0], upOpen[1][0], open), lerp(upShut[1][1], upOpen[1][1], open)],
  ];
  const upperD = `M${f(IN)}C${f(up[0])} ${f(up[1])} ${f(OUT)}`;
  const sclera = `${upperD}C${f(lower[1])} ${f(lower[0])} ${f(IN)}Z`;
  // liner: the upper curve, thick toward the outer corner, ending in a flick
  const N = 24, top: V[] = [], bot: V[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const p = bez(IN, up[0], up[1], OUT, u);
    const q = bez(IN, up[0], up[1], OUT, Math.min(1, u + 0.01));
    const d: V = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(d[0], d[1]) || 1;
    const n: V = [d[1] / L, -d[0] / L];
    const w = (8 + 46 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.05)), 0.7) * (0.45 + 0.55 * u)) * (0.35 + 0.65 * open);
    top.push([p[0] + n[0] * w, p[1] + n[1] * w]);
    bot.push([p[0] - n[0] * 4, p[1] - n[1] * 4]);
  }
  const flick: V[] = [[OUT[0] - 30, OUT[1] - 34 * open - 8], [OUT[0] + 110, OUT[1] - 70 * open - 10], [OUT[0] + 8, OUT[1] + 8]];
  const liner = 'M' + top.map(f).join('L') + 'L' + flick.map(f).join('L') + 'L' + bot.reverse().map(f).join('L') + 'Z';
  const lash = (u: number, len: number, ang: number) => {
    const p = bez(IN, up[0], up[1], OUT, u);
    const a = (ang * Math.PI) / 180;
    return `M${f([p[0] - 14, p[1] - 6])}L${f([p[0] + Math.cos(a) * len * open, p[1] + Math.sin(a) * len * open])}L${f([p[0] + 14, p[1] - 10])}Z`;
  };
  const ic: V = [20 + look[0] + jitter[0], 18 + look[1] + jitter[1]];
  const ink = C.ink;
  const lowLine = Array.from({length: 13}, (_, i) => bez(IN, lower[0], lower[1], OUT, 0.28 + (i / 12) * 0.68));
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(4)})`}>
      <defs>
        <clipPath id={`${id}-sc`}>
          <path d={sclera} />
        </clipPath>
        <linearGradient id={`${id}-ir`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.irisDeep} />
          <stop offset="0.45" stopColor="#D2481C" />
          <stop offset="1" stopColor={C.iris} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.62" r="0.5">
          <stop offset="0" stopColor="#FFE9A0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFE9A0" stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-tone`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="6" cy="6" r="3.1" fill={ink} />
        </pattern>
      </defs>
      {brow > 0 ? <path d="M-452 -292C-250 -372 100 -444 486 -454C134 -398 -206 -324 -444 -254Z" fill={ink} opacity={brow} /> : null}
      <path d={sclera} fill={mono ? C.white : '#FBFBFF'} />
      <g clipPath={`url(#${id}-sc)`}>
        <ellipse cx={ic[0]} cy={ic[1]} rx={232} ry={262} fill={mono ? `url(#${id}-tone)` : `url(#${id}-ir)`} />
        {mono ? null : <ellipse cx={ic[0]} cy={ic[1] + 70} rx={180} ry={150} fill={`url(#${id}-glow)`} opacity={0.75} />}
        {Array.from({length: 40}, (_, i) => {
          const a = (i / 40) * Math.PI * 2 + spin;
          const r0 = 110, r1 = 220;
          return <path key={i} d={`M${f([ic[0] + Math.cos(a) * r0, ic[1] + Math.sin(a) * r0 * 1.12])}L${f([ic[0] + Math.cos(a) * r1, ic[1] + Math.sin(a) * r1 * 1.12])}`} stroke={mono ? C.white : '#FFD27A'} strokeWidth={i % 3 ? 2 : 4} opacity={mono ? 0.5 : 0.32} />;
        })}
        <ellipse cx={ic[0]} cy={ic[1]} rx={232} ry={262} fill="none" stroke={ink} strokeWidth={16} />
        <ellipse cx={ic[0]} cy={ic[1]} rx={92 * pupil + 22} ry={122 * pupil + 24} fill="none" stroke={mono ? C.white : '#FFE08A'} strokeWidth={6} opacity={0.45} />
        <ellipse cx={ic[0]} cy={ic[1]} rx={92 * pupil} ry={122 * pupil} fill={ink} />
        {/* lid shadow over the white and the iris */}
        <path d={upperD} fill="none" stroke={mono ? `url(#${id}-tone)` : '#3A3F6A'} strokeWidth={120} opacity={mono ? 0.9 : 0.42} />
        {/* highlights stay put while the pupil shrinks */}
        <ellipse cx={ic[0] + 88} cy={ic[1] - 104} rx={60} ry={44} fill={C.white} transform={`rotate(-22 ${ic[0] + 88} ${ic[1] - 104})`} />
        <circle cx={ic[0] - 98} cy={ic[1] + 86} r={22} fill={C.white} />
        <path d={`M${f([ic[0] - 150, ic[1] + 150])}Q${f([ic[0], ic[1] + 236])} ${f([ic[0] + 150, ic[1] + 150])}`} fill="none" stroke={C.white} strokeWidth={10} strokeLinecap="round" opacity={0.55} />
      </g>
      <path d={liner} fill={ink} />
      <path d={lash(0.8, 92, -64)} fill={ink} />
      <path d={lash(0.9, 110, -40)} fill={ink} />
      <path d={lash(0.68, 70, -86)} fill={ink} />
      <path d={'M' + lowLine.map(f).join('L')} fill="none" stroke={ink} strokeWidth={9} strokeLinecap="round" opacity={0.85} />
      <path d={`M${f([OUT[0] - 60, OUT[1] + 30])}L${f([OUT[0] + 40, OUT[1] + 6])}`} stroke={ink} strokeWidth={12} strokeLinecap="round" />
    </g>
  );
};

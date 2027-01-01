import React from 'react';
import {random} from 'remotion';
import {C} from './theme';

/**
 * The synthwave world: night sky with stars, a striped sunset sun, two mountain ranges and a glowing magenta grid
 * floor that glides toward the camera. `sec` drives the glide (keep it continuous across beats), `dim` darkens it.
 */
export const SynthWorld: React.FC<{sec: number; cx: number; horizon?: number; sun?: number; dim?: number}> = ({sec, cx, horizon = 640, sun = 1, dim = 0}) => {
  const H = horizon;
  const R = 230;
  const sx = cx;
  const sy = H - 40;
  // grid floor
  const phase = (sec * 1.1) % 1;
  const hLines: React.ReactNode[] = [];
  for (let i = 0; i < 40; i++) {
    const z = i + 1 - phase;
    if (z < 0.35) continue;
    const y = H + 440 / z;
    if (y > 1100) continue;
    hLines.push(<line key={`h${i}`} x1={-200} y1={y} x2={2120} y2={y} opacity={Math.min(1, 1.6 / Math.sqrt(z)) * 0.95} />);
  }
  const vLines: React.ReactNode[] = [];
  for (let k = -16; k <= 16; k++) vLines.push(<line key={`v${k}`} x1={cx + k * 10} y1={H} x2={cx + k * 230} y2={1080} />);
  // stripes cut out of the lower sun, drifting down
  const stripes: React.ReactNode[] = [];
  const sp = (sec * 0.55) % 1;
  for (let k = 0; k < 8; k++) {
    const pos = (k + sp) / 8;
    const y = sy - R * 0.05 + pos * R * 0.95;
    const h = 2 + pos * 22;
    stripes.push(<rect key={k} x={sx - R - 2} y={y} width={R * 2 + 4} height={h} fill="#000" />);
  }
  const range = (seed: string, x0: number, x1: number, base: number, amp: number) => {
    const pts: string[] = [`${x0},${base}`];
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const edge = Math.sin((Math.PI * i) / n);
      const y = base - (0.25 + 0.75 * random(`${seed}${i}`)) * amp * edge;
      pts.push(`${x.toFixed(0)},${y.toFixed(0)}`);
    }
    pts.push(`${x1},${base}`);
    return pts.join(' ');
  };
  const stars = Array.from({length: 150}, (_, i) => {
    const x = random(`sx${i}`) * 1920;
    const y = random(`sy${i}`) * (H - 220);
    const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(sec * (1 + random(`sw${i}`) * 2) + i));
    return <circle key={i} cx={x} cy={y} r={0.8 + random(`sr${i}`) * 1.4} fill="#FFFFFF" opacity={tw * (0.4 + 0.6 * random(`so${i}`))} />;
  });
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <linearGradient id="syn-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0A0320" />
          <stop offset="0.55" stopColor={C.night} />
          <stop offset="0.85" stopColor={C.purple} />
          <stop offset="1" stopColor="#5A1460" />
        </linearGradient>
        <linearGradient id="syn-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.yellow} />
          <stop offset="0.5" stopColor={C.orange} />
          <stop offset="1" stopColor={C.magenta} />
        </linearGradient>
        <radialGradient id="syn-sunglow">
          <stop offset="0.45" stopColor={C.magenta} stopOpacity={0.45} />
          <stop offset="1" stopColor={C.magenta} stopOpacity={0} />
        </radialGradient>
        <mask id="syn-sunmask">
          <rect x={0} y={0} width={1920} height={1080} fill="#FFF" />
          {stripes}
        </mask>
        <linearGradient id="syn-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A0A4A" />
          <stop offset="1" stopColor="#07021A" />
        </linearGradient>
        <linearGradient id="syn-mtn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3B1170" />
          <stop offset="1" stopColor="#14062E" />
        </linearGradient>
        <linearGradient id="syn-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.magenta} stopOpacity={0} />
          <stop offset="1" stopColor={C.magenta} stopOpacity={0.5} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1920} height={H} fill="url(#syn-sky)" />
      {stars}
      <g opacity={sun}>
        <circle cx={sx} cy={sy} r={R * 1.9} fill="url(#syn-sunglow)" />
        <circle cx={sx} cy={sy} r={R} fill="url(#syn-sun)" mask="url(#syn-sunmask)" />
      </g>
      <rect x={0} y={H - 140} width={1920} height={140} fill="url(#syn-haze)" />
      <polygon points={range('far', -40, 1960, H, 120)} fill="#1E0842" opacity={0.9} />
      <polygon points={range('l', -60, cx - 210, H, 210)} fill="url(#syn-mtn)" stroke={C.magenta} strokeOpacity={0.55} strokeWidth={2} />
      <polygon points={range('r', cx + 210, 1980, H, 230)} fill="url(#syn-mtn)" stroke={C.magenta} strokeOpacity={0.55} strokeWidth={2} />
      <rect x={0} y={H} width={1920} height={1080 - H} fill="url(#syn-floor)" />
      <g stroke={C.magenta} strokeWidth={7} opacity={0.16}>
        {hLines}
        {vLines}
      </g>
      <g stroke="#FF6FB0" strokeWidth={2}>
        {hLines}
        {vLines}
      </g>
      <line x1={0} y1={H} x2={1920} y2={H} stroke="#FFB3D6" strokeWidth={3} />
      {dim > 0 ? <rect x={0} y={0} width={1920} height={1080} fill="#07021A" opacity={dim} /> : null}
    </svg>
  );
};

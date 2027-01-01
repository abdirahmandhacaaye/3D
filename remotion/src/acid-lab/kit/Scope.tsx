import React from 'react';
import {noise2D} from '@remotion/noise';
import {C} from './theme';

/**
 * Oscilloscope: a screen with a 10 x 8 division grid, a centre cross with ticks, and a glowing trace that leaves a
 * short phosphor trail (the last 3 frames, fading). `amp(sec)` is the signal strength 0..1.
 */
export const Scope: React.FC<{sec: number; x: number; y: number; w: number; h: number; amp: (s: number) => number; reveal: number; fps?: number}> = ({
  sec,
  x,
  y,
  w,
  h,
  amp,
  reveal,
  fps = 50,
}) => {
  const trace = (s: number) => {
    const a = amp(s);
    const pts: string[] = [];
    const n = 260;
    for (let k = 0; k <= n; k++) {
      const xn = k / n;
      if (xn > reveal) break;
      const env = Math.pow(Math.sin(Math.PI * xn), 0.35);
      const v = (0.55 * Math.sin(2 * Math.PI * 3.1 * xn - 6.3 * s) + 0.26 * Math.sin(2 * Math.PI * 8.2 * xn + 9.4 * s) + 0.2 * noise2D('scope', xn * 16, s * 2.4)) * a * env;
      pts.push(`${k ? 'L' : 'M'}${(x + xn * w).toFixed(1)} ${(y + h / 2 - v * h * 0.42).toFixed(1)}`);
    }
    return pts.join('');
  };
  const grid: React.ReactNode[] = [];
  for (let i = 1; i < 10; i++) grid.push(<line key={`gv${i}`} x1={x + (i * w) / 10} y1={y} x2={x + (i * w) / 10} y2={y + h} />);
  for (let j = 1; j < 8; j++) grid.push(<line key={`gh${j}`} x1={x} y1={y + (j * h) / 8} x2={x + w} y2={y + (j * h) / 8} />);
  const ticks: React.ReactNode[] = [];
  for (let i = 0; i <= 50; i++) ticks.push(<line key={`tx${i}`} x1={x + (i * w) / 50} y1={y + h / 2 - 6} x2={x + (i * w) / 50} y2={y + h / 2 + 6} />);
  for (let j = 0; j <= 40; j++) ticks.push(<line key={`ty${j}`} x1={x + w / 2 - 6} y1={y + (j * h) / 40} x2={x + w / 2 + 6} y2={y + (j * h) / 40} />);
  const op = Math.min(0.999, reveal * 1.5);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <rect x={x} y={y} width={w} height={h} fill={C.deep} fillOpacity={0.35} stroke={C.acid} strokeOpacity={0.55} strokeWidth={2} opacity={op} />
      <g stroke={C.moss} strokeWidth={1.2} opacity={op} shapeRendering="crispEdges">
        {grid}
      </g>
      <g stroke={C.acid} strokeWidth={1.2} opacity={op * 0.45}>
        {ticks}
      </g>
      {[3, 2, 1].map((k) => (
        <path key={k} d={trace(sec - k / fps)} fill="none" stroke={C.acid} strokeWidth={2.5} opacity={0.12 * (4 - k)} />
      ))}
      <path d={trace(sec)} fill="none" stroke={C.acid} strokeWidth={9} opacity={0.14} strokeLinejoin="round" />
      <path d={trace(sec)} fill="none" stroke="#E4FF9E" strokeWidth={2.6} strokeLinejoin="round" />
    </svg>
  );
};

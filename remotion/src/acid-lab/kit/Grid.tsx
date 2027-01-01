import React from 'react';
import {C, EXPO_IN, EXPO_OUT, prog} from './theme';

/**
 * Brutalist grid: thin lines that draw in from the top-left (staggered), retract before `outAt`.
 * Lines sit on a `step` px grid inside the box [x0,x1] x [y0,y1].
 */
export const Grid: React.FC<{t: number; inAt: number; outAt: number; x0: number; x1: number; y0: number; y1: number; step?: number; color?: string; fps?: number}> = ({
  t,
  inAt,
  outAt,
  x0,
  x1,
  y0,
  y1,
  step = 120,
  color = C.moss,
  fps = 50,
}) => {
  const out = prog(t, outAt - 0.25 * fps, 0.25 * fps, EXPO_IN);
  const lines: React.ReactNode[] = [];
  let k = 0;
  for (let x = x0; x <= x1 + 0.5; x += step, k++) {
    const p = prog(t, inAt + k * 1.2, 0.5 * fps, EXPO_OUT) * (1 - out);
    lines.push(<line key={`v${x}`} x1={x} y1={y0} x2={x} y2={y0 + (y1 - y0) * p} />);
  }
  k = 0;
  for (let y = y0; y <= y1 + 0.5; y += step, k++) {
    const p = prog(t, inAt + k * 1.2, 0.5 * fps, EXPO_OUT) * (1 - out);
    lines.push(<line key={`h${y}`} x1={x0} y1={y} x2={x0 + (x1 - x0) * p} y2={y} />);
  }
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <g stroke={color} strokeWidth={1.5} shapeRendering="crispEdges">
        {lines}
      </g>
    </svg>
  );
};

/** Registration mark: a circle with a cross through it. */
export const RegMark: React.FC<{x: number; y: number; p: number; color?: string}> = ({x, y, p, color = C.acid}) =>
  p <= 0 ? null : (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <g stroke={color} strokeWidth={2} fill="none" opacity={Math.min(0.999, p)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * p})`}>
        <circle r={13} />
        <line x1={-24} y1={0} x2={24} y2={0} />
        <line x1={0} y1={-24} x2={0} y2={24} />
      </g>
    </svg>
  );

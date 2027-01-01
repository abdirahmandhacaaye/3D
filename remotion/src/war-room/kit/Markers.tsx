import React from 'react';
import {safeFade} from './layout';
import {C, OSWALD, mix} from './theme';

/** Put markers inside one <svg width=1920 height=1080> overlay; add <MarkerDefs/> to it once. */
export const MarkerDefs: React.FC = () => (
  <defs>
    <filter id="wr-glow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="9" />
    </filter>
    <filter id="wr-msh" x="-20%" y="-20%" width="140%" height="160%">
      <feGaussianBlur stdDeviation="3" />
    </filter>
  </defs>
);

/** Military unit symbol (NATO style, infantry): a box with a cross. Red = invader, blue = defender. */
export const UnitBox: React.FC<{x: number; y: number; fill: string; opacity?: number}> = ({x, y, fill, opacity = 1}) => {
  if (opacity <= 0.001) return null;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} opacity={Math.min(0.999, opacity)}>
      <rect x={-31} y={-17} width={62} height={42} rx={3} fill="#000" opacity={0.45} filter="url(#wr-msh)" />
      <rect x={-31} y={-21} width={62} height={42} rx={3} fill={fill} stroke={C.cream} strokeWidth={2.5} />
      <path d="M-31 -21 L31 21 M31 -21 L-31 21" stroke={C.cream} strokeWidth={2.5} />
    </g>
  );
};

/**
 * City pin: a cream dot in a dark ring and a letterspaced Oswald label. `p` 0 -> 1 = appear (the label's tracking
 * tightens 0.22em -> 0.12em). `pulse` (0..1 phase, or undefined) adds a fixed-radius gold glow and a ring that expands.
 */
export const CityPin: React.FC<{
  x: number;
  y: number;
  label: string;
  p: number;
  anchor?: 'above' | 'below' | 'left' | 'right';
  size?: number;
  pulse?: number;
  webcam?: boolean;
  dy?: number; // nudge the label up (negative) or down, e.g. to clear an arrowhead
}> = ({x, y, label, p, anchor = 'above', size = 34, pulse, webcam = false, dy = 0}) => {
  const safe = safeFade(x, y - 26 + dy, (label.length * size * 0.66) / 2, size, webcam);
  if (p <= 0.001 || safe <= 0.01) return null;
  const s = Math.min(1, p * 1.6);
  const lp = Math.min(1, Math.max(0, (p - 0.25) / 0.75));
  const sp = mix(0.22, 0.12, lp);
  const pos =
    anchor === 'above'
      ? {tx: x + (sp * size) / 2, ty: y - 26 + dy, a: 'middle'}
      : anchor === 'below'
        ? {tx: x + (sp * size) / 2, ty: y + 26 + size * 0.8 + dy, a: 'middle'}
        : anchor === 'right'
          ? {tx: x + 22, ty: y + size * 0.36 + dy, a: 'start'}
          : {tx: x - 22 + sp * size, ty: y + size * 0.36 + dy, a: 'end'};
  return (
    <g opacity={safe}>
      {pulse !== undefined ? (
        <>
          <circle cx={x} cy={y} r={24} fill={C.gold} opacity={0.42} filter="url(#wr-glow)" />
          <circle cx={x} cy={y} r={12 + 30 * pulse} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.75 * (1 - pulse)} />
        </>
      ) : null}
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`}>
        <circle r={11} fill={C.ink} opacity={0.85} />
        <circle r={6.5} fill={C.cream} />
      </g>
      <text
        x={pos.tx}
        y={pos.ty}
        textAnchor={pos.a as 'middle'}
        fontFamily={OSWALD}
        fontWeight={500}
        fontSize={size}
        letterSpacing={`${sp}em`}
        fill={C.cream}
        opacity={Math.min(0.999, lp)}
        stroke={C.ink}
        strokeOpacity={0.55}
        strokeWidth={5}
        paintOrder="stroke"
        textRendering="geometricPrecision"
      >
        {label}
      </text>
    </g>
  );
};

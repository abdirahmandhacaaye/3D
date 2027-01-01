import React from 'react';
import {BODY, C, clamp01} from './theme';

// Leader-line label (SVG): a dot on the object, a line draws out, then the label slides along it. The line is 2.4 px
// so it still reads when the video is shown small (no hairlines).
export const Label: React.FC<{
  x: number;
  y: number;
  dx: number;
  dy: number;
  text: string;
  p: number; // 0..1 reveal
  q?: number; // 0..1 exit
  size?: number;
  color?: string;
  font?: string;
  weight?: number;
}> = ({x, y, dx, dy, text, p, q = 0, size = 32, color = C.iceHi, font = BODY, weight = 600}) => {
  const line = clamp01(p * 1.6);
  const tp = clamp01((p - 0.45) / 0.55);
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const right = dx >= 0;
  const op = 1 - q;
  return (
    <g opacity={Math.min(0.999, op)}>
      <circle cx={x} cy={y} r={4.4} fill={color} opacity={line > 0 ? 0.95 : 0} />
      <line x1={x + ux * 7} y1={y + uy * 7} x2={x + dx * line} y2={y + dy * line} stroke={color} strokeWidth={2.4} opacity={0.85} strokeLinecap="round" />
      <text
        x={x + dx + (right ? 12 : -12) - (1 - tp) * (right ? 12 : -12)}
        y={y + dy + size * 0.34}
        textAnchor={right ? 'start' : 'end'}
        fontFamily={font}
        fontWeight={weight}
        fontSize={size}
        letterSpacing="0.16em"
        fill={color}
        opacity={tp}
        textRendering="geometricPrecision"
      >
        {text}
      </text>
    </g>
  );
};

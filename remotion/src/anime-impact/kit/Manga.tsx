import React, {useMemo} from 'react';
import {BODY, C, rnd} from './theme';

type V = [number, number];
const pts = (p: V[]) => p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');

/** Screentone patterns (halftone dots at 45 deg). Put once in an <svg>; fill with url(#tone-l|tone-m|tone-d). */
export const ToneDefs: React.FC<{color?: string}> = ({color = C.ink}) => (
  <defs>
    {[
      ['tone-l', 1.5],
      ['tone-m', 2.4],
      ['tone-d', 3.3],
    ].map(([id, r]) => (
      <pattern key={id as string} id={id as string} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx="4" cy="4" r={r as number} fill={color} />
      </pattern>
    ))}
    <linearGradient id="tone-fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
      <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
    </linearGradient>
    <mask id="tone-fade-m" maskContentUnits="objectBoundingBox">
      <rect width="1" height="1" fill="url(#tone-fade)" />
    </mask>
  </defs>
);

/**
 * A manga panel: any polygon, white inside, a thick ink border, content clipped to it. `dx, dy` slide it (it keeps its
 * own clip, so content moves with the frame). Ghost copies trail it while it moves fast (`ghost` = px per frame).
 */
export const Panel: React.FC<{id: string; poly: V[]; dx?: number; dy?: number; border?: number; bg?: string; ghost?: V; ghostColor?: string; children?: React.ReactNode}> = ({
  id, poly, dx = 0, dy = 0, border = 7, bg = C.white, ghost, ghostColor = C.ink, children,
}) => {
  const body = (
    <>
      <defs>
        <clipPath id={`${id}-clip`}>
          <polygon points={pts(poly)} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <polygon points={pts(poly)} fill={bg} />
        {children}
      </g>
      <polygon points={pts(poly)} fill="none" stroke={C.ink} strokeWidth={border} strokeLinejoin="miter" />
    </>
  );
  const moving = ghost && Math.hypot(ghost[0], ghost[1]) > 6;
  return (
    <>
      {moving
        ? [3, 1.6].map((k, i) => (
            <g key={i} transform={`translate(${(dx - ghost![0] * k).toFixed(1)} ${(dy - ghost![1] * k).toFixed(1)})`} opacity={(i ? 0.3 : 0.14) * (ghostColor === C.ink ? 1 : 2)}>
              <polygon points={pts(poly)} fill={ghostColor} />
            </g>
          ))
        : null}
      <g transform={`translate(${dx.toFixed(1)} ${dy.toFixed(1)})`}>{body}</g>
    </>
  );
};

/** Speech balloon: a white ellipse with an ink outline and a tail toward `tail`; text in M PLUS Rounded 800. */
export const Balloon: React.FC<{x: number; y: number; rx: number; ry: number; tail: V; text: string[]; size?: number; a?: number}> = ({x, y, rx, ry, tail, text, size = 46, a = 1}) => {
  const ang = Math.atan2(tail[1] - y, tail[0] - x);
  const b1: V = [x + Math.cos(ang - 0.22) * rx * 0.86, y + Math.sin(ang - 0.22) * ry * 0.86];
  const b2: V = [x + Math.cos(ang + 0.22) * rx * 0.86, y + Math.sin(ang + 0.22) * ry * 0.86];
  return (
    <g opacity={a}>
      <polygon points={pts([b1, tail, b2])} fill={C.white} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={C.white} stroke={C.ink} strokeWidth={5} />
      <polygon points={pts([[b1[0] + (x - b1[0]) * 0.12, b1[1] + (y - b1[1]) * 0.12], tail, [b2[0] + (x - b2[0]) * 0.12, b2[1] + (y - b2[1]) * 0.12]])} fill={C.white} />
      {text.map((t, i) => (
        <text key={i} x={x} y={y + (i - (text.length - 1) / 2) * size * 1.12} textAnchor="middle" dominantBaseline="central" fontFamily={BODY} fontSize={size} fill={C.ink} textRendering="geometricPrecision" letterSpacing={1}>
          {t}
        </text>
      ))}
    </g>
  );
};

/** A jagged impact star (the burst behind a hit). */
export const ImpactStar: React.FC<{x: number; y: number; r: number; spikes?: number; seed?: string; fill?: string; stroke?: string; sw?: number}> = ({x, y, r, spikes = 14, seed = 'star', fill = C.white, stroke = C.ink, sw = 6}) => {
  const p = useMemo(() => {
    const out: V[] = [];
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const k = i % 2 ? 0.48 + 0.1 * rnd(`${seed}i${i}`) : 0.85 + 0.3 * rnd(`${seed}o${i}`);
      out.push([Math.cos(a) * r * k, Math.sin(a) * r * k]);
    }
    return out;
  }, [r, spikes, seed]);
  return <polygon points={pts(p.map(([a, b]) => [a + x, b + y]))} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="miter" />;
};

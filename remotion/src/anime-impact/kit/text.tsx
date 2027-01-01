import React from 'react';
import {BODY, C, HEAD, clamp01, in3, inOut, out3, prog, rnd} from './theme';

const FULL: React.CSSProperties = {position: 'absolute', inset: 0, overflow: 'visible'};

type Paint = {fill: string; stroke: string; strokeW: number};
const Txt: React.FC<{text: string; size: number; font: string; spacing: number; p: Paint}> = ({text, size, font, spacing, p}) => (
  <text
    x={0}
    y={0}
    textAnchor="middle"
    dominantBaseline="central"
    fontFamily={font}
    fontSize={size}
    letterSpacing={spacing}
    fill={p.fill}
    stroke={p.stroke}
    strokeWidth={p.strokeW}
    strokeLinejoin="round"
    paintOrder="stroke"
    textRendering="geometricPrecision"
  >
    {text}
  </text>
);

/**
 * SLAM title: appears at 140% and hits 100% in 3 frames, with a 2-frame white impact silhouette and two smear ghosts,
 * then a slow push while it holds. Thick white stroke, black offset shadow, -6 deg skew. `t` = seconds since the slam,
 * `out` = seconds since its exit began (negative = not yet): it snaps out sideways in 0.2 s.
 */
export const SlamText: React.FC<{
  text: string; t: number; out?: number; x: number; y: number; size: number;
  fill?: string; stroke?: string; strokeW?: number; shadow?: string; shadowD?: number; skew?: number; spacing?: number; font?: string; push?: number;
}> = ({text, t, out = -1, x, y, size, fill = C.red, stroke = C.white, strokeW, shadow = C.ink, shadowD, skew = -6, spacing = 0, font = HEAD, push = 0.03}) => {
  if (t < 0) return null;
  const e = out < 0 ? 0 : prog(out, 0, 0.2);
  if (e >= 1) return null;
  const f = t * 50;
  const sw = strokeW ?? size * 0.12;
  const sd = shadowD ?? size * 0.07;
  let s = f < 3 ? 1 + 0.4 * Math.pow(1 - f / 3, 2) : 1;
  s *= 1 + push * clamp01((t - 0.06) / 3);
  const flash = f < 1 ? 1 : f < 2 ? 0.55 : 0;
  const tx = x - 110 * in3(e), sk = skew - 12 * e, sxx = 1 + 0.18 * e;
  const g = (k: number) => `translate(${tx.toFixed(1)} ${y.toFixed(1)}) skewX(${sk.toFixed(2)}) scale(${(s * k * sxx).toFixed(4)} ${(s * k).toFixed(4)})`;
  return (
    <svg width={1920} height={1080} style={{...FULL, opacity: Math.min(0.999, 1 - inOut(e)), willChange: 'opacity'}}>
      {f < 3
        ? [1.12, 1.24].map((k, i) => (
            <g key={i} transform={g(k)} opacity={i ? 0.14 : 0.3}>
              <Txt text={text} size={size} font={font} spacing={spacing} p={{fill, stroke: fill, strokeW: 0}} />
            </g>
          ))
        : null}
      <g transform={g(1)}>
        <g transform={`translate(${sd} ${sd})`}>
          <Txt text={text} size={size} font={font} spacing={spacing} p={{fill: shadow, stroke: shadow, strokeW: sw}} />
        </g>
        <Txt text={text} size={size} font={font} spacing={spacing} p={{fill, stroke, strokeW: sw}} />
        {flash > 0 ? (
          <g opacity={flash}>
            <Txt text={text} size={size} font={font} spacing={spacing} p={{fill: C.white, stroke: C.white, strokeW: sw}} />
          </g>
        ) : null}
      </g>
    </svg>
  );
};

/**
 * Manga SFX (real Japanese only: ゴゴゴ, ドン, バン): each character pops in at 135% -> 100% in 3 frames, 0.07 s apart,
 * along a direction, and trembles on twos. Ink letters with a white outline, skewed.
 */
export const Sfx: React.FC<{
  chars: string; t: number; out?: number; x: number; y: number; size: number; dir?: number; gap?: number; rot?: number; jitter?: number; fill?: string; stroke?: string; frame: number; seed?: string;
}> = ({chars, t, out = -1, x, y, size, dir = 0, gap = 0.9, rot = -8, jitter = 4, fill = C.ink, stroke = C.white, frame, seed = 'sfx'}) => {
  if (t < 0) return null;
  const e = out < 0 ? 0 : prog(out, 0, 0.22);
  if (e >= 1) return null;
  const list = Array.from(chars);
  const step = Math.floor(frame / 2);
  return (
    <svg width={1920} height={1080} style={{...FULL, opacity: Math.min(0.999, 1 - e), willChange: 'opacity'}}>
      {list.map((ch, i) => {
        const ti = t - i * 0.07;
        if (ti < 0) return null;
        const f = ti * 50;
        const s = (f < 3 ? 1 + 0.35 * Math.pow(1 - f / 3, 2) : 1) * (1 + 0.15 * e);
        const d = i * size * gap;
        const jx = jitter * (rnd(`${seed}x${i}-${step}`) * 2 - 1), jy = jitter * (rnd(`${seed}y${i}-${step}`) * 2 - 1);
        const cx = x + Math.cos(dir) * d + jx, cy = y + Math.sin(dir) * d + jy;
        return (
          <g key={i} transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${rot + (i % 2 ? 4 : -3)}) skewX(-10) scale(${s.toFixed(4)})`}>
            <Txt text={ch} size={size} font={HEAD} spacing={0} p={{fill, stroke, strokeW: size * 0.13}} />
          </g>
        );
      })}
    </svg>
  );
};

/** Anime subtitle: white rounded type with a black outline, slides in with a skew (-8 deg -> 0); fades out sideways. */
export const Subtitle: React.FC<{text: string; t: number; out?: number; x: number; y: number; size?: number; color?: string}> = ({text, t, out = -1, x, y, size = 54, color = C.white}) => {
  if (t < 0) return null;
  const a = out3(prog(t, 0, 0.32));
  const e = out < 0 ? 0 : inOut(prog(out, 0, 0.35));
  if (e >= 1) return null;
  const sk = -8 * (1 - a), dx = -40 * (1 - a) + 30 * e;
  return (
    <svg width={1920} height={1080} style={{...FULL, opacity: Math.min(0.999, a * (1 - e)), willChange: 'opacity'}}>
      <g transform={`translate(${(x + dx).toFixed(1)} ${y}) skewX(${sk.toFixed(2)})`}>
        <g transform="translate(3 4)">
          <Txt text={text} size={size} font={BODY} spacing={1} p={{fill: 'rgba(14,14,20,0.35)', stroke: 'rgba(14,14,20,0.35)', strokeW: size * 0.2}} />
        </g>
        <Txt text={text} size={size} font={BODY} spacing={1} p={{fill: color, stroke: C.ink, strokeW: size * 0.2}} />
      </g>
    </svg>
  );
};

/** Plain label in M PLUS Rounded (stat names, card titles). Positioned by its centre. */
export const Label: React.FC<{text: string; x: number; y: number; size: number; color?: string; anchor?: 'start' | 'middle' | 'end'; spacing?: number; stroke?: string; strokeW?: number}> = ({
  text, x, y, size, color = C.ink, anchor = 'middle', spacing = 1, stroke, strokeW = 0,
}) => (
  <text
    x={x}
    y={y}
    textAnchor={anchor}
    dominantBaseline="central"
    fontFamily={BODY}
    fontSize={size}
    letterSpacing={spacing}
    fill={color}
    stroke={stroke}
    strokeWidth={strokeW}
    strokeLinejoin="round"
    paintOrder="stroke"
    textRendering="geometricPrecision"
  >
    {text}
  </text>
);

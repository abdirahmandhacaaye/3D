// Text the stickman way: punch words are WRITTEN ON left to right like a marker stroke (a soft-edged wipe, the letters
// never move), then their scribble underline draws; captions build word by word (each word fades in, 0.12 s apart).
import {measureText} from '@remotion/layout-utils';
import React, {useId} from 'react';
import {drawP, Ink, underlinePts} from './Ink';
import {C, clamp01, EASE, HAND, LW, MARKER} from './theme';

/** Measured width (call only after useFontsReady() is true). */
export const textW = (text: string, font: string, size: number) => measureText({text, fontFamily: font, fontSize: size, fontWeight: '400'}).width;
const T = {textRendering: 'geometricPrecision' as const, style: {whiteSpace: 'pre' as const}};
const visible = (t: number, at: number, out?: number) => t >= at && (out === undefined || t < out);
const cleanId = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, '');

/** Frames a marker takes to write a word of this many letters. */
export const writeLen = (text: string) => Math.round(Math.min(18, Math.max(9, 4 + text.length * 1.3)));

/**
 * A punch word (Permanent Marker). Written on from `at` (left to right, soft edge, `len` frames), then its scribble
 * underline draws in 0.25 s. x = centre, y = baseline. It leaves at `out` (wiped off left to right in 8 frames).
 */
export const Punch: React.FC<{
  text: string; x: number; y: number; size: number; t: number; at: number; out?: number; color?: string;
  line?: string | null; lineAt?: number; seed?: string; len?: number;
}> = ({text, x, y, size, t, at, out, color = C.ink, line = null, lineAt, seed, len}) => {
  const uid = cleanId(useId());
  const off = out !== undefined ? clamp01((t - out) / 8) : 0;
  if (t < at || off >= 1) return null;
  const wd = textW(text, MARKER, size), L = len ?? writeLen(text);
  const p = EASE.soft(clamp01((t - at) / L));
  const F = size * 0.55, x0 = x - wd / 2 - 4, x1 = x + wd / 2 + 4;
  const edge = x0 - F + (x1 - x0 + F) * p; // white until the edge, then a soft fade to nothing over F px
  const gone = x0 - F + (x1 - x0 + F) * EASE.inOut(off); // leaving: the same wipe, from the left
  const masked = p < 1 || off > 0;
  const la = lineAt ?? L - 2;
  return (
    <g>
      {masked ? (
        <defs>
          <linearGradient id={`g${uid}`} gradientUnits="userSpaceOnUse" x1={off > 0 ? gone : edge} y1={0} x2={off > 0 ? gone + F : edge + F} y2={0}>
            <stop offset={0} stopColor={off > 0 ? '#000' : '#fff'} />
            <stop offset={1} stopColor={off > 0 ? '#fff' : '#000'} />
          </linearGradient>
          <mask id={`m${uid}`} maskUnits="userSpaceOnUse" x={x0 - F - 20} y={y - size * 1.3} width={x1 - x0 + 2 * F + 40} height={size * 1.9}>
            <rect x={x0 - F - 20} y={y - size * 1.3} width={x1 - x0 + 2 * F + 40} height={size * 1.9} fill={`url(#g${uid})`} />
          </mask>
        </defs>
      ) : null}
      <g mask={masked ? `url(#m${uid})` : undefined}>
        <text x={x} y={y} textAnchor="middle" fontFamily={MARKER} fontSize={size} fill={color} {...T}>
          {text}
        </text>
        {line ? (
          <Ink pts={underlinePts(x - wd / 2 - 6, x + wd / 2 + 8, y + size * 0.17)} seed={seed ?? `ul.${text}`} smooth step={34}
            p={drawP(t, at + la, 12)} w={LW * Math.min(1.3, Math.max(0.8, size / 130))} color={line} />
        ) : null}
      </g>
    </g>
  );
};

/**
 * A caption (Patrick Hand): its words fade in one by one (6 frames each, `stagger` apart). *word* = red. The whole line is
 * laid out from the first frame (hidden words keep their place), so it is centred exactly on x and never shifts.
 */
export const Caption: React.FC<{
  text: string; x: number; y: number; t: number; at: number; out?: number; size?: number; color?: string;
  accent?: string; stagger?: number; anchor?: 'start' | 'middle' | 'end'; font?: string;
}> = ({text, x, y, t, at, out, size = 56, color = C.ink, accent = C.red, stagger = 6, anchor = 'middle', font = HAND}) => {
  const fade = out !== undefined ? 1 - clamp01((t - out) / 8) : 1;
  if (t < at || fade <= 0) return null;
  const words = text.split(' ');
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={size} fill={color} opacity={fade < 1 ? EASE.inOut(fade) : undefined} {...T}>
      {words.map((w, i) => {
        const red = w.includes('*');
        return (
          <tspan key={i} fill={red ? accent : undefined} fillOpacity={EASE.out(clamp01((t - at - i * stagger) / 6))}>
            {w.replace(/\*/g, '') + (i < words.length - 1 ? ' ' : '')}
          </tspan>
        );
      })}
    </text>
  );
};

/** A plain label that fades in at `at` (6 frames) and out at `out`. */
export const Label: React.FC<{text: string; x: number; y: number; t: number; at: number; out?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; font?: string}> = ({
  text, x, y, t, at, out, size = 48, color = C.ink, anchor = 'middle', font = HAND,
}) => {
  if (!visible(t, at, out !== undefined ? out + 8 : undefined)) return null;
  const op = EASE.out(clamp01((t - at) / 6)) * (out !== undefined ? 1 - clamp01((t - out) / 8) : 1);
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={size} fill={color} opacity={op} {...T}>
      {text}
    </text>
  );
};

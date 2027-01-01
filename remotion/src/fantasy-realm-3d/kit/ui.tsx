// Original fantasy-game UI, drawn in code: gold Cinzel titles (dark outline, fixed glow, letters fade up, a light
// sweep crosses them), ornament lines that draw from the centre, dark-parchment panels with gold filigree, a world
// nameplate, a quest tracker with a clean-swap counter, an item tooltip, an XP bar. All measured, all transform-moved.
import React, {useEffect, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {measureText} from '@remotion/layout-utils';
import {C, FONT, fontsReady} from './theme';
import {clamp01, inOut, ramp, settle} from './timing';

/** true once the fonts are in (measure nothing before that: measurements are cached) */
export const useFontsReady = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender('fantasy-realm-3d: fonts'));
  useEffect(() => {
    fontsReady().then(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

type Font = {family: string; size: number; weight: number; spacing?: number; italic?: boolean};
/** width of one line in px (letter spacing in em) */
export const textW = (text: string, f: Font) =>
  measureText({
    text,
    fontFamily: f.family,
    fontSize: f.size,
    fontWeight: String(f.weight),
    letterSpacing: f.spacing ? `${f.spacing * f.size}px` : undefined,
    additionalStyles: f.italic ? {fontStyle: 'italic'} : undefined,
  }).width;
/** the biggest size <= f.size (and >= min) at which `text` fits in `width` */
export const fitSize = (text: string, f: Font, width: number, min = 44) => Math.max(min, Math.min(f.size, Math.floor((f.size * width) / textW(text, f))));

const layer: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, willChange: 'opacity', pointerEvents: 'none'};
/** a full-frame layer for one UI element: its own compositing layer, opacity never exactly 1 */
export const Layer: React.FC<{opacity: number; children: React.ReactNode}> = ({opacity, children}) =>
  opacity <= 0.001 ? null : <div style={{...layer, opacity: Math.min(0.999, opacity), transform: 'translateZ(0)'}}>{children}</div>;

// ---- gold title ----------------------------------------------------------------------------------------------------
let uid = 0;
/** Cinzel letters in gold (top-lit gradient), a round dark outline, a fixed soft glow. `reveal(i)` 0..1 per letter
 *  (fade up); `sweep` = where the light band is, 0..1 across the word (outside = none). Drawn at its measured width,
 *  so centre it with `left: cx - width / 2`. */
export const GoldTitle: React.FC<{text: string; size: number; weight?: number; spacing?: number; reveal: (i: number, n: number) => number; sweep?: number; glow?: number; fill?: [string, string, string]; outline?: number}> = ({text, size, weight = 900, spacing = 0.06, reveal, sweep = -1, glow = 1, fill = ['#FFF6D2', C.gold, '#8F5E18'], outline}) => {
  const [id] = useState(() => `gt${uid++}`);
  const f = {family: FONT.title, size, weight, spacing};
  const chars = [...text];
  const xs = chars.map((_, i) => textW(chars.slice(0, i).join(''), f));
  const W = textW(text, f) - spacing * size;
  const pad = Math.round(size * 0.4);
  const H = Math.round(size * 1.5);
  const base = Math.round(size * 1.08);
  const sw = outline ?? Math.max(4, size * 0.075);
  const sx = sweep * W;
  const letters = (paint: React.SVGProps<SVGTextElement>, rise = true) =>
    chars.map((ch, i) => {
      const r = clamp01(reveal(i, chars.length));
      if (r <= 0.001 || ch === ' ') return null;
      return (
        <text key={i} x={pad + xs[i]} y={base + (rise ? (1 - settle(r)) * size * 0.2 : 0)} opacity={inOut(r)} {...paint}>
          {ch}
        </text>
      );
    });
  const font = {fontFamily: FONT.title, fontWeight: weight, fontSize: size, textRendering: 'geometricPrecision' as const};
  return (
    <svg width={W + pad * 2} height={H} style={{overflow: 'visible', display: 'block'}}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1={base - size * 0.72} x2="0" y2={base + size * 0.04} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={fill[0]} />
          <stop offset="0.55" stopColor={fill[1]} />
          <stop offset="1" stopColor={fill[2]} />
        </linearGradient>
        <linearGradient id={`${id}s`} x1={pad + sx - size * 1.2} y1="0" x2={pad + sx + size * 1.2} y2={size * 0.5} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFDF2" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FFFDF2" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFFDF2" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}g`} x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation={size * 0.16} />
        </filter>
      </defs>
      <g style={font} filter={`url(#${id}g)`} opacity={0.55 * glow}>
        {letters({fill: '#FFB347'})}
      </g>
      <g style={font}>{letters({fill: '#140D08', stroke: '#140D08', strokeWidth: sw * 2, strokeLinejoin: 'round'})}</g>
      <g style={font}>{letters({fill: `url(#${id}f)`})}</g>
      {sweep > -0.5 && sweep < 1.5 ? <g style={font}>{letters({fill: `url(#${id}s)`})}</g> : null}
    </svg>
  );
};
/** measured width of a GoldTitle (incl. its padding) */
export const goldTitleW = (text: string, size: number, weight = 900, spacing = 0.06) => textW(text, {family: FONT.title, size, weight, spacing}) - spacing * size + Math.round(size * 0.4) * 2;

// ---- ornament: a gold line that draws out from a centre gem ---------------------------------------------------------
export const Ornament: React.FC<{width: number; k: number; gem?: string}> = ({width, k, gem = C.legendary}) => {
  const [id] = useState(() => `or${uid++}`);
  const half = width / 2;
  const d = inOut(k) * (half - 18);
  const end = clamp01((k - 0.85) / 0.15);
  return (
    <svg width={width} height={28} style={{display: 'block', overflow: 'visible'}}>
      <defs>
        <linearGradient id={id} x1="0" x2={width} y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={C.gold} stopOpacity="0.1" />
          <stop offset="0.5" stopColor={C.goldLight} />
          <stop offset="1" stopColor={C.gold} stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${id})`} strokeLinecap="round" fill="none">
        <path d={`M ${half - 14} 14 L ${half - 14 - d} 14 M ${half + 14} 14 L ${half + 14 + d} 14`} strokeWidth={2.6} />
        <path d={`M ${half - 22} 8.5 L ${half - 22 - d * 0.62} 8.5 M ${half + 22} 8.5 L ${half + 22 + d * 0.62} 8.5`} strokeWidth={1.3} opacity={0.8} />
      </g>
      <g opacity={inOut(clamp01(k * 3))} transform={`translate(${half} 14) scale(${0.6 + 0.4 * settle(clamp01(k * 2.5))})`}>
        <path d="M 0 -11 L 11 0 L 0 11 L -11 0 Z" fill={C.ink} stroke={C.gold} strokeWidth={2} />
        <path d="M 0 -6 L 6 0 L 0 6 L -6 0 Z" fill={gem} />
      </g>
      {end > 0
        ? [-1, 1].map((s) => (
            <path key={s} d="M 0 -4.5 L 4.5 0 L 0 4.5 L -4.5 0 Z" fill={C.gold} opacity={inOut(end)} transform={`translate(${half + s * (half - 6)} 14)`} />
          ))
        : null}
    </svg>
  );
};

// ---- panel: dark parchment, a double gold frame, filigree corners ----------------------------------------------------
export const PanelFrame: React.FC<{w: number; h: number; accent?: string; glow?: number}> = ({w, h, accent = C.gold, glow = 0}) => {
  const [id] = useState(() => `pf${uid++}`);
  const corner = (x: number, y: number, sx: number, sy: number) => (
    <g transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
      <path d="M 4 26 L 4 10 Q 4 4 10 4 L 26 4" fill="none" stroke={accent} strokeWidth={2.4} />
      <path d="M 12 30 Q 12 12 30 12" fill="none" stroke={accent} strokeWidth={1.2} opacity={0.75} />
      <path d="M 4 0 L 8 4 L 4 8 L 0 4 Z" fill={C.goldLight} transform="translate(0 0)" />
    </g>
  );
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2={h} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3B2D21" />
          <stop offset="0.5" stopColor={C.parchment} />
          <stop offset="1" stopColor="#1E1610" />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2={w} y2={h} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={C.goldLight} />
          <stop offset="0.45" stopColor={accent} />
          <stop offset="1" stopColor={C.goldDeep} />
        </linearGradient>
        <filter id={`${id}x`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={14} />
        </filter>
      </defs>
      {glow > 0 ? <rect x={0} y={0} width={w} height={h} rx={16} fill={accent} opacity={0.5 * glow} filter={`url(#${id}x)`} /> : null}
      <rect x={0} y={0} width={w} height={h} rx={14} fill={`url(#${id}b)`} opacity={0.94} stroke="#120C07" strokeWidth={2} />
      <rect x={7} y={7} width={w - 14} height={h - 14} rx={9} fill="none" stroke={`url(#${id}g)`} strokeWidth={2} />
      <rect x={12} y={12} width={w - 24} height={h - 24} rx={6} fill="none" stroke={accent} strokeWidth={0.8} opacity={0.4} />
      {corner(0, 0, 1, 1)}
      {corner(w, 0, -1, 1)}
      {corner(0, h, 1, -1)}
      {corner(w, h, -1, -1)}
    </svg>
  );
};

// ---- a checkbox whose tick draws in ----------------------------------------------------------------------------------
export const Check: React.FC<{k: number; size?: number}> = ({k, size = 34}) => (
  <svg width={size} height={size} viewBox="0 0 34 34" style={{display: 'block'}}>
    <rect x={2} y={2} width={30} height={30} rx={5} fill={C.ink} stroke={C.gold} strokeWidth={2.4} />
    <rect x={6} y={6} width={22} height={22} rx={3} fill={C.gold} opacity={0.22 * inOut(k)} />
    <path d="M 8.5 17.5 L 14.5 23.5 L 26 10" fill="none" stroke={C.goldLight} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - inOut(k)} opacity={k > 0.001 ? 1 : 0} />
  </svg>
);

/** a number that changes by a clean swap: the old one lifts away while the new one rises in (no rolling digits) */
export const Swap: React.FC<{values: string[]; at: number[]; t: number; style: React.CSSProperties; dur?: number}> = ({values, at, t, style, dur = 0.36}) => {
  let i = 0;
  while (i < at.length && t >= at[i]) i++;
  const cur = values[i];
  const a = i > 0 ? at[i - 1] : -1e9;
  // the old value leaves first, the new one arrives just after (they barely overlap, and only when faint)
  const kOut = inOut(ramp(t, a, a + dur * 0.42));
  const kIn = i > 0 ? inOut(ramp(t, a + dur * 0.32, a + dur)) : 1;
  const prev = i > 0 ? values[i - 1] : null;
  return (
    <span style={{position: 'relative', display: 'inline-block', ...style}}>
      <span style={{display: 'inline-block', opacity: kIn, transform: `translateY(${(1 - kIn) * 0.32}em)`}}>{cur}</span>
      {prev !== null && kOut < 1 ? <span style={{position: 'absolute', right: 0, top: 0, opacity: 1 - kOut, transform: `translateY(${-kOut * 0.32}em)`}}>{prev}</span> : null}
    </span>
  );
};

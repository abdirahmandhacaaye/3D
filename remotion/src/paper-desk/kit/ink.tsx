// Ink: hand-drawn paths, draw-on strokes, handwriting that follows a pen nib, headings that ink in, highlighter swipes.
import {measureText} from '@remotion/layout-utils';
import {noise2D} from '@remotion/noise';
import {evolvePath, getLength, getPointAtLength} from '@remotion/paths';
import React from 'react';
import {clamp01, E} from './motion';
import {css, type FontStyle} from './theme';

type P = [number, number];
const n2 = (v: number) => Math.round(v * 100) / 100;
/** Catmull-Rom through the points -> one smooth cubic path. */
export const smooth = (pts: P[]) => {
  let d = `M${n2(pts[0][0])},${n2(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    d += ` C${n2(p1[0] + (p2[0] - p0[0]) / 6)},${n2(p1[1] + (p2[1] - p0[1]) / 6)} ${n2(p2[0] - (p3[0] - p1[0]) / 6)},${n2(p2[1] - (p3[1] - p1[1]) / 6)} ${n2(p2[0])},${n2(p2[1])}`;
  }
  return d;
};
/** A hand-drawn line through the points: resampled at FIXED steps, every sample nudged by seeded smooth noise. */
export const rough = (pts: P[], seed: string, amp = 2.2, step = 16) => {
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  out.push(pts[pts.length - 1]);
  return smooth(out.map(([x, y], i) => [x + amp * noise2D(seed, i * 0.31, 0.5), y + amp * noise2D(seed, 0.5, i * 0.31)]));
};
/** A hand-drawn loop (a circle around something): a bit more than one turn, slightly spiralling, never closing exactly. */
export const roughEllipse = (cx: number, cy: number, rx: number, ry: number, seed: string, turns = 1.1, start = -2.3) => {
  const n = Math.round(56 * turns);
  return smooth(Array.from({length: n + 1}, (_, i): P => {
    const a = start + (i / n) * turns * Math.PI * 2, w = 1 + 0.035 * noise2D(seed, i * 0.16, 2) + 0.06 * (i / n);
    return [cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w];
  }));
};
/** A tick: a short stroke down, then a long one up. */
export const tick = (x: number, y: number, s: number, seed: string) => rough([[x, y], [x + 0.32 * s, y + 0.36 * s], [x + s, y - 0.55 * s]], seed, 1.2, 8);

const lengths = new Map<string, number>();
const lengthOf = (d: string) => lengths.get(d) ?? lengths.set(d, getLength(d)).get(d)!;
/** Where the drawing tool's tip is when `p` of the path has been drawn. */
export const tipAt = (d: string, p: number): {x: number; y: number} => getPointAtLength(d, lengthOf(d) * clamp01(p)) ?? {x: 0, y: 0};
/** A stroke that draws on along its path. `pencil` = grainy graphite, otherwise wet ink. */
export const Stroke: React.FC<{d: string; p: number; color: string; width: number; pencil?: boolean; opacity?: number}> = ({d, p, color, width, pencil, opacity = 1}) => {
  const ev = evolvePath(p <= 0 ? 0 : Math.min(1, p), d);
  return (
    <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={p <= 0 ? 0 : opacity}
      strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} mask={pencil ? 'url(#pd-tooth)' : undefined} />
  );
};
// ---------- text ----------
export const measure = (text: string, f: FontStyle) =>
  measureText({text, fontFamily: f.fontFamily, fontSize: f.fontSize, fontWeight: f.fontWeight, letterSpacing: f.letterSpacing,
    additionalStyles: {fontStyle: f.fontStyle ?? 'normal', fontVariationSettings: f.fontVariationSettings ?? 'normal'}});

const bases = new Map<string, number>();
/** Distance from the top of a line-height:1 box to the baseline (measured in the DOM, cached). */
export const baselineOf = (f: FontStyle) => {
  const key = JSON.stringify(f);
  if (!bases.has(key)) {
    const d = Object.assign(document.createElement('div'), {textContent: 'Hg'}), m = document.createElement('span');
    Object.assign(d.style, {position: 'absolute', top: '-10000px', lineHeight: '1', whiteSpace: 'pre', fontFamily: f.fontFamily, fontSize: `${f.fontSize}px`,
      fontWeight: String(f.fontWeight), fontStyle: f.fontStyle ?? 'normal', fontVariationSettings: f.fontVariationSettings ?? 'normal'});
    Object.assign(m.style, {display: 'inline-block', width: '1px', height: '0px', verticalAlign: 'baseline'});
    document.body.appendChild(d).appendChild(m);
    bases.set(key, m.getBoundingClientRect().bottom - d.getBoundingClientRect().top);
    d.remove();
  }
  return bases.get(key)!;
};

export type WritePlan = {text: string; font: FontStyle; widths: number[]; total: number; base: number};
/** Measure every prefix of the line once, so the pen can ride the letters. */
export const planWrite = (text: string, font: FontStyle): WritePlan => {
  const widths = [0];
  for (let i = 1; i <= text.length; i++) widths.push(measure(text.slice(0, i), font).width);
  return {text, font, widths, total: widths[text.length], base: baselineOf(font)};
};
/** At progress p: the ink edge (px from the left) and the nib, relative to the line's left baseline point. */
export const nibAt = (w: WritePlan, p: number) => {
  const x = w.total * clamp01(p), s = w.font.fontSize; // constant speed along the line
  let i = 0;
  while (i < w.text.length - 1 && w.widths[i + 1] <= x) i++;
  const u = (x - w.widths[i]) / Math.max(1, w.widths[i + 1] - w.widths[i]), space = w.text[i] === ' ';
  // small loops inside each letter, a bob through the x-height, a hop between words
  return {reveal: x, x: x + 0.045 * s * Math.sin(u * Math.PI * 2), y: -s * (space ? 0.4 : 0.16 + 0.22 * (0.5 - 0.5 * Math.cos(u * Math.PI * 2))), lift: space ? 0.22 : 0};
};
/** Handwriting revealed left to right by a soft ink edge. Place the pen with nibAt() so the nib rides that edge. */
export const Handwrite: React.FC<{plan: WritePlan; x: number; y: number; p: number; color: string; rot?: number}> = ({plan, x, y, p, color, rot = 0}) => {
  const pad = Math.round(plan.font.fontSize * 0.6), soft = Math.round(plan.font.fontSize * 0.2);
  const r = p <= 0 ? -soft - 4 : p >= 1 ? 99999 : pad + plan.total * p;
  const mask = `linear-gradient(to right, #000 ${r - soft}px, transparent ${r + 2}px)`;
  return (
    <div style={{position: 'absolute', left: x - pad, top: y - plan.base - pad, padding: pad, color, ...css(plan.font), transform: rot ? `rotate(${rot}deg)` : undefined, transformOrigin: `${pad}px ${pad + plan.base}px`,
      WebkitMaskImage: mask, maskImage: mask, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskSize: '100% 100%', maskSize: '100% 100%'}}>
      {plan.text}
    </div>
  );
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',');
/** One glyph group inking in: a soft 3 px copy blooms first, the sharp letter soaks in over it. Fixed blur radius. */
const inkStyle = (color: string, p: number): React.CSSProperties => {
  const a = E.inOut(clamp01(p)), soft = 0.8 * Math.min(1, clamp01(p) * 3) * (1 - a), c = rgb(color);
  return {color: `rgba(${c},${a.toFixed(4)})`, textShadow: `0 0 3px rgba(${c},${soft.toFixed(4)}), 0 0 1px rgba(${c},${(soft * 0.6).toFixed(4)})`};
};
type InkProps = {text: string; font: FontStyle; color: string; t: number; dur?: number; stagger?: number};
const ink = (parts: string[], {font, color, t}: InkProps, dur: number, stagger: number) => (
  <span style={css(font)}>{parts.map((ch, i) => <span key={i} style={inkStyle(color, (t - i * stagger) / dur)}>{ch}</span>)}</span>
);
/** Heading that inks in letter by letter (t in seconds since the reveal started). */
export const InkIn: React.FC<InkProps> = ({dur = 0.42, stagger = 0.05, ...o}) => ink([...o.text], o, dur, stagger);
/** Same ink, word by word (quotes); each word keeps its trailing space. */
export const InkWords: React.FC<InkProps> = ({dur = 0.55, stagger = 0.16, ...o}) => ink(o.text.split(/(?<= )/), o, dur, stagger);
/** Highlighter swipe: rough-edged band, multiply, grows left to right (p already eased in-out), darker where the marker paused. */
export const Highlight: React.FC<{id: string; x: number; y: number; w: number; h: number; p: number; color?: string; rot?: number}> = ({id, x, y, w, h, p, color = '#FFE45C', rot = -1.5}) => {
  const edge = (y: number, z: number) => Array.from({length: 13}, (_, i): P => [(i / 12) * w, y + 1.6 * noise2D(id, i * 0.7, z)]);
  const top = edge(-h / 2, 1), bot = edge(h / 2, 9), lean = h * 0.18; // chisel tip: slanted ends
  const d = `M${-lean},${-h / 2} ${top.map(([a, b]) => `L${n2(a)},${n2(b)}`).join(' ')} L${w + lean},${-h / 2 + 2} L${w - lean},${h / 2} ${[...bot].reverse().map(([a, b]) => `L${n2(a)},${n2(b)}`).join(' ')} L${-lean * 2},${h / 2 - 1} Z`;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: x, top: y, overflow: 'visible', mixBlendMode: 'multiply'}}>
      <defs>
        <clipPath id={`${id}-c`}><rect x={-h} y={-h} width={(w + 2 * h) * clamp01(p)} height={2 * h} /></clipPath>
        <clipPath id={`${id}-b`}><path d={d} /></clipPath>
      </defs>
      <g transform={`rotate(${rot})`} clipPath={`url(#${id}-c)`} opacity={p <= 0 ? 0 : 1}>
        <path d={d} fill={color} opacity={0.82} />
        <g clipPath={`url(#${id}-b)`}>
          <rect x={-h} y={-h} width={h * 0.9} height={2 * h} fill={color} opacity={0.4} />
          <rect x={w - h * 0.4} y={-h} width={h * 1.4} height={2 * h} fill={color} opacity={0.4} />
          <path d={`M${-h},${-h * 0.18} L${w + h},${-h * 0.15}`} stroke="#fff" strokeOpacity={0.22} strokeWidth={2} />
          <path d={`M${-h},${h * 0.22} L${w + h},${h * 0.2}`} stroke="#fff" strokeOpacity={0.15} strokeWidth={1.5} />
        </g>
      </g>
    </svg>
  );
};

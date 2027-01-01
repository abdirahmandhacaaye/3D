import React from 'react';
import {C, EASE, EASE_OUT, MONO, OSWALD, SERIF, TEXT_SHADOW, clamp01, mix, prog} from './theme';

/**
 * Documentary title: fades in while its letterspacing slowly tightens (0.25em -> 0.06em over 1.6 s); exits by fading
 * as it opens a touch. Centre it with a flex parent; paddingLeft balances the trailing letterspace.
 */
export const SpacedTitle: React.FC<{
  text: string;
  t: number;
  inAt: number;
  outAt: number;
  size: number;
  fps: number;
  color?: string;
  font?: string;
  weight?: number;
  italic?: boolean;
  from?: number;
  to?: number;
  style?: React.CSSProperties;
}> = ({text, t, inAt, outAt, size, fps, color = C.cream, font = SERIF, weight = 700, italic = false, from = 0.25, to = 0.06, style}) => {
  if (t < inAt || t >= outAt) return null;
  const p = prog(t, inAt, 1.6 * fps, EASE_OUT);
  const o = prog(t, outAt - 0.5 * fps, 0.5 * fps);
  const op = prog(t, inAt, 0.8 * fps) * (1 - o);
  const sp = mix(from, to, p) + 0.04 * o;
  return (
    <div
      style={{
        fontFamily: font,
        fontSize: size,
        fontWeight: weight,
        fontStyle: italic ? 'italic' : 'normal',
        color,
        letterSpacing: `${sp}em`,
        paddingLeft: `${sp}em`,
        whiteSpace: 'pre',
        lineHeight: 1,
        opacity: Math.min(0.999, op),
        textShadow: TEXT_SHADOW,
        transform: 'translateZ(0)',
        willChange: 'opacity',
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** Gold hairline that draws out from its centre, with a small diamond in the middle; retracts on exit. */
export const Hairline: React.FC<{t: number; inAt: number; outAt: number; width: number; fps: number; diamond?: boolean}> = ({t, inAt, outAt, width, fps, diamond = true}) => {
  if (t < inAt || t >= outAt) return null;
  const s = prog(t, inAt, 0.9 * fps) * (1 - prog(t, outAt - 0.45 * fps, 0.45 * fps));
  const dp = prog(t, inAt + 0.5 * fps, 0.4 * fps, EASE_OUT) * (1 - prog(t, outAt - 0.45 * fps, 0.3 * fps));
  return (
    <div style={{position: 'relative', width, height: 14}}>
      <div style={{position: 'absolute', left: 0, top: 6, width, height: 2, background: `linear-gradient(90deg, rgba(201,164,76,0) 0%, ${C.gold} 16%, ${C.gold} 84%, rgba(201,164,76,0) 100%)`, transform: `scaleX(${s.toFixed(4)})`}} />
      {diamond ? <div style={{position: 'absolute', left: width / 2 - 6, top: 1, width: 12, height: 12, background: C.gold, transform: `rotate(45deg) scale(${dp.toFixed(3)})`}} /> : null}
    </div>
  );
};

/** Typed text (dates, data) in mono at ~14 characters a second, a block caret while typing; fades on exit. */
export const TypeOn: React.FC<{text: string; t: number; inAt: number; outAt: number; size: number; fps: number; cps?: number; color?: string; font?: string}> = ({
  text,
  t,
  inAt,
  outAt,
  size,
  fps,
  cps = 14,
  color = C.cream,
  font = MONO,
}) => {
  if (t < inAt || t >= outAt) return null;
  const n = Math.min(text.length, Math.floor(((t - inAt) / fps) * cps));
  const typing = n < text.length || t - inAt < (text.length / cps + 0.5) * fps;
  const caretOn = typing && Math.floor((t - inAt) / (fps * 0.25)) % 2 === 0;
  const op = 1 - prog(t, outAt - 0.4 * fps, 0.4 * fps);
  return (
    <div style={{fontFamily: font, fontWeight: 500, fontSize: size, lineHeight: 1, color, whiteSpace: 'pre', textShadow: TEXT_SHADOW, opacity: Math.min(0.999, op), willChange: 'opacity'}}>
      {text.slice(0, n)}
      <span style={{display: 'inline-block', width: size * 0.55, height: size * 0.82, marginLeft: 4, verticalAlign: '-0.08em', background: C.gold, opacity: caretOn ? 0.9 : 0}} />
    </div>
  );
};

/** Date slate (top-left): a gold Oswald label, a hairline, then the date types on. Exits before the beat ends. */
export const DateSlate: React.FC<{label: string; date: string; t: number; dur: number; fps: number; x?: number; y?: number}> = ({label, date, t, dur, fps, x = 120, y = 100}) => {
  const out = dur - 0.15 * fps;
  if (t < 0 || t >= out) return null;
  const lo = prog(t, 0.1 * fps, 0.5 * fps) * (1 - prog(t, out - 0.45 * fps, 0.45 * fps));
  const hp = prog(t, 0.25 * fps, 0.7 * fps) * (1 - prog(t, out - 0.45 * fps, 0.45 * fps));
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      <div style={{fontFamily: OSWALD, fontWeight: 500, fontSize: 32, lineHeight: 1, letterSpacing: '0.26em', color: C.gold, textShadow: TEXT_SHADOW, opacity: Math.min(0.999, lo), willChange: 'opacity'}}>{label}</div>
      <div style={{width: 220, height: 2, margin: '16px 0 18px', background: C.gold, transformOrigin: 'left center', transform: `scaleX(${hp.toFixed(4)})`, opacity: 0.9}} />
      <TypeOn text={date} t={t} inAt={0.55 * fps} outAt={out} size={52} fps={fps} />
    </div>
  );
};

/** Darkens the top-left corner behind a slate so it reads over any map. */
export const CornerShade: React.FC<{opacity: number}> = ({opacity}) =>
  opacity <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1100, height: 560, opacity: Math.min(0.999, clamp01(opacity)), background: 'radial-gradient(ellipse 70% 70% at 0% 0%, rgba(6,9,11,0.78) 0%, rgba(6,9,11,0.45) 45%, rgba(6,9,11,0) 100%)', willChange: 'opacity'}} />
  );

export {EASE};

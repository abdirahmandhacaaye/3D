import React from 'react';
import {BODY, C, TITLE, clamp01} from './theme';

// EDUCATIONAL CARDS: frosted-glass panels for facts (faked with gradients: no backdrop filter, which shimmers when the
// card moves). An overline + title, a divider that draws, then rows that slide in one by one. Plain type only: a big
// value over a small caption, no icons or badges beside the words. Text: values 36-40 px, captions 32 px. Facts must be
// true (or marked SAMPLE).
const op = (x: number) => Number(Math.min(0.999, Math.max(0, x)).toFixed(4));

/** A glass card. p = 0..1 reveal, q = 0..1 exit. Its height follows its content. */
export const InfoCard: React.FC<{x: number; y: number; w: number; overline?: string; title?: string; p: number; q?: number; pad?: string; children?: React.ReactNode}> = ({x, y, w, overline, title, p, q = 0, pad = '30px 36px 32px', children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, opacity: op(clamp01(p) * (1 - clamp01(q))), transform: `translateY(${((1 - clamp01(p)) * 26 + clamp01(q) * 12).toFixed(2)}px)`, willChange: 'opacity'}}>
    <div
      style={{
        position: 'relative',
        borderRadius: 26,
        padding: pad,
        overflow: 'hidden',
        background: 'linear-gradient(150deg, rgba(120,150,255,0.2) 0%, rgba(40,70,190,0.1) 45%, rgba(10,24,90,0.3) 100%), rgba(9,17,60,0.68)',
        border: '2px solid rgba(220,230,255,0.26)',
        boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.26), 0 30px 80px rgba(0,4,20,0.55)',
      }}
    >
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(120% 70% at 12% 0%, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 60%)'}} />
      <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 3, background: 'linear-gradient(90deg, rgba(157,180,255,0) 0%, #9DB4FF 30%, #DCE6FF 50%, #9DB4FF 70%, rgba(157,180,255,0) 100%)', opacity: 0.85}} />
      <div style={{position: 'relative'}}>
        {overline ? <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 32, letterSpacing: '0.18em', color: C.ice, lineHeight: 1}}>{overline}</div> : null}
        {title ? <div style={{fontFamily: TITLE, fontWeight: 700, fontSize: 50, color: C.white, letterSpacing: '0.04em', marginTop: overline ? 14 : 0, lineHeight: 1.05}}>{title}</div> : null}
        {children}
      </div>
    </div>
  </div>
);

export const Divider: React.FC<{p: number}> = ({p}) => (
  <div style={{height: 2, marginTop: 20, background: 'rgba(220,230,255,0.4)', transformOrigin: '0 50%', transform: `scaleX(${clamp01(p).toFixed(4)})`}} />
);

/** a big value + a small caption under it */
export const StatRow: React.FC<{value: string; caption: string; p: number; size?: number}> = ({value, caption, p, size = 36}) => (
  <div style={{marginTop: 24, opacity: op(p), transform: `translateX(${((1 - clamp01(p)) * 18).toFixed(2)}px)`}}>
    <div style={{fontFamily: TITLE, fontWeight: 600, fontSize: size, color: C.white, lineHeight: 1.08, letterSpacing: '0.02em', whiteSpace: 'nowrap'}}>{value}</div>
    <div style={{fontFamily: BODY, fontWeight: 600, fontSize: 32, color: C.ice, letterSpacing: '0.12em', marginTop: 4, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{caption}</div>
  </div>
);

/** a labelled comparison bar: frac = 0..1 of the track, grows with p */
export const BarRow: React.FC<{label: string; value: string; frac: number; p: number; color: string}> = ({label, value, frac, p, color}) => (
  <div style={{marginTop: 22, opacity: op(Math.min(1, p * 2))}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 18, whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 32, color: C.ice, letterSpacing: '0.14em'}}>{label}</div>
      <div style={{fontFamily: TITLE, fontWeight: 600, fontSize: 34, color: C.white, letterSpacing: '0.02em'}}>{value}</div>
    </div>
    <div style={{marginTop: 12, height: 14, borderRadius: 7, background: 'rgba(157,180,255,0.16)', overflow: 'hidden'}}>
      <div style={{width: `${(Math.max(0.012, frac) * clamp01(p) * 100).toFixed(2)}%`, height: '100%', borderRadius: 7, background: `linear-gradient(90deg, ${color}, #FFFFFF)`, boxShadow: `0 0 12px ${color}`}} />
    </div>
  </div>
);

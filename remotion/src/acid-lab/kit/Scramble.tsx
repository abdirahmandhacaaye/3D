import React from 'react';
import {random} from 'remotion';

const GLYPHS = '!<>-_/[]{}=+*^?#%&01XZ$';
/**
 * Scramble-decode: each letter flickers through seeded random glyphs (new glyph every 2 frames), then locks to its
 * final letter, left to right over `dur` seconds. Before `outAt` it scrambles again right to left and cuts out.
 * Every letter keeps the width of its final letter, so the line never shifts.
 */
export const Scramble: React.FC<{
  text: string;
  t: number;
  inAt: number;
  outAt?: number;
  dur?: number;
  seed: string;
  style?: React.CSSProperties;
  fps?: number;
}> = ({text, t, inAt, outAt = Infinity, dur = 0.6, seed, style, fps = 50}) => {
  if (t < inAt || t >= outAt) return null;
  const n = Math.max(1, text.length - 1);
  return (
    <div style={{whiteSpace: 'pre', transform: 'translateZ(0)', ...style}}>
      {text.split('').map((ch, i) => {
        if (ch === ' ') return <span key={i}> </span>;
        const lockAt = inAt + 2 + (i / n) * dur * fps;
        const unlockAt = Number.isFinite(outAt) ? outAt - 0.3 * fps + ((n - i) / n) * 0.22 * fps : Infinity;
        const locked = t >= lockAt && t < unlockAt;
        const g = GLYPHS[Math.floor(random(`${seed}-${i}-${Math.floor(t / 2)}`) * GLYPHS.length)];
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block'}}>
            <span style={{visibility: locked ? 'visible' : 'hidden'}}>{ch}</span>
            {locked ? null : <span style={{position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center', opacity: 0.8}}>{g}</span>}
          </span>
        );
      })}
    </div>
  );
};

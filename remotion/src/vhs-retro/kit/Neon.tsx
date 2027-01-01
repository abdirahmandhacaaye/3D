import React from 'react';
import {random} from 'remotion';
import {NEON, neonGlow} from './theme';

// Ignition: off/on over 10 frames, then steady. Run backwards to switch a letter off.
const PATTERN = [1, 0, 0, 1, 0, 1, 1, 0, 1, 1];
/**
 * Neon tube title. Unlit tubes stay faintly visible; each letter ignites after its own seeded delay (within `spread`
 * seconds) with a flicker, then hums steady with a fixed-radius glow. Before `outAt` the letters flicker off.
 * `core` = the near-white colour of a lit tube, `color` = its glow.
 */
export const NeonText: React.FC<{
  text: string;
  t: number;
  inAt: number;
  outAt?: number;
  color: string;
  core: string;
  size: number;
  seed: string;
  spread?: number;
  font?: string;
  style?: React.CSSProperties;
  fps?: number;
}> = ({text, t, inAt, outAt = Infinity, color, core, size, seed, spread = 0.5, font = NEON, style, fps = 50}) => {
  if (t < inAt || t >= outAt) return null;
  return (
    <div style={{fontFamily: font, fontSize: size, lineHeight: 1, whiteSpace: 'pre', transform: 'translateZ(0)', ...style}}>
      {text.split('').map((ch, i) => {
        if (ch === ' ') return <span key={i}> </span>;
        const k = Math.floor(t - (inAt + random(`${seed}${i}`) * spread * fps));
        let lit = k < 0 ? 0 : k < PATTERN.length ? PATTERN[k] : 1;
        if (Number.isFinite(outAt)) {
          const kd = Math.floor(t - (outAt - 12 - Math.floor(random(`${seed}o${i}`) * 8)));
          if (kd >= 0) lit = kd < PATTERN.length ? PATTERN[PATTERN.length - 1 - kd] : 0;
        }
        return (
          <span key={i} style={{color: lit ? core : color, opacity: lit ? 1 : 0.18, textShadow: lit ? neonGlow(color) : 'none'}}>
            {ch}
          </span>
        );
      })}
    </div>
  );
};

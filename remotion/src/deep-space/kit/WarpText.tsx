import React from 'react';
import {C, EASE_IN, EASE_OUT, TITLE, clamp01} from './theme';

// "Warp-in": each letter arrives from deep space: big, blurred, spread out, then settles sharp.
// Exit: the letters spread out again and fade with a light blur. Per-letter offsets keep the word centred.
export const WarpText: React.FC<{
  text: string;
  t: number; // frames since the beat started
  inAt: number; // frame the reveal starts
  outAt?: number; // frame the exit starts
  size: number;
  weight?: number;
  font?: string;
  color?: string;
  tracking?: number;
  glow?: boolean;
  fps?: number;
}> = ({text, t, inAt, outAt, size, weight = 800, font = TITLE, color = C.white, tracking = 0.04, glow = true, fps = 50}) => {
  const chars = [...text];
  const mid = (chars.length - 1) / 2;
  const stagger = 0.03 * fps;
  const dur = 0.7 * fps;
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        whiteSpace: 'pre',
        fontFamily: font,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1,
        color,
        letterSpacing: `${tracking}em`,
        textShadow: glow ? '0 0 26px rgba(110,150,255,0.38)' : undefined,
        transform: 'translateZ(0)',
      }}
    >
      {chars.map((ch, i) => {
        if (ch === ' ') return <span key={i} style={{display: 'inline-block', width: '0.34em'}} />;
        const pin = EASE_OUT(clamp01((t - inAt - i * stagger) / dur));
        const pout = outAt === undefined ? 0 : EASE_IN(clamp01((t - outAt - i * stagger * 0.5) / (0.5 * fps)));
        const blur = (1 - pin) * 10 + pout * 6;
        const dx = (i - mid) * ((1 - pin) * 0.35 + pout * 0.28) * size;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: Math.min(0.999, pin * (1 - pout)),
              filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
              transform: `translateX(${dx.toFixed(2)}px) scale(${(1.5 - 0.5 * pin).toFixed(4)})`,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

/** Small caps line that fades/slides up (for subtitles under a warp title). */
export const SubLine: React.FC<{text: string; p: number; q?: number; size?: number; font: string; color?: string; tracking?: number}> = ({text, p, q = 0, size = 34, font, color = C.ice, tracking = 0.3}) => (
  <div
    style={{
      fontFamily: font,
      fontWeight: 600,
      fontSize: size,
      letterSpacing: `${tracking}em`,
      color,
      textAlign: 'center',
      opacity: Math.min(0.999, p * (1 - q)),
      transform: `translateY(${(1 - p) * 14 - q * 8}px) translateZ(0)`,
      paddingLeft: `${tracking}em`,
    }}
  >
    {text}
  </div>
);

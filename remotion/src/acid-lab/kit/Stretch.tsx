import React from 'react';
import {ANY, C, EXPO_IN, EXPO_OUT, GLOW, mix, prog, vf} from './theme';

/**
 * "Stretch-in": the word cuts in narrow and heavy (wdth 50), holds 2 frames, then expands to `to` width in 0.35 s
 * (expo-out) while its tracking tightens. Exit: it snaps back narrow in 0.22 s and cuts out at `outAt`.
 * `wght` may change every frame (a breathing weight).
 */
export const Stretch: React.FC<{
  text: string;
  t: number;
  inAt: number;
  outAt?: number;
  size: number;
  color?: string;
  wght?: number;
  to?: number;
  glow?: boolean;
  lineHeight?: number;
  style?: React.CSSProperties;
  fps?: number;
}> = ({text, t, inAt, outAt = Infinity, size, color = C.acid, wght = 900, to = 150, glow = true, lineHeight = 0.9, style, fps = 50}) => {
  if (t < inAt || t >= outAt) return null;
  const pIn = prog(t, inAt + 2, 0.35 * fps, EXPO_OUT);
  const pOut = Number.isFinite(outAt) ? prog(t, outAt - 0.22 * fps, 0.22 * fps, EXPO_IN) : 0;
  const w = mix(50, to, pIn) - (to - 50) * 0.9 * pOut;
  const ls = mix(0.14, -0.01, pIn) + 0.08 * pOut;
  return (
    <div
      style={{
        fontFamily: ANY,
        fontSize: size,
        lineHeight,
        fontWeight: Math.round(wght),
        fontVariationSettings: vf(w, wght),
        letterSpacing: `${ls.toFixed(4)}em`,
        marginRight: `${(-ls).toFixed(4)}em`,
        color,
        textShadow: glow ? GLOW : undefined,
        whiteSpace: 'pre',
        transform: 'translateZ(0)',
        ...style,
      }}
    >
      {text}
    </div>
  );
};

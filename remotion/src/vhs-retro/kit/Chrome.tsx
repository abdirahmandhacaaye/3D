import React from 'react';
import {CHROME, RUSSO} from './theme';

/** A four-point sparkle. */
export const Star: React.FC<{x: number; y: number; p: number; size?: number}> = ({x, y, p, size = 70}) => {
  if (p <= 0 || p >= 1) return null;
  const s = Math.sin(Math.PI * p);
  const r = size * s;
  const w = r * 0.16;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <g transform={`translate(${x} ${y}) rotate(${(p * 40).toFixed(1)})`} opacity={Math.min(0.999, s * 1.3)}>
        <circle r={r * 0.45} fill="#FFFFFF" opacity={0.35} />
        <path d={`M0 ${-r} L${w} ${-w} L${r} 0 L${w} ${w} L0 ${r} L${-w} ${w} L${-r} 0 L${-w} ${-w} Z`} fill="#FFFFFF" />
      </g>
    </svg>
  );
};

/**
 * 80s chrome logo: chrome gradient letters with a white edge, a deep purple extrusion behind them, a magenta rim glow
 * and a glint (a white band clipped to the letters) that sweeps across while `glint` goes 0 -> 1.
 */
export const ChromeText: React.FC<{text: string; size: number; glint: number; skew?: number; style?: React.CSSProperties}> = ({text, size, glint, skew = -8, style}) => {
  const depth = Math.round(size * 0.05);
  const ext = Array.from({length: depth}, (_, i) => `${i + 1}px ${i + 1}px 0 ${i < depth * 0.6 ? '#3A1670' : '#1E0A40'}`).join(', ');
  const g = -30 + glint * 160;
  const base: React.CSSProperties = {fontFamily: RUSSO, fontSize: size, lineHeight: 1, whiteSpace: 'pre', letterSpacing: '0.02em'};
  return (
    <div style={{position: 'relative', transform: `skewX(${skew}deg) translateZ(0)`, ...style}}>
      <div style={{...base, color: '#3A1670', textShadow: `${ext}, 0 0 40px rgba(255,46,136,0.55)`}}>{text}</div>
      <div style={{...base, position: 'absolute', left: 0, top: 0, background: CHROME, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextStroke: `${Math.max(1.5, size * 0.008)}px #F4F7FF`}}>
        {text}
      </div>
      {glint > 0 && glint < 1 ? (
        <div
          style={{
            ...base,
            position: 'absolute',
            left: 0,
            top: 0,
            background: `linear-gradient(115deg, rgba(255,255,255,0) ${g - 9}%, rgba(255,255,255,0.95) ${g}%, rgba(255,255,255,0) ${g + 9}%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          {text}
        </div>
      ) : null}
    </div>
  );
};

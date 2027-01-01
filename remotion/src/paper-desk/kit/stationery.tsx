// Stationery: sticky notes, paper clips, washi tape. Needs <KitDefs/> mounted once.
import {noise2D} from '@remotion/noise';
import React from 'react';
import {clamp01, E, seg} from './motion';
import {paperTile} from './textures';
import {sh} from './theme';

/**
 * Slap-down for anything that lands on the desk (t = seconds since it started flying in).
 * It glides in lifted, then slaps: scale 1.06 -> 1, the shadow tightens, the rotation settles.
 */
export const slap = (t: number, from: {dx: number; dy: number; rot: number}, rot: number, fly = 0.42, press = 0.14) => {
  const g = E.out(seg(t, 0, fly)), down = E.inOut(seg(t, fly - 0.06, fly - 0.06 + press));
  return {dx: from.dx * (1 - g), dy: from.dy * (1 - g), rot: from.rot + (rot - from.rot) * g, lift: 1 - down, on: t > 0};
};
/** A sticky note: (x, y) = centre at rest; dx/dy/rot/lift come from slap(). The bottom edge curls up a little. */
export const StickyNote: React.FC<{x: number; y: number; size?: number; color: string; dx?: number; dy?: number; rot: number; lift: number; children?: React.ReactNode}> = ({
  x, y, size = 330, color, dx = 0, dy = 0, rot, lift, children,
}) => (
  <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${1 + 0.06 * lift})`}}>
    {/* the curled bottom throws a softer, longer shadow */}
    <div style={{position: 'absolute', left: size * 0.05, right: size * 0.03, bottom: 2, height: size * 0.45, borderRadius: `0 0 ${size * 0.5}px ${size * 0.5}px / 0 0 ${size * 0.06}px ${size * 0.06}px`,
      boxShadow: `${5 + 16 * lift}px ${12 + 18 * lift}px 16px ${sh(0.2 - 0.06 * lift)}`}} />
    <div style={{position: 'absolute', inset: 0, backgroundColor: color, overflow: 'hidden',
      backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.035) 0%, rgba(0,0,0,0) 22%, rgba(255,255,255,0) 62%, rgba(255,255,255,0.2) 92%, rgba(0,0,0,0.04) 100%), url(${paperTile()})`,
      boxShadow: `inset 0 0 24px rgba(120,90,40,0.07), inset 1px 1px 0 rgba(255,255,255,0.5), 0 0 0 0.5px ${sh(0.14)}, 0 1px 2px ${sh(0.34 * (1 - lift))}, ${4 + 18 * lift}px ${6 + 22 * lift}px 22px ${sh(0.16 + 0.1 * lift)}`}}>
      {children}
    </div>
  </div>
);

const CLIP = 'M20,34 L20,86 A6,6 0 0 1 8,86 L8,16 A10,10 0 0 1 28,16 L28,92 A14,14 0 0 1 0,92 L0,22';
/** A steel paper clip (about 150 px long at scale 1.4). (x, y) = its centre. */
export const PaperClip: React.FC<{x: number; y: number; rot: number; scale?: number}> = ({x, y, rot, scale = 1.4}) => (
  <svg width={1} height={1} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <g transform={`rotate(${rot}) scale(${scale}) translate(-14 -53)`} fill="none" strokeLinecap="round">
      {/* the shadow offset is turned back by the clip's rotation, so it always falls down-right */}
      <path d={CLIP} stroke={sh(0.4)} strokeWidth={3.4} transform={`rotate(${-rot} 14 53) translate(2.4 3.2) rotate(${rot} 14 53)`} filter="url(#pd-b1)" />
      <path d={CLIP} stroke="url(#pd-clipmetal)" strokeWidth={3} />
      <path d={CLIP} stroke="rgba(255,255,255,0.7)" strokeWidth={0.9} transform="translate(-0.5 -0.6)" />
    </g>
  </svg>
);
/** A strip of washi tape with torn ends. p = how much of it has been laid down (it is applied from one end). */
export const WashiTape: React.FC<{id: string; x: number; y: number; rot: number; w?: number; h?: number; colors?: [string, string]; p?: number}> = ({
  id, x, y, rot, w = 230, h = 58, colors = ['#F6B3C6', '#FCE6EC'], p = 1,
}) => {
  const edge = (x0: number, dir: number) => Array.from({length: 9}, (_, i) => `L${(x0 + dir * (i % 2 ? 4 : 0) + 2 * noise2D(id, i, dir)).toFixed(1)},${(-h / 2 + (i / 8) * h).toFixed(1)}`);
  const d = `M${-w / 2},${-h / 2} L${w / 2},${-h / 2} ${edge(w / 2, 1).join(' ')} L${-w / 2},${h / 2} ${edge(-w / 2, -1).reverse().join(' ')} Z`;
  const q = E.inOut(clamp01(p)), lift = 1 - E.out(clamp01((p - 0.45) / 0.55)); // laid down slightly lifted, smoothed flat as it finishes
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
      <defs>
        <pattern id={`${id}-st`} width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={18} height={18} fill={colors[1]} /><rect width={9} height={18} fill={colors[0]} /></pattern>
        <clipPath id={`${id}-c`}><rect x={-w / 2 - 8} y={-h} width={(w + 16) * q} height={2 * h} /></clipPath>
      </defs>
      <g transform={`rotate(${rot}) scale(${1 + 0.025 * lift})`} clipPath={`url(#${id}-c)`} opacity={q <= 0 ? 0 : 1}>
        {/* shadow offset turned back by the rotation, so it falls down-right like every other shadow */}
        <path d={d} fill={sh(0.16 + 0.06 * lift)} transform={`rotate(${-rot}) translate(${1.5 + 3.5 * lift} ${2.5 + 5.5 * lift}) rotate(${rot})`} filter="url(#pd-b1)" />
        <path d={d} fill={`url(#${id}-st)`} opacity={0.82} />
        <path d={d} fill="url(#pd-sheen)" />
        <path d={`M${-w / 2},${-h / 2 + 1} L${w / 2},${-h / 2 + 1}`} stroke="rgba(255,255,255,0.45)" strokeWidth={1} />
      </g>
    </svg>
  );
};

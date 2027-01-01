import React from 'react';
import {C, OSD_SHADOW, VT} from './theme';

export type OsdIcon = 'play' | 'rew' | 'stop' | 'eject' | 'none';
/** VCR transport icons, drawn in code. */
export const Icon: React.FC<{kind: OsdIcon; size: number; color?: string}> = ({kind, size, color = C.osd}) => {
  if (kind === 'none') return null;
  const s = size;
  const sh = {filter: 'drop-shadow(3px 3px 0 rgba(0,0,0,0.85))'};
  return (
    <svg width={s * (kind === 'rew' ? 1.5 : 1)} height={s} viewBox={`0 0 ${kind === 'rew' ? 150 : 100} 100`} style={{...sh, display: 'block'}}>
      {kind === 'play' ? <path d="M18 10 L88 50 L18 90 Z" fill={color} /> : null}
      {kind === 'rew' ? (
        <>
          <path d="M72 12 L12 50 L72 88 Z" fill={color} />
          <path d="M138 12 L78 50 L138 88 Z" fill={color} />
        </>
      ) : null}
      {kind === 'stop' ? <rect x={18} y={18} width={64} height={64} fill={color} /> : null}
      {kind === 'eject' ? (
        <>
          <path d="M50 10 L90 58 L10 58 Z" fill={color} />
          <rect x={10} y={70} width={80} height={16} fill={color} />
        </>
      ) : null}
    </svg>
  );
};

/** The VCR tracking meter: TRACKING over a row of cells, the marker steps cell to cell (stepped retro UI). */
export const TrackingMeter: React.FC<{cx: number; y: number; idx: number; size?: number}> = ({cx, y, idx, size = 64}) => {
  const n = 11;
  const cell = Math.round(size * 0.42);
  return (
    <div style={{position: 'absolute', left: cx - 500, width: 1000, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: size * 0.28, fontFamily: VT, fontSize: size, lineHeight: 1, color: C.osd, textShadow: OSD_SHADOW, letterSpacing: '0.04em'}}>
      <div>TRACKING</div>
      <div style={{display: 'flex', alignItems: 'center', gap: cell * 0.36}}>
        <span style={{marginRight: cell * 0.3}}>-</span>
        {Array.from({length: n}, (_, i) => (
          <div key={i} style={{width: cell, height: i === idx ? cell * 1.7 : cell, background: i === idx ? C.osd : 'rgba(244,246,255,0.42)', boxShadow: '3px 3px 0 rgba(0,0,0,0.85)'}} />
        ))}
        <span style={{marginLeft: cell * 0.3}}>+</span>
      </div>
    </div>
  );
};

/** VCR on-screen display text: VT323, white, hard black drop, appears instantly. */
export const Osd: React.FC<{x: number; y: number; text: string; size?: number; icon?: OsdIcon; iconFirst?: boolean; color?: string; align?: 'left' | 'right'}> = ({
  x,
  y,
  text,
  size = 84,
  icon = 'none',
  iconFirst = false,
  color = C.osd,
  align = 'left',
}) => (
  <div
    style={{
      position: 'absolute',
      [align === 'left' ? 'left' : 'right']: align === 'left' ? x : 1920 - x,
      top: y,
      display: 'flex',
      alignItems: 'center',
      gap: size * 0.25,
      flexDirection: iconFirst ? 'row-reverse' : 'row',
      fontFamily: VT,
      fontSize: size,
      lineHeight: 1,
      color,
      textShadow: OSD_SHADOW,
      letterSpacing: '0.04em',
    }}
  >
    <span>{text}</span>
    <Icon kind={icon} size={size * 0.62} color={color} />
  </div>
);

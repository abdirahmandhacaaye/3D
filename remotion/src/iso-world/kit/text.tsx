import React from 'react';
import {BODY, C, HEAD, clamp01, in2, soft} from './theme';

const layer: React.CSSProperties = {position: 'absolute', inset: 0, willChange: 'opacity', transform: 'translateZ(0)', pointerEvents: 'none'};

/**
 * Headline that pop-builds: every word rises from behind its own mask on a soft spring (3% overshoot) while its
 * 4 px shadow grows. `t` = seconds since the build starts, `out` = seconds since the exit starts (negative = not yet).
 */
export const PopTitle: React.FC<{words: string[]; t: number; out?: number; x: number; y: number; size: number; accent?: number; stagger?: number; color?: string}> = ({
  words, t, out = -1, x, y, size, accent = -1, stagger = 0.11, color = C.navy,
}) => {
  if (t < 0) return null;
  return (
    <div style={{...layer, opacity: 0.999}}>
      <div style={{position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: size * 0.26, whiteSpace: 'nowrap'}}>
        {words.map((w, i) => {
          const pIn = soft(t - i * stagger, 12);
          const pOut = out < 0 ? 0 : in2(clamp01((out - i * 0.05) / 0.32));
          const rise = (1 - pIn) + pOut;
          const sh = 4 * clamp01(pIn) * (1 - pOut);
          return (
            <span key={i} style={{display: 'inline-block', overflow: 'hidden', padding: `${size * 0.12}px 4px ${size * 0.16}px`, margin: `${-size * 0.12}px -4px ${-size * 0.16}px`}}>
              <span
                style={{
                  display: 'inline-block',
                  fontFamily: HEAD,
                  fontWeight: 700,
                  fontSize: size,
                  lineHeight: 1,
                  letterSpacing: '0.005em',
                  color: i === accent ? C.coral : color,
                  transform: `translateY(${(rise * 118).toFixed(2)}%)`,
                  textShadow: `0 ${sh.toFixed(2)}px 0 rgba(43,45,110,0.16)`,
                }}
              >
                {w}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Lexend caption under a title (fades + rises a touch, no mask). */
export const Caption: React.FC<{text: string; t: number; out?: number; x: number; y: number; size?: number; color?: string; bg?: boolean}> = ({text, t, out = -1, x, y, size = 34, color = C.ink, bg = false}) => {
  const a = clamp01(t / 0.45) * (1 - clamp01(out / 0.3));
  if (a <= 0) return null;
  return (
    <div style={{...layer, opacity: Math.min(0.999, a)}}>
      <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, ${((1 - clamp01(t / 0.45)) * 14).toFixed(2)}px)`, fontFamily: BODY, fontWeight: 400, fontSize: size, color, whiteSpace: 'nowrap', letterSpacing: '0.01em', ...(bg ? {background: 'rgba(255,248,238,0.9)', borderRadius: 999, padding: `${size * 0.3}px ${size * 0.7}px`, boxShadow: '0 4px 0 rgba(43,45,110,0.08)'} : {})}}>
        {text}
      </div>
    </div>
  );
};

/**
 * Leader-line label: a dot lands on the object, the line draws along the 30 degree iso angle, then a pill unfolds
 * sideways. anchor = screen point of the object. dir = +1 (up-right) or -1 (up-left). t/out in seconds.
 */
export const Leader: React.FC<{anchor: [number, number]; dir?: 1 | -1; down?: boolean; len?: number; text: string; dot?: string; t: number; out?: number; size?: number}> = ({
  anchor, dir = 1, down = false, len = 150, text, dot = C.coral, t, out = -1, size = 44,
}) => {
  if (t < 0) return null;
  const o = out < 0 ? 0 : out;
  const pDot = soft(t, 14) * (1 - clamp01((o - 0.45) / 0.2));
  const pLine = clamp01((t - 0.15) / 0.4) * (1 - clamp01((o - 0.18) / 0.3));
  const ease = (v: number) => 1 - Math.pow(1 - v, 3);
  const pPill = clamp01((t - 0.45) / 0.42) * (1 - clamp01(o / 0.25));
  const L = len * ease(pLine);
  const vy = down ? 0.5 : -0.5;
  const ex = anchor[0] + dir * L * 0.866, ey = anchor[1] + L * vy;
  const tipX = anchor[0] + dir * len * 0.866, tipY = anchor[1] + len * vy;
  const pp = ease(pPill);
  return (
    <div style={{...layer, opacity: 0.999}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {L > 0.5 ? <line x1={anchor[0]} y1={anchor[1]} x2={ex} y2={ey} stroke={C.navy} strokeWidth={3.5} strokeLinecap="round" /> : null}
        <circle cx={anchor[0]} cy={anchor[1]} r={11 * pDot} fill="#FFFFFF" />
        <circle cx={anchor[0]} cy={anchor[1]} r={6.5 * pDot} fill={dot} />
      </svg>
      {pp > 0.001 ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            transform: `translate(${(tipX + dir * 6).toFixed(2)}px, ${tipY.toFixed(2)}px) translate(${dir > 0 ? 0 : -100}%, -50%)`,
            clipPath: dir > 0 ? `inset(-12px ${((1 - pp) * 100).toFixed(2)}% -12px 0 round 999px)` : `inset(-12px 0 -12px ${((1 - pp) * 100).toFixed(2)}% round 999px)`,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 14, background: '#FFFFFF', borderRadius: 999, padding: `${size * 0.26}px ${size * 0.55}px`, boxShadow: '0 5px 0 rgba(43,45,110,0.12)', whiteSpace: 'nowrap'}}>
            <div style={{width: size * 0.32, height: size * 0.32, borderRadius: 99, background: dot}} />
            <div style={{fontFamily: BODY, fontWeight: 600, fontSize: size, lineHeight: 1, color: C.navy, letterSpacing: '0.02em'}}>{text}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

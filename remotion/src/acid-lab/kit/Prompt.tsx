import React from 'react';
import {C, GLOW, MONO, cursorOn} from './theme';

/** A terminal prompt line: "> " + text + a block cursor. cursor: solid while typing, blink when idle. y = line centre. */
export const Prompt: React.FC<{x: number; y: number; text: string; cursor: 'solid' | 'blink' | 'none'; frame: number; size?: number}> = ({
  x,
  y,
  text,
  cursor,
  frame,
  size = 44,
}) => {
  const show = cursor === 'solid' || (cursor === 'blink' && cursorOn(frame));
  return (
    <div style={{position: 'absolute', left: x, top: y - size * 0.7, height: size * 1.4, display: 'flex', alignItems: 'center', fontFamily: MONO, fontSize: size, color: C.acid, textShadow: GLOW, whiteSpace: 'pre', transform: 'translateZ(0)'}}>
      <span>{`> ${text}`}</span>
      <span style={{display: 'inline-block', width: size * 0.56, height: size * 1.02, background: C.acid, opacity: show ? 0.95 : 0, boxShadow: GLOW.replace(/,.*$/, ''), marginLeft: 2}} />
    </div>
  );
};
/** Characters typed at `cps` since frame `at`. */
export const typed = (text: string, t: number, at: number, cps: number, fps = 50) => text.slice(0, Math.max(0, Math.floor(((t - at) / fps) * cps)));

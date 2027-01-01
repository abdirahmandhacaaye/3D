import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, MONO} from './theme';

const RAMP = ' .:-=+*#%@';
/**
 * A full-screen field of monospace characters. `level(col, row)` (0..1) picks each character from a density ramp,
 * so any noise field becomes ASCII art. Built as one string per row: cheap even at 130 x 45 characters.
 */
export const AsciiField: React.FC<{level: (c: number, r: number) => number; cell?: number; color?: string; opacity?: number}> = ({
  level,
  cell = 24,
  color = C.acid,
  opacity = 0.92,
}) => {
  const cols = Math.ceil(1920 / (cell * 0.612)) + 1;
  const rows = Math.ceil(1080 / cell);
  const lines: string[] = [];
  for (let r = 0; r < rows; r++) {
    let s = '';
    for (let c = 0; c < cols; c++) {
      const v = level(c, r);
      s += v <= 0 ? ' ' : RAMP[Math.min(RAMP.length - 1, Math.floor(v * RAMP.length))];
    }
    lines.push(s);
  }
  return (
    <AbsoluteFill style={{fontFamily: MONO, fontSize: cell, lineHeight: `${cell}px`, color, opacity, whiteSpace: 'pre', textShadow: '0 0 8px rgba(194,255,61,0.3)'}}>
      {lines.map((l, r) => (
        <div key={r} style={{height: cell}}>
          {l}
        </div>
      ))}
    </AbsoluteFill>
  );
};
/** Cell size helpers so effects can aim at a screen point. */
export const asciiCell = (x: number, y: number, cell = 24) => ({c: x / (cell * 0.612), r: y / cell});

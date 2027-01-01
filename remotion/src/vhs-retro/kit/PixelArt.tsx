import React from 'react';
import {random} from 'remotion';
import {C} from './theme';

const W = 64;
const Hh = 36;
let ART: string[][] | null = null;
/** A 64 x 36 pixel-art synthwave scene, generated once (dithered sky bands, striped sun, mountains, grid floor). */
const art = () => {
  if (ART) return ART;
  const sky = ['#0A0320', C.night, C.purple, '#5A1460', '#8A1F6E'];
  const g: string[][] = [];
  const horizon = 22;
  const mtn = Array.from({length: W}, (_, x) => {
    const a = Math.sin(x * 0.35) * 2.2 + Math.sin(x * 0.13 + 1) * 3 + random(`m${x}`) * 1.5;
    return Math.round(horizon - 3 - Math.max(0, a + 2));
  });
  for (let y = 0; y < Hh; y++) {
    const row: string[] = [];
    for (let x = 0; x < W; x++) {
      let c: string;
      if (y < horizon) {
        const f = (y / horizon) * (sky.length - 1);
        const i = Math.floor(f);
        const frac = f - i;
        c = (x + y) % 2 === 0 && frac > 0.5 ? sky[Math.min(sky.length - 1, i + 1)] : sky[i];
        if (y < 12 && random(`st${x}-${y}`) > 0.97) c = '#FFFFFF';
        const dx = x - 32;
        const dy = y - 17;
        if (dx * dx + dy * dy <= 81) {
          const stripe = y >= 17 && (y === 17 || y === 19 || y === 21);
          if (!stripe) c = y < 13 ? C.yellow : y < 17 ? C.orange : C.magenta;
        }
        const m = mtn[x];
        if (y >= m && Math.abs(x - 32) > 9) c = y === m ? C.magenta : '#2B0F54';
      } else if (y === horizon) {
        c = '#FF6FB0';
      } else {
        c = '#14062E';
        const d = y - horizon;
        if ([1, 2, 4, 7, 11].includes(d)) c = C.magenta;
        for (let k = -7; k <= 7; k++) if (Math.round(32 + k * d * 0.9) === x) c = C.magenta;
      }
      row.push(c);
    }
    g.push(row);
  }
  ART = g;
  return g;
};

/** Draws the pixel art at `px` per pixel, revealing `rows` rows from the top (like an old image loading). */
export const PixelArt: React.FC<{x: number; y: number; px: number; rows: number}> = ({x, y, px, rows}) => {
  const g = art();
  const rects: React.ReactNode[] = [];
  for (let j = 0; j < Math.min(Hh, rows); j++) for (let i = 0; i < W; i++) rects.push(<rect key={`${i}-${j}`} x={i * px} y={j * px} width={px} height={px} fill={g[j][i]} />);
  return (
    <svg width={W * px} height={Hh * px} style={{position: 'absolute', left: x, top: y}} shapeRendering="crispEdges">
      {rects}
    </svg>
  );
};
export const PIXEL_W = W;
export const PIXEL_H = Hh;

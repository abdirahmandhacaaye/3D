// Couverture YouTube de « La chambre » : fond blanc, à gauche la chambre en désordre (sticker), à droite Momo les deux bras levés.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BoilCtx, boilAt} from '../kit/boil';
import {FACE, Shadow, Stick} from '../kit/Stick';
import {C, LW, MARKER, useFontsReady} from '../kit/theme';
import {frontStand} from '../scenes/common';
import {Cat, Chair, Decor, G, type Item, MESS, Room, Thing} from './props';

const KINDS: Item[0][] = ['t', 'p', 'S', 'b', 't', 's', 'o', 'p', 't', 'b'];
const r = (i: number, a: number) => ((Math.sin(i * 12.9898 + a * 78.233) * 43758.5453) % 1 + 1) % 1;
// des tas de vêtements partout : sol, lit, bureau, et qui débordent du placard
const EXTRA: Item[] = [
  ...Array.from({length: 46}, (_, i): Item => [KINDS[i % KINDS.length], 60 + r(i, 1) * 1860, G - 6 - r(i, 2) * 70, r(i, 3) * 360 - 180]),
  ...Array.from({length: 14}, (_, i): Item => [KINDS[(i + 3) % KINDS.length], 130 + r(i, 4) * 430, 690 - r(i, 5) * 80, r(i, 6) * 120 - 60]),
  ...Array.from({length: 10}, (_, i): Item => [KINDS[(i + 5) % KINDS.length], 1400 + r(i, 7) * 360, 680 - r(i, 8) * 50, r(i, 9) * 90 - 45]),
  ...Array.from({length: 16}, (_, i): Item => [KINDS[(i + 1) % KINDS.length], 1120 + r(i, 10) * 180, 480 + r(i, 11) * 440, r(i, 12) * 200 - 100]),
];

export const Cover: React.FC<{v?: number}> = () => {
  const ready = useFontsReady();
  const s = 2.35, x = 1560, gy = 1030;
  const pose = {...frontStand(x, gy, s, {}, 26), aS: 128, aE: 30, bS: -128, bE: -30, tilt: -3};
  const PX = 40, PY = 200, PW = 1100, PH = 840, k = 0.88;
  return (
    <BoilCtx.Provider value={boilAt(0)}>
      <AbsoluteFill style={{background: '#FFFFFF'}}>
        {ready ? (
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
            <defs>
              <clipPath id="pan"><rect x={PX} y={PY} width={PW} height={PH} rx={40} /></clipPath>
              <filter id="sh"><feDropShadow dx={0} dy={10} stdDeviation={12} floodOpacity={0.25} /></filter>
            </defs>
            {/* le sticker : la chambre en désordre */}
            <g transform={`rotate(-2 ${PX + PW / 2} ${PY + PH / 2})`}>
              <rect x={PX - 16} y={PY - 16} width={PW + 32} height={PH + 32} rx={52} fill="#FFFFFF" filter="url(#sh)" />
              <g clipPath="url(#pan)">
                <g transform={`translate(${PX - 90 * k} ${PY - 150 * k}) scale(${k})`}>
                  <Decor t={0} />
                  <Room mess={1} noChair door={1} bulge={0.8} />
                  <Chair x={1290} pile={1} />
                  {MESS.map((it, i) => <Thing key={`m${i}`} it={it} i={i} />)}
                  {EXTRA.map((it, i) => <g key={`e${i}`} style={{filter: `hue-rotate(${[0, 150, 60, 250, 0, 110, 300][i % 7]}deg) saturate(1.2)`}}><Thing it={it} i={800 + i} /></g>)}
                  <Cat x={700} y={G} k={0.9} t={0} eyes="happy" sock />
                </g>
              </g>
              <rect x={PX} y={PY} width={PW} height={PH} rx={40} fill="none" stroke={C.ink} strokeWidth={LW * 1.4} />
            </g>
            {/* le titre */}
            <g transform="rotate(-2 600 110)">
              <text x={610} y={158} textAnchor="middle" fontFamily={MARKER} fontSize={112} fill={C.ink}>JAMAIS <tspan fill={C.red}>RANGÉE ?!</tspan></text>
            </g>
            {/* Momo, les deux bras levés */}
            <Shadow x={x} ground={gy} s={s} />
            <Stick pose={pose} s={s} lw={LW * 1.2} face={{...FACE.shock, sweat: 1}} look={-0.5} hands={['open', 'open']} seed="momo" />
          </svg>
        ) : null}
      </AbsoluteFill>
    </BoilCtx.Provider>
  );
};

// Text the cut-out way. Titles = white paper letters on a thick ink backing, SLAPPED down one word per held frame,
// then lying perfectly still. Captions = paper strips that slide in on fours with the words already on them.
// All three are screen space (put them after the Camera) and take local STEPPED frames (ts, at, out).
import React from 'react';
import {measureText} from '@remotion/layout-utils';
import {BODY, C, rnd, shade, slapScale, TITLE, useFontsReady} from './theme';
import {box, P, ptsPath, tornLine} from './paper';

const abs: React.CSSProperties = {position: 'absolute', left: 0, top: 0};
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={10} height={10} style={{...abs, overflow: 'visible'}}>{children}</svg>;
export const titleW = (text: string, size: number) => measureText({text, fontFamily: TITLE, fontSize: size, fontWeight: '400'}).width;
export const bodyW = (text: string, size: number, weight: '800' | '900' = '900') => measureText({text, fontFamily: BODY, fontSize: size, fontWeight: weight}).width;

/** One cut-paper word (white letters, ink backing, fibres) drawn around its own centre. */
export const PaperWord: React.FC<{text: string; size: number; w: number; fill?: string; lifted?: boolean}> = ({text, size, w, fill = C.paper, lifted}) => {
  const W = w + size, H = size * 1.9;
  const t = {x: W / 2, y: H / 2 + size * 0.36, textAnchor: 'middle' as const, fontFamily: TITLE, fontSize: size, textRendering: 'geometricPrecision' as const};
  return (
    <svg width={W} height={H} style={{...abs, left: -W / 2, top: -H / 2, overflow: 'visible'}}>
      <g filter={`url(#cc-s${lifted ? 4 : 2})`}>
        <text {...t} fill={C.ink} stroke={C.ink} strokeWidth={size * 0.2} strokeLinejoin="round">{text}</text>
        <text {...t} fill={fill}>{text}</text>
        <text {...t} fill="url(#cc-t1)">{text}</text>
      </g>
    </svg>
  );
};

const FLY = [0, -14, -70, -230, -560, -1100]; // exit: each word peels up and away, one step after the other
/**
 * A title slapped on word by word. at[i] = when word i slaps, out = when the words peel off. Centred on cx
 * (measured), shrinks to fit maxW. Rotation per word is seeded (+-4 deg); once down, a word never moves.
 */
export const SlapTitle: React.FC<{words: string[]; at: number[]; out: number; ts: number; cx: number; y: number; size: number; maxW: number; fill?: string; seed?: number}> = ({words, at, out, ts, cx, y, size, maxW, fill, seed = 1}) => {
  const ok = useFontsReady();
  if (!ok) return null;
  const total0 = words.reduce((a, w) => a + titleW(w, size), 0) + size * 0.3 * (words.length - 1) + size * 0.24;
  const fs = total0 > maxW ? (size * maxW) / total0 : size, gap = fs * 0.3;
  const widths = words.map((w) => titleW(w, fs));
  let acc = cx - (widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1)) / 2;
  return (
    <>
      {words.map((w, i) => {
        const x = acc + widths[i] / 2;
        acc += widths[i] + gap;
        const k = Math.floor((ts - at[i]) / 4), e = Math.floor((ts - out) / 4) - i;
        if (k < 0 || e >= FLY.length - 1) return null;
        const fly = (ee: number) => (ee < 0 ? 0 : FLY[Math.min(FLY.length - 1, ee)]);
        const base = rnd(`${seed}-r${i}`) * 4;
        const sc = e >= 0 ? 1 + Math.min(e + 1, 3) * 0.04 : slapScale(k);
        const rot = base + (k === 0 ? base * 0.4 : 0) + (e > 0 ? e * 3 * Math.sign(base || 1) : 0);
        const dy = fly(e);
        return (
          <div key={w + i} style={{...abs, transform: `translate(${x.toFixed(1)}px, ${(y + dy).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc})`}}>
            <PaperWord text={w} size={fs} w={widths[i]} fill={fill} lifted={k === 0 || e >= 0} />
          </div>
        );
      })}
    </>
  );
};

const STRIP_IN = [-1, -0.36, -0.1, -0.02, 0];
const STRIP_OUT = [0, 0.04, 0.16, 0.42, 0.9, 1.6];
/**
 * Subtitle strip: a torn cream paper strip with the speaker's coloured name tab, sliding in from the left on fours
 * (big steps first, then smaller ones as it lands), holding still, then sliding out to the right.
 */
export const Strip: React.FC<{text: string; who?: string; color?: string; at: number; out: number; ts: number; cx: number; y: number; maxW: number; seed?: number; size?: number}> = ({text, who, color = C.red, at, out, ts, cx, y, maxW, seed = 3, size = 50}) => {
  const ok = useFontsReady();
  if (!ok || ts < at) return null;
  const tabFs = 34, tabW = who ? titleW(who, tabFs) + 40 : 0;
  const fs = bodyW(text, size) + tabW + 110 > maxW ? (size * (maxW - tabW - 110)) / bodyW(text, size) : size;
  const W = bodyW(text, fs) + 96 + (who ? tabW - 20 : 0), H = fs * 1.9, x0 = -W / 2, y0 = -H / 2;
  const kIn = Math.floor((ts - at) / 4), kOut = Math.floor((ts - out) / 4);
  if (kOut >= STRIP_OUT.length) return null;
  const travelIn = cx + W / 2 + 140, travelOut = 2060 - cx + W / 2;
  const offAt = (ki: number, ko: number) => (ko >= 0 ? STRIP_OUT[ko] * travelOut : STRIP_IN[Math.max(0, Math.min(ki, STRIP_IN.length - 1))] * travelIn);
  const off = offAt(kIn, kOut);
  const top = tornLine(seed, [x0 + 10, y0], [x0 + W - 10, y0], 1.6, 26), bot = tornLine(seed + 1, [x0 + W - 10, y0 + H], [x0 + 10, y0 + H], 1.6, 26);
  const right = tornLine(seed + 2, [x0 + W - 10, y0], [x0 + W - 10, y0 + H], 7, 7), left = tornLine(seed + 3, [x0 + 10, y0 + H], [x0 + 10, y0], 7, 7);
  const d = ptsPath([...top, ...right.slice(1), ...bot.slice(1), ...left.slice(1)]);
  return (
    <div style={{...abs, transform: `translate(${(cx + off).toFixed(1)}px, ${y}px) rotate(-1.2deg)`}}>
      <Svg>
        <g filter="url(#cc-s3)">
          <P d={d} fill={C.cream} tex={seed} />
        </g>
        <rect x={x0 + W - 70} y={y0 - 14} width={64} height={30} fill="#F3E6B6" opacity={0.78} transform={`rotate(8 ${x0 + W - 38} ${y0})`} />
        {who ? (
          <g transform={`rotate(-3 ${x0 + tabW / 2} 0)`}>
            <P d={box(seed + 7, x0 - 18, -tabFs * 0.95, tabW, tabFs * 1.9, 6)} fill={color} tex={seed + 1} sh={1} />
            <text x={x0 - 18 + tabW / 2} y={tabFs * 0.36} textAnchor="middle" fontFamily={TITLE} fontSize={tabFs} fill={C.paper} stroke={shade(color, -0.45)} strokeWidth={5} paintOrder="stroke" strokeLinejoin="round" textRendering="geometricPrecision">{who}</text>
          </g>
        ) : null}
        <text x={x0 + 48 + (who ? tabW - 20 : 0)} y={fs * 0.36} fontFamily={BODY} fontWeight={900} fontSize={fs} fill={C.ink} textRendering="geometricPrecision">{text}</text>
      </Svg>
    </div>
  );
};

const LABEL_OUT = [0.94, 0.74, 0.48, 0.22];
/** A paper card with a short line (MEANWHILE..., labels): slaps on, holds, lifts off. */
export const Label: React.FC<{text: string; at: number; out: number; ts: number; x: number; y: number; size?: number; bg?: string; ink?: string; rot?: number; font?: 'title' | 'body'; seed?: number}> = ({text, at, out, ts, x, y, size = 44, bg = C.yellow, ink = C.ink, rot = -2, font = 'title', seed = 9}) => {
  const ok = useFontsReady();
  const k = Math.floor((ts - at) / 4), e = Math.floor((ts - out) / 4);
  if (!ok || k < 0 || e >= LABEL_OUT.length) return null;
  const W = (font === 'title' ? titleW(text, size) : bodyW(text, size)) + size * 1.2, H = size * 1.75;
  return (
    <div style={{...abs, transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${e >= 0 ? LABEL_OUT[e] : slapScale(k)})`}}>
      <Svg>
        <g filter={`url(#cc-s${k === 0 || e >= 0 ? 4 : 3})`}>
          <P d={box(seed, -W / 2, -H / 2, W, H, 5)} fill={bg} tex={seed} />
        </g>
        <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={font === 'title' ? TITLE : BODY} fontWeight={font === 'title' ? 400 : 900} fontSize={size} fill={ink} textRendering="geometricPrecision">{text}</text>
      </Svg>
    </div>
  );
};

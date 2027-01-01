// Paper Desk theme: palette, fonts and the font-ready gate.
import {loadVariableFont} from '@remotion/google-fonts/Fraunces';
import {loadFont as loadKalam} from '@remotion/google-fonts/Kalam';
import {useEffect, useState, type CSSProperties} from 'react';
import {continueRender, delayRender} from 'remotion';

const fraunces = loadVariableFont('normal', {subsets: ['latin']}); // variable: wght + SOFT + WONK + opsz
const frauncesItalic = loadVariableFont('italic', {subsets: ['latin']});
const kalam = loadKalam('normal', {weights: ['400', '700'], subsets: ['latin']});

export const FRAUNCES = fraunces.fontFamily;
export const KALAM = kalam.fontFamily;

export const C = {
  paper: '#FBF8F1', dot: '#E2DACB', oak: '#A6764A',
  navy: '#1D2B4F', pen: '#2350D8', marker: '#FFE45C', pink: '#FF8FB1', red: '#D9453B', graphite: '#4E5157',
  noteYellow: '#FFE58A', notePink: '#FFC2D1', noteBlue: '#BDE7FF',
};
/** warm brown shadow (light from the top-left, shadows fall bottom-right) */
export const sh = (a: number) => `rgba(74,48,22,${Math.max(0, a).toFixed(4)})`;

export type FontStyle = {fontFamily: string; fontSize: number; fontWeight: number; fontStyle?: 'normal' | 'italic'; fontVariationSettings?: string; letterSpacing?: string};
/** Fraunces with SOFT 100: soft, warm, bookish headings */
export const heading = (size: number, weight = 700, italic = false): FontStyle => ({
  fontFamily: FRAUNCES, fontSize: size, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', fontVariationSettings: "'SOFT' 100, 'WONK' 0",
});
/** Kalam handwriting */
export const hand = (size: number, weight = 400): FontStyle => ({fontFamily: KALAM, fontSize: size, fontWeight: weight});
/** small printed labels */
export const label = (size: number): FontStyle => ({...heading(size, 500), letterSpacing: '0.14em'});
export const css = (f: FontStyle): CSSProperties => ({...f, lineHeight: 1, whiteSpace: 'pre'});

let isReady = false;
const ready = Promise.all([fraunces.waitUntilDone(), frauncesItalic.waitUntilDone(), kalam.waitUntilDone()]).then(() => void (isReady = true));
/** Mount text only once the fonts are in: a measurement taken earlier is cached with the fallback font. */
export const useFontsReady = () => {
  const [handle] = useState(() => (isReady ? null : delayRender('paper-desk fonts')));
  const [ok, setOk] = useState(isReady);
  useEffect(() => void (ok || ready.then(() => setOk(true))), [ok]);
  useEffect(() => void (ok && handle !== null && continueRender(handle)), [ok, handle]); // only after the text has been committed
  return ok;
};

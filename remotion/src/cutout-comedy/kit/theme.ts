// Cut-out Comedy theme: craft-paper palette, fonts, easing, the 12.5 fps "on fours" clock and the font-ready gate.
import {loadFont as loadLuckiest} from '@remotion/google-fonts/LuckiestGuy';
import {loadFont as loadNunito} from '@remotion/google-fonts/Nunito';
import {useEffect, useState} from 'react';
import {continueRender, delayRender, Easing, random} from 'remotion';

const lucky = loadLuckiest('normal', {weights: ['400'], subsets: ['latin']});
const nunito = loadNunito('normal', {weights: ['800', '900'], subsets: ['latin']});
export const TITLE = lucky.fontFamily; // titles, signs, punch words (white fill + thick ink backing)
export const BODY = nunito.fontFamily; // captions, labels, bubbles (800-900)

// Saturated construction-paper colours. Pieces are FLAT colours; texture and light come from the paper overlay.
export const C = {
  sky: '#7CC6F2', skyPale: '#A9DBF6', grass: '#67B852', grassDark: '#4C9A40', grassPale: '#8CCB6E', leaf: '#3D8B3A',
  red: '#E2453C', redDark: '#B8322B', yellow: '#F7C844', orange: '#F28C38', purple: '#8A5CC7', purpleDark: '#6B44A3',
  blue: '#3F7FD0', blueDark: '#2D5FA8', pink: '#F29BA4', teal: '#3FB7A9', brown: '#8A5A3C', brownDark: '#5E3B26',
  cream: '#FBF3DF', paper: '#FFFDF6', card: '#C99B66', cardDark: '#A87B4A', grey: '#9EA3A8', greyDark: '#6B7076',
  road: '#5F646B', skin1: '#F5C9A0', skin2: '#C68A5A', skin3: '#8D5A3B', ink: '#1E1E1E', pin: '#D9A93F',
};

export const STEP = 4; // 50 fps / 4 = 12.5 fps: every paper piece moves "on fours", like stop-motion
/** The stepped frame: sample ALL paper animation at this (the camera alone runs on the smooth 50 fps clock). */
export const onFours = (f: number) => Math.floor(f / STEP) * STEP;

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
export const EASE = {
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  soft: Easing.bezier(0.45, 0, 0.55, 1),
};
/** Eased 0..1 progress of the window [from, from + len] in frames. */
export const prog = (t: number, from: number, len: number, ease: (x: number) => number = EASE.inOut) =>
  ease(clamp01((t - from) / Math.max(1, len)));
/** Darker (k < 0) or lighter (k > 0) shade of a hex colour: the next sheet of paper in the pack. */
export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), t = k < 0 ? 0 : 255, a = Math.abs(k);
  const ch = (v: number) => Math.round(v + (t - v) * a);
  return `#${((1 << 24) | (ch(n >> 16) << 16) | (ch((n >> 8) & 255) << 8) | ch(n & 255)).toString(16).slice(1)}`;
};
/** A puppet breathing on a hold: the body rises 2 px and settles over ~2.2 s, sampled on the stepped clock (sub-pixel
 *  steps, so it reads as life, never as a jump). seed shifts the phase so a crowd never breathes in sync. */
export const breathe = (sf: number, seed = 0) => -1 + Math.cos(((sf + seed * 13) / 110) * Math.PI * 2);
/** Seeded -1..1 (deterministic, never Math.random). */
export const rnd = (key: string | number) => random(`cc-${key}`) * 2 - 1;
/** Paper-slap settle on held frames: lifted in the air (big, longer shadow), then laid down flat in two smaller steps,
 *  never bouncing past 1. Index = steps since the slap. */
export const SLAP = [1.16, 1.05, 1.01, 1];
export const slapScale = (stepsIn: number) => (stepsIn < 0 ? 0 : SLAP[Math.min(SLAP.length - 1, stepsIn)]);

let isReady = false;
const ready = Promise.all([lucky.waitUntilDone(), nunito.waitUntilDone()]).then(() => void (isReady = true));
/** Mount measured text only once the fonts are in (a measurement taken earlier is cached with the fallback font). */
export const useFontsReady = () => {
  const [handle] = useState(() => (isReady ? null : delayRender('cutout fonts')));
  const [ok, setOk] = useState(isReady);
  useEffect(() => void (ok || ready.then(() => setOk(true))), [ok]);
  useEffect(() => void (ok && handle !== null && continueRender(handle)), [ok, handle]);
  return ok;
};

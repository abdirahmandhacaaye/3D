import {loadFont as loadDela} from '@remotion/google-fonts/DelaGothicOne';
import {loadFont as loadRounded} from '@remotion/google-fonts/MPLUSRounded1c';
import {random} from 'remotion';

// Dela Gothic One for huge titles and manga SFX, M PLUS Rounded 1c 800 for labels and subtitles.
// Japanese fonts ship as numbered unicode slices: load only latin + the slices holding our glyphs
// (第 1 話 ゴ ド ン バ 最 終 章). If you add new Japanese words, add the slices that contain them.
const SLICES = ['latin', '[97]', '[112]', '[113]', '[115]', '[117]', '[118]', '[119]'] as never[];
export const HEAD = loadDela('normal', {weights: ['400'], subsets: SLICES}).fontFamily;
export const BODY = loadRounded('normal', {weights: ['800'], subsets: SLICES}).fontFamily;

/** Clean cel-anime palette: one ink, one paper, impact red, highlight yellow, a day sky and a sunset. */
export const C = {
  ink: '#0E0E14', paper: '#FAFAF7', red: '#FF2D3D', yellow: '#FFE14D', white: '#FFFFFF',
  skyTop: '#2F8FEA', sky: '#4FB3FF', skyLow: '#BFE6FF',
  cloud: '#FFFFFF', cloudShade: '#DCEBFA', cloudDeep: '#B7D2F0',
  duskTop: '#7B5FB0', dusk: '#FF8FA3', duskLow: '#FFB86B',
  duskCloud: '#FFE6CF', duskShade: '#F2A3B5', duskDeep: '#C98AB0',
  tone: '#BDBDC6', night: '#14142A', iris: '#FFB547', irisDeep: '#7A1E10', rim: '#FFF3C4',
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0..1 progress of x between a and b. */
export const prog = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));
export const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const out3 = (t: number) => 1 - Math.pow(1 - t, 3);
export const outExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const in3 = (t: number) => t * t * t;
/** Damped spring 0 -> 1 with about 3% overshoot (never more than 4%). t in seconds. */
export const soft = (t: number, w = 16) => {
  if (t <= 0) return 0;
  const z = 0.74, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
};
/** Anime "on twos": hold every pose for 2 frames (25 drawings a second at 50 fps). */
export const onTwos = (frame: number) => Math.floor(frame / 2) * 2;
export const rnd = (seed: string | number) => random(seed);

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c: number[]) => '#' + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return toHex(A.map((v, i) => v + (B[i] - v) * t));
};

/**
 * Screen shake from impacts: each impact (seconds) kicks 10 px that decays to 0 over 10 frames (0.2 s).
 * Deterministic: the jitter direction comes from the frame number.
 */
export const shakeAt = (t: number, impacts: number[], fps = 50, amp = 10): [number, number] => {
  let x = 0, y = 0;
  for (const ti of impacts) {
    const d = t - ti;
    if (d < 0 || d >= 0.2) continue;
    const a = amp * Math.pow(1 - d / 0.2, 1.4);
    const f = Math.round(t * fps);
    x += a * (rnd(`shx${ti}-${f}`) * 2 - 1);
    y += a * (rnd(`shy${ti}-${f}`) * 2 - 1);
  }
  return [x, y];
};

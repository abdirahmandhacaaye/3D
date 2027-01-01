import {Easing} from 'remotion';
import {loadFont as loadUnbounded} from '@remotion/google-fonts/Unbounded';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

// Fonts: Unbounded for titles (wide, cosmic), Inter for labels.
export const TITLE = loadUnbounded('normal', {weights: ['600', '700', '800'], subsets: ['latin']}).fontFamily;
export const BODY = loadInter('normal', {weights: ['500', '600', '700'], subsets: ['latin']}).fontFamily;

export const C = {
  spaceTop: '#030716',
  spaceMid: '#07123A',
  spaceLow: '#0B1A55',
  blue: '#3F6BFF',
  ice: '#9DB4FF',
  iceHi: '#DCE6FF',
  white: '#FFFFFF',
  dim: '#8E9AC0',
  sunCore: '#FFF6E0',
  sun: '#FFD08A',
  sunEdge: '#FF9E4A',
  sand: '#E9B48A',
  tan: '#C99A6B',
  cream: '#F3E3C3',
  rust: '#C2563F',
};

// Motion: smooth slow-fast-slow. Nothing bounces.
export const EASE = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0);
export const FLY = Easing.bezier(0.6, 0, 0.18, 1); // fly-through: gentle start, long glide in

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 -> 1 progress of a window that starts at `from` frames and lasts `len` frames, eased. */
export const prog = (t: number, from: number, len: number, ease: (x: number) => number = EASE) =>
  ease(clamp01((t - from) / Math.max(1, len)));

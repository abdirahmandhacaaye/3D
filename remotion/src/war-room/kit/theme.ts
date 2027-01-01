import {Easing} from 'remotion';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';
import {loadFont as loadOswald} from '@remotion/google-fonts/Oswald';
import {loadFont as loadPlex} from '@remotion/google-fonts/IBMPlexMono';

// Cormorant Garamond = titles (italic for subtitles). Oswald = labels, chapters, map names. IBM Plex Mono = dates, data.
export const SERIF = loadCormorant('normal', {weights: ['600', '700'], subsets: ['latin']}).fontFamily;
loadCormorant('italic', {weights: ['600'], subsets: ['latin']});
export const OSWALD = loadOswald('normal', {weights: ['500'], subsets: ['latin']}).fontFamily;
export const MONO = loadPlex('normal', {weights: ['400', '500'], subsets: ['latin']}).fontFamily;

export const C = {
  sea: '#121A20',
  seaHi: '#1A2832',
  land: '#2E342F',
  border: '#5C665E',
  river: '#55707C',
  parchment: '#D8C9A3',
  red: '#B5332B',
  redEdge: '#5E1A16',
  retreat: '#A8473D',
  blue: '#315F8F',
  blueEdge: '#16304A',
  gold: '#C9A44C',
  cream: '#EFE6D2',
  ink: '#0B0F12',
  frost: '#9FB3C2',
};
/** Soft dark halo that keeps text readable over the map. */
export const TEXT_SHADOW = '0 2px 3px rgba(0,0,0,0.6), 0 0 18px rgba(0,0,0,0.55)';

export const EASE = Easing.bezier(0.45, 0, 0.55, 1); // slow, weighty in-out: every camera move
export const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const prog = (t: number, from: number, len: number, ease: (x: number) => number = EASE) => ease(clamp01((t - from) / Math.max(1e-6, len)));

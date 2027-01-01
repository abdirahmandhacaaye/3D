import {Easing} from 'remotion';
import {loadVariableFont} from '@remotion/google-fonts/Anybody';
import {loadFont as loadSpaceMono} from '@remotion/google-fonts/SpaceMono';

// Anybody is a VARIABLE font: width 50-150 ('wdth') and weight 100-900 ('wght'). Kinetic type lives on those two axes.
export const ANY = loadVariableFont('normal', {subsets: ['latin']}).fontFamily;
// Space Mono: terminal, code, labels. Advance width = 0.612 em.
export const MONO = loadSpaceMono('normal', {weights: ['400', '700'], subsets: ['latin']}).fontFamily;

// One acid green on black, white for contrast, two dark greens for secondary lines. Nothing else.
export const C = {
  black: '#050805',
  acid: '#C2FF3D',
  white: '#F1F5EE',
  deep: '#0F2A12',
  moss: '#1F4D22',
  dim: '#7E9C63',
};
// Phosphor glow: fixed radius, never animated.
export const GLOW = '0 0 18px rgba(194,255,61,0.38), 0 0 3px rgba(194,255,61,0.5)';

export const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EXPO_IN = Easing.bezier(0.7, 0, 0.84, 0);
export const EXPO_IO = Easing.bezier(0.87, 0, 0.13, 1);
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const prog = (t: number, from: number, len: number, ease: (x: number) => number = EXPO_OUT) => ease(clamp01((t - from) / Math.max(1e-6, len)));
/** font-variation-settings for Anybody. */
export const vf = (wdth: number, wght: number) => `'wdth' ${wdth.toFixed(1)}, 'wght' ${Math.round(wght)}`;
/** The cursor blinks on the GLOBAL frame (1 s period) so the loop seam is invisible. */
export const cursorOn = (frame: number) => Math.floor(frame / 25) % 2 === 0;

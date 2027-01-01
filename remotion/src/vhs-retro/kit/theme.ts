import {Easing} from 'remotion';
import {loadFont as loadMonoton} from '@remotion/google-fonts/Monoton';
import {loadFont as loadRusso} from '@remotion/google-fonts/RussoOne';
import {loadFont as loadVT} from '@remotion/google-fonts/VT323';

// Monoton = neon tube titles. Russo One = chrome logos. VT323 = VCR on-screen display and DOS text.
export const NEON = loadMonoton('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const RUSSO = loadRusso('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const VT = loadVT('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;

export const C = {
  night: '#12062B',
  purple: '#2B0F54',
  magenta: '#FF2E88',
  cyan: '#2DE2E6',
  orange: '#FF8A3D',
  yellow: '#FFD319',
  vcr: '#1C3CD8',
  osd: '#F4F6FF',
};
export const CHROME = 'linear-gradient(180deg, #FFFFFF 0%, #DCE3F5 28%, #9AA6C8 47%, #2B2F55 51%, #5E6A9E 66%, #E0E6FF 100%)';
/** Neon glow with a FIXED radius (never animate the blur, only the opacity). */
export const neonGlow = (c: string) => `0 0 2px #FFFFFF, 0 0 8px ${c}, 0 0 20px ${c}, 0 0 44px ${c}`;
/** VCR OSD text: white with a hard black drop. */
export const OSD_SHADOW = '3px 3px 0 rgba(0,0,0,0.85)';

export const EASE = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0);
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const prog = (t: number, from: number, len: number, ease: (x: number) => number = EASE_OUT) => ease(clamp01((t - from) / Math.max(1e-6, len)));
/** Stepped value: snaps to `steps` levels (retro UI animation). */
export const stepped = (p: number, steps: number) => Math.floor(clamp01(p) * steps) / steps;

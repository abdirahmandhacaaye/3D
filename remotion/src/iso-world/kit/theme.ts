import {loadFont as loadFredoka} from '@remotion/google-fonts/Fredoka';
import {loadFont as loadLexend} from '@remotion/google-fonts/Lexend';

// Fredoka (rounded, friendly) for headlines, Lexend for labels. Only the weights we use.
export const HEAD = loadFredoka('normal', {weights: ['600', '700'], subsets: ['latin']}).fontFamily;
export const BODY = loadLexend('normal', {weights: ['400', '600'], subsets: ['latin']}).fontFamily;

/**
 * One cohesive vivid palette built on four swatches: cream #FFF4E6, coral #FF6F59, teal #2EC4B6, navy #2B2D6E.
 * Greens lean a little to teal, the water sits between teal and sky blue, every dark leans to navy (never grey/black).
 * Side faces are derived from these with shade().
 */
export const C = {
  bg0: '#FFF4E6', bg1: '#FFE0D1', navy: '#2B2D6E', ink: '#3A3D80',
  grass: '#86D66C', grassLit: '#A6E489', grassDeep: '#5CBD63', grassDark: '#3F9D5C',
  soil: '#D0905F', soilDark: '#A3663F', rock: '#8C6A55', sand: '#F8DDA9', sandDark: '#E5BC80',
  water: '#3EC4DC', waterShallow: '#88E4E0', waterSide: '#1E96C4', waterDeep: '#146B9C', foam: '#FFFFFF',
  roof: '#FF6F59', wall: '#FFF6EC', window: '#FFC93C', glass: '#A9DDF0',
  teal: '#2EC4B6', green: '#4CAF6A', coral: '#FF6F59', yellow: '#FFC93C', lilac: '#9B8CFF', leaf: '#3FB37A',
  road: '#5F6791', line: '#FFF6EC', curb: '#F1E5D5', walk: '#F6EADB', crate: '#E2A867', wood: '#B97A4E', plaza: '#F4E3C8',
  stone: '#DCCDB9', metal: '#DCE4EE', straw: '#F2C46A', shadow: '#2B2D6E',
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0..1 progress of x between a and b (seconds or frames, as long as both match). */
export const prog = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));
export const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const out3 = (t: number) => 1 - Math.pow(1 - t, 3);
export const in2 = (t: number) => t * t;
/** Smootherstep: zero speed AND zero acceleration at both ends (the calmest slow-in slow-out). */
export const smoother = (t: number) => {
  const u = clamp01(t);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
/** A soft damped spring, 0 -> 1, overshoot 3% (the style never bounces more than 4%). t in seconds. */
export const soft = (t: number, w = 13) => {
  if (t <= 0) return 0;
  const z = 0.74, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
};
/** Seeded random 0..1 (same seed -> same number on every frame and every machine). */
export const rand = (seed: number) => {
  let t = (seed * 0x6d2b79f5 + 0x9e3779b9) | 0;
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** A smooth blink 0..1..0 (never a hard on/off): `period` seconds, lit for `duty` of it. */
export const blink = (sec: number, period: number, phase = 0, duty = 0.22) => {
  const u = (((sec / period + phase) % 1) + 1) % 1;
  return u < duty ? Math.sin((u / duty) * Math.PI) ** 2 : 0;
};

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c: number[]) => '#' + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
/** Mix two hex colours. */
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return toHex(A.map((v, i) => v + (B[i] - v) * t));
};
/** Darken (f < 1) or lighten (f > 1) a hex colour, keeping it warm: darker sides lean towards navy, not grey. */
export const shade = (c: string, f: number) => (f < 1 ? mix(c, '#2B2D6E', (1 - f) * 0.9) : mix(c, '#FFFFFF', f - 1));

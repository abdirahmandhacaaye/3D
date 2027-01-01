// Stickman theme: palette, line weight, fonts, easing and the font-ready gate.
import {loadFont as loadMarker} from '@remotion/google-fonts/PermanentMarker';
import {loadFont as loadHand} from '@remotion/google-fonts/PatrickHand';
import {useEffect, useState} from 'react';
import {continueRender, delayRender, Easing} from 'remotion';

const marker = loadMarker('normal', {weights: ['400'], subsets: ['latin']});
const hand = loadHand('normal', {weights: ['400'], subsets: ['latin']});
export const MARKER = marker.fontFamily; // big punch words (black or red)
export const HAND = hand.fontFamily; // captions, labels, speech

// paper = white with an invisible warm tint, ink = every line, red = the ONE accent, blue = at most one prop per scene
export const C = {paper: '#FCFBF8', ink: '#141414', red: '#E8352E', blue: '#2D7FF9'};
export const LW = 9; // line weight at scale 1 (round caps, round joins)

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
/**
 * Every move is eased (slow in, slow out); nothing is linear, nothing overshoots.
 * inOut = a pose-to-pose glide, out = an arrival (fast start, long soft landing), in = a departure / a fall,
 * soft = a gentle sway, snap = a fast move that still lands softly (a zoom punch, arms flying up).
 */
export const EASE = {
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  soft: Easing.bezier(0.45, 0, 0.55, 1),
  snap: Easing.bezier(0.2, 0.9, 0.25, 1),
};
/** 0..1 progress of the window [from, from + len] (frames), eased */
export const prog = (t: number, from: number, len: number, ease: (x: number) => number = EASE.inOut) => ease(clamp01((t - from) / Math.max(1, len)));
/** A 0 -> 1 -> 0 bump over [from, from + len] (smooth both ways): blinks, nods, a gulp. */
export const bump = (t: number, from: number, len: number) => {
  const u = clamp01((t - from) / Math.max(1, len));
  return Math.sin(Math.PI * u) ** 2;
};
/** Seeded blink: 0 open .. 1 shut, a 9-frame close-and-open about every `period` frames (never on a fixed beat). */
export const blinkAt = (t: number, seed: number, period = 170) => {
  const p = period + (seed % 7) * 11, ph = (((t + seed * 53) % p) + p) % p;
  return ph < 9 ? Math.sin((Math.PI * ph) / 9) ** 1.5 : 0;
};

let isReady = false;
const ready = Promise.all([marker.waitUntilDone(), hand.waitUntilDone()]).then(() => void (isReady = true));
/** Mount text only once the fonts are in: a measurement taken earlier is cached with the fallback font. */
export const useFontsReady = () => {
  const [handle] = useState(() => (isReady ? null : delayRender('stickman fonts')));
  const [ok, setOk] = useState(isReady);
  useEffect(() => void (ok || ready.then(() => setOk(true))), [ok]);
  useEffect(() => void (ok && handle !== null && continueRender(handle)), [ok, handle]);
  return ok;
};

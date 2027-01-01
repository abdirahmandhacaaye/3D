// Fantasy Realm 3D: fonts, palette and the webcam / full layout.
import {useMemo} from 'react';
import {loadFont as loadCinzel} from '@remotion/google-fonts/Cinzel';
import {loadFont as loadAlegreya} from '@remotion/google-fonts/AlegreyaSans';

const cinzel = loadCinzel('normal', {weights: ['700', '900'], subsets: ['latin']});
const sans = loadAlegreya('normal', {weights: ['500', '800'], subsets: ['latin']});
const sansItalic = loadAlegreya('italic', {weights: ['500'], subsets: ['latin']});

export const FONT = {
  /** Cinzel 700 / 900: titles, names, banners (gold) */
  title: cinzel.fontFamily,
  /** Alegreya Sans 500 / 800 (+ 500 italic for flavour text): every UI line */
  ui: sans.fontFamily,
};
/** resolves when the fonts can be measured and drawn into canvases */
export const fontsReady = () =>
  Promise.all([cinzel.waitUntilDone(), sans.waitUntilDone(), sansItalic.waitUntilDone()]).then(() =>
    Promise.all(
      [`700 64px "${FONT.title}"`, `900 64px "${FONT.title}"`, `500 64px "${FONT.ui}"`, `800 64px "${FONT.ui}"`, `italic 500 64px "${FONT.ui}"`].map((f) => document.fonts.load(f)),
    ),
  );

export const C = {
  // golden-hour sky
  skyTop: '#2A1F5C',
  skyMid: '#8A4F86',
  horizon: '#E8845C',
  sun: '#FFE2A6',
  haze: '#D9957F',
  // the land
  grassLight: '#B9D46A',
  grass: '#6FA34A',
  grassDeep: '#3E7D3A',
  leafShadow: '#2C5A3C',
  stone: '#E3CFAA',
  stoneShade: '#8E7FA6',
  rock: '#9A7C76',
  rockDeep: '#4A3A63',
  bark: '#6B4A35',
  water: '#8BE7EE',
  foam: '#F4FFFF',
  crystal: '#6FF3FF',
  ember: '#FF8A3A',
  flame: '#FFD27A',
  // the UI
  parchment: '#2B2118',
  parchmentLight: '#3D2F22',
  gold: '#E9B949',
  goldLight: '#FFF1B8',
  goldDeep: '#9C6B1F',
  ink: '#140D08',
  text: '#F3E6CC',
  muted: '#BFAE90',
  legendary: '#FF9F1C',
  rare: '#3FA7FF',
  bonus: '#7EE07A',
};

/** Webcam layout: the card sits at x 1520-1880, y 40-490 -> content centres on x = 760 and the 3D picture shifts left
 *  200 px (a lens shift, see Stage). Full layout: centre 960. */
export const useLayout = (webcam: boolean) =>
  useMemo(
    () => ({
      webcam,
      cx: webcam ? 760 : 960,
      /** screen shift of the 3D picture (px, negative = left) */
      lensDx: webcam ? -200 : 0,
      /** camera distance factor: a touch closer when the whole frame is ours */
      zoom: webcam ? 1 : 0.94,
      safeLeft: 96,
      safeRight: webcam ? 1424 : 1824,
    }),
    [webcam],
  );
export type Layout = ReturnType<typeof useLayout>;

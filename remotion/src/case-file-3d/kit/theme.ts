// Case File 3D: palette, fonts, layout. One warm lamp in a dark room; paper, manila, ink and stamp red.
import {useMemo} from 'react';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadElite} from '@remotion/google-fonts/SpecialElite';

const head = loadPlayfair('normal', {weights: ['700'], subsets: ['latin']});
const headItalic = loadPlayfair('italic', {weights: ['400'], subsets: ['latin']});
const typed = loadElite('normal', {weights: ['400'], subsets: ['latin']});

export const FONT = {
  /** Playfair Display 700 = headlines, printed form headers; italic 400 = subtitles */
  head: head.fontFamily,
  /** Special Elite = everything typed */
  type: typed.fontFamily,
};
/** resolves when every font is ready to draw on a canvas */
export const fontsReady = () =>
  Promise.all([head.waitUntilDone(), headItalic.waitUntilDone(), typed.waitUntilDone()]).then(() =>
    Promise.all([document.fonts.load(`700 64px "${FONT.head}"`), document.fonts.load(`italic 400 64px "${FONT.head}"`), document.fonts.load(`400 64px "${FONT.type}"`)]),
  );

export const C = {
  lamp: '#FFC98A', // warm key (desk lamp)
  window: '#6E7C99', // cool fill (moonlight through blinds)
  black: '#0B0907', // deep blacks
  walnut: '#3B2A1E',
  manila: '#D9C08F',
  paper: '#EFE6D2',
  ink: '#1C1915',
  stamp: '#B3261E',
  cream: '#F2E8D5', // 2D titles on the dark frame
};

/** Webcam layout: the webcam card sits at x 1520-1880, y 40-490 -> content centres on x = 760 and the 3D picture shifts left
 *  by 200 px (a real lens shift, see Stage). Full layout: centre 960. */
export const useLayout = (webcam: boolean) =>
  useMemo(
    () => ({
      webcam,
      cx: webcam ? 760 : 960,
      /** screen shift of the 3D picture (px, negative = left) */
      lensDx: webcam ? -200 : 0,
      /** a little tighter framing when the whole frame is ours */
      zoom: webcam ? 1 : 0.9,
      safeLeft: 96,
      safeRight: webcam ? 1424 : 1824,
    }),
    [webcam],
  );
export type Layout = ReturnType<typeof useLayout>;

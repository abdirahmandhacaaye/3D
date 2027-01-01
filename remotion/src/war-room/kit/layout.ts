// Talking-head mode: the webcam card sits top-right (x 1520-1880, y 40-490).
// Content is centred on x = 760 and nothing important goes in x > 1470 && y < 530.
export type Layout = {cx: number; cy: number; maxW: number; webcam: boolean};
export const getLayout = (webcam: boolean): Layout => ({cx: webcam ? 760 : 960, cy: 540, maxW: webcam ? 1340 : 1640, webcam});

const c01 = (x: number) => Math.min(1, Math.max(0, x));
/**
 * Opacity factor for text that moves with the map: fades it out near the frame edges, under the date slate (top-left)
 * and, in talking-head mode, under the webcam card. (x, y) = text anchor (centre, baseline), hw = half width, h = height.
 */
export const safeFade = (x: number, y: number, hw: number, h: number, webcam: boolean) => {
  const l = x - hw;
  const r = x + hw;
  const top = y - h;
  let f = c01((l - 30) / 70) * c01((1890 - r) / 70) * c01((top - 40) / 50) * c01((1050 - y) / 50);
  f *= c01(1 + Math.max(l - 760, top - 300) / 60); // date slate
  if (webcam) f *= c01(1 + Math.max(1470 - r, top - 530) / 60); // webcam card
  return f;
};

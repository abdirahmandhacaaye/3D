// Webcam layout: the talking-head webcam card sits top-right (x 1520-1880, y 40-490). With it, centre on x = 760 and keep text out of
// x > 1470 && y < 530. Without it, centre on x = 960.
export type Layout = {cx: number; webcam: boolean};
export const getLayout = (webcam: boolean): Layout => ({cx: webcam ? 760 : 960, webcam});

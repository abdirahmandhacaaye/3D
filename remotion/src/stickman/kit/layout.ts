// Talking-head mode: the webcam card sits top-right (x 1520-1880, y 40-490). Content is centred on x = 760 and nothing
// important goes in x > 1470 && y < 530. Without the webcam, centre on x = 960 and use the whole frame.
export type Layout = {cx: number; cy: number; maxW: number; webcam: boolean};
export const getLayout = (webcam: boolean): Layout => ({cx: webcam ? 760 : 960, cy: 540, maxW: webcam ? 1340 : 1728, webcam});

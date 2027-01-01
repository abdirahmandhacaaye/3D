// src/config.ts: ALL timing comes from BEATS. Change one beat's sec and everything after it re-times.
import {timeline, type Pt} from './kit/motion';
export const FPS = 50;
export const BEATS = [
  {id: 'title', sec: 4},
  {id: 'list', sec: 4.5},
];
export const TOTAL_FRAMES = Math.round(BEATS.reduce((a, b) => a + b.sec, 0) * FPS);
export const T = timeline(BEATS, FPS);
export const TITLE: Pt = {x: 0, y: 0}; // sheet positions on the desk
export const LIST: Pt = {x: 2000, y: 40};
export const CAM: Record<string, Pt> = {title: TITLE, list: LIST}; // the world point the camera centres in each beat
export const park = (cam: Pt): Pt => ({x: cam.x + 640, y: cam.y + 900}); // the off-frame hand tools come from

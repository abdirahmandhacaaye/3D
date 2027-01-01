// src/case-file-3d/config.ts
import {makeTimeline, type Beat} from './kit/timing';
export const FPS = 50;
export const BEATS: Beat[] = [
  {id: 'open', sec: 4.5, onScreen: 'Dark desk; the lamp clicks on; the title types onto the file'},
  {id: 'cover', sec: 4, onScreen: 'The cover swings open; the camera cranes up over the file'},
  {id: 'outro', sec: 5, onScreen: 'The camera pulls back, the file closes, the lamp goes out'},
];
export const DURATION_SEC = BEATS.reduce((a, b) => a + b.sec, 0);
export const TL = makeTimeline(BEATS, FPS);

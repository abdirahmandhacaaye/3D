// src/fantasy-realm-3d/config.ts
import {makeTimeline, type Beat} from './kit/timing';
export const FPS = 50;
export const BEATS: Beat[] = [
  {id: 'open', sec: 5, onScreen: 'Above the clouds; they part, the camera dives to the island; NEW REGION title'},
  {id: 'spell', sec: 5, onScreen: 'The camera drifts down to the rune circle; it draws itself and the crystals glow'},
  {id: 'outro', sec: 4, onScreen: 'The camera rises back above the clouds (loops into frame 0)'},
];
export const DURATION_SEC = BEATS.reduce((a, b) => a + b.sec, 0);
export const TL = makeTimeline(BEATS, FPS);

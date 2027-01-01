// open: an empty page. Steve walks in from the left on a real walk (contact, down, passing, up: planted feet, hip bob,
// arms on a lagging swing), slows into the centre, settles (knees give, upper body and hair carry on a little), turns to
// camera in one move and waves (a small dip first). The title is written on above him while he walks.
import React from 'react';
import {Camera, Sheet} from '../kit/Camera';
import {anklesOf, plant, type Pose, track, walk, walkEnd, type Walk} from '../kit/rig';
import {FACE, Shadow, Stick} from '../kit/Stick';
import {blinkAt, bump, C, clamp01, EASE, prog} from '../kit/theme';
import {Caption, Punch} from '../kit/Type';
import {type Drawing, frontIdle, frontStand, type SceneProps, turnOnSpot} from './common';

export const OPEN_S = 1.35; // Steve's scale in the wide shots
export const OPEN_G = 956; // ankle line of the wide shots
const SPREAD = 20; // front stand: feet at +-20 (x scale)
/** From far off-screen left to the centre: 8 steps of 0.36 s (the first ones happen off-screen, so he enters at speed). */
export const openWalk = (cx: number): Walk => ({t0: 2, steps: 8, dur: 18, x0: -220, x1: cx, ground: OPEN_G, s: OPEN_S, lead: 'b'});

const steveAt = (t: number, cx: number): Drawing => {
  const s = OPEN_S, G = OPEN_G, wk = openWalk(cx), end = walkEnd(wk); // end = 146
  const turn0 = end + 8, turn1 = end + 26, w0 = turn1 + 6, w1 = w0 + 30;
  const blink = Math.max(blinkAt(t, 3), bump(t, turn0 + 5, 9) ** 1.5);
  // ---- walking in, then the settle
  const fin = walk(end, wk).pose;
  const [fa, fb] = anklesOf(fin, 1, s);
  const settled = (u: number): Pose => {
    const k = bump(u, end - 2, 14), k2 = bump(u, end, 18);
    const p: Pose = {...fin, y: fin.y + 2.6 * s * k, lean: fin.lean + 3 * k, aS: fin.aS + 9 * k2, aE: fin.aE + 8 * k2, bS: fin.bS + 5 * k2, bE: fin.bE + 6 * k2};
    return plant(p, fa, fb, 1, s);
  };
  if (t < turn0) {
    if (t <= end) {
      const w = walk(t, wk);
      return {pose: w.pose, f: 1, face: FACE.neutral, look: 0.75, blink, sway: w.sway};
    }
    return {pose: settled(t), f: 1, face: FACE.neutral, look: 0.75, blink, sway: -9 * bump(t, end - 2, 18)};
  }
  // ---- the turn to camera (one continuous move: no in-between drawing)
  const F = frontStand(cx, G, s, {}, SPREAD);
  const fA: [number, number] = [cx + SPREAD * s, G], fB: [number, number] = [cx - SPREAD * s, G];
  if (t < turn1) {
    const u = EASE.inOut(clamp01((t - turn0) / (turn1 - turn0)));
    const r = turnOnSpot(settled(t), F, u, G, s, fa, fb, fA, fB);
    return {pose: r.pose, f: 1, face: u > 0.4 ? FACE.happy : FACE.neutral, look: r.look, blink, sway: 4 * Math.sin(Math.PI * u)};
  }
  // ---- the wave: a small dip, the elbow leads the arm up (the forearm trails, already pointing up), the forearm waves
  // twice (eased in and out), and the arm comes back down forearm last
  const ANT: Pose = {...F, aS: 6, aE: -16, tilt: 1};
  const RISE: Pose = {...F, aS: 72, aE: 80, tilt: 4, lean: 1};
  const UP: Pose = {...F, aS: 118, aE: 32, tilt: 6, lean: 1.5};
  const DROP: Pose = {...F, aS: 64, aE: 52, tilt: 2, lean: 0.5};
  let p = track(t, [
    {t: turn1, p: F},
    {t: w0, p: ANT},
    {t: w0 + 5, p: RISE},
    {t: w0 + 10, p: UP},
    {t: w1, p: UP},
    {t: w1 + 6, p: DROP},
    {t: w1 + 14, p: F},
  ]);
  const env = prog(t, w0 + 6, 6) * (1 - prog(t, w1 - 6, 6));
  p = {...p, aE: p.aE + 22 * env * Math.sin(((t - (w0 + 6)) / 12) * Math.PI * 2)};
  p = frontIdle(p, t - turn1, G, s, SPREAD, 2, 1.2);
  const waving = t >= w0 + 4 && t < w1 + 8;
  return {pose: p, f: 1, face: waving ? {...FACE.happy, eyes: 'happy'} : FACE.happy, look: 0, blink: waving ? 0 : blink, hands: waving ? ['open', 'none'] : undefined, sway: 0};
};

export const Open: React.FC<SceneProps> = ({t, dur, cx}) => {
  const d = steveAt(t, cx);
  const T1 = Math.round(dur * 0.41); // the title is written on (92 at 4.5 s)
  return (
    <Camera t={t} dur={dur} x={cx} y={560}>
      <Sheet>
        <Shadow x={d.pose.x} ground={OPEN_G} s={OPEN_S} />
        <Stick pose={d.pose} f={d.f} s={OPEN_S} face={d.face} look={d.look} blink={d.blink} sway={d.sway} hands={d.hands} />
        <Punch text="HOW TO BE" x={cx} y={184} size={68} t={t} at={T1} />
        <Punch text="PRODUCTIVE" x={cx} y={330} size={148} t={t} at={T1 + 10} line={C.red} seed="ul.open" />
        <Caption text="(a guide by someone who isn't)" x={cx} y={412} size={54} t={t} at={T1 + 34} />
      </Sheet>
    </Camera>
  );
};

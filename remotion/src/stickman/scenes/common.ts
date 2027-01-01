// Shared scene props and Steve's base poses (all with planted feet: the legs are solved onto fixed ankle points), the
// solid turn on the spot (profile <-> front, no swap drawing) and life on a hold (weight shift + blinks, no drift).
import {lerpP, type P} from '../kit/boil';
import {DIM, idle, lerpPose, plant, pose, type Pose, standY} from '../kit/rig';
import type {Face, Hand} from '../kit/Stick';
import {mix} from '../kit/theme';

export type SceneProps = {t: number; dur: number; cx: number; webcam: boolean};
export const GROUND = 900; // ankle line of the wide shots

/** A drawing of Steve: the pose, which way he faces, the face, where he looks, blink, hair sway, hands. */
export type Drawing = {pose: Pose; f: 1 | -1; face: Face; look: number; blink?: number; sway?: number; hands?: [Hand, Hand]};

/** Profile, facing f, feet planted at x +- 8 (front foot = A). */
export const sideStand = (x: number, ground = GROUND, s = 1, extra: Partial<Pose> = {}, f: 1 | -1 = 1): Pose => {
  const p = pose({x, y: standY(ground, s, 8 * s), aS: -4, aE: 12, bS: 5, bE: 14, ...extra});
  return plant(p, [x + 8 * s * f, ground], [x - 8 * s * f, ground], f, s);
};
/** Facing the camera: feet planted at x +- spread, knees pointing outward, toes out. */
export const frontStand = (x: number, ground = GROUND, s = 1, extra: Partial<Pose> = {}, spread = 22): Pose => {
  const p = pose({x, y: standY(ground, s, spread * s), aS: 13, aE: -9, bS: -13, bE: 9, aF: 0, bF: 180, ...extra});
  return plant(p, [x + spread * s, ground], [x - spread * s, ground], 1, s, 1, -1);
};
/** Re-plant a pose's feet on fixed ankle points (after blending upper-body keys). */
export const feetOn = (p: Pose, a: P, b: P, s = 1, f: 1 | -1 = 1, front = false): Pose => plant(p, a, b, f, s, 1, front ? -1 : 1);
/** A front stand with life on it: a slow weight shift (the feet stay on their spots, the knees take it). */
export const frontIdle = (p: Pose, t: number, ground: number, s: number, spread: number, seed = 0, amp = 1.6): Pose => {
  const q = idle(p, t, seed, amp);
  return plant(q, [p.x + spread * s, ground], [p.x - spread * s, ground], 1, s, 1, -1);
};

/**
 * Turn on the spot between a profile stand (u = 0, facing right, feet `sideA` / `sideB`) and a front stand (u = 1, feet
 * `frontA` / `frontB`). One continuous move, no in-between swap: the poses blend, the far foot shrinks to "pointing at
 * the camera" and flips round, the feet pivot on their spots, the hip rises to straight legs at the middle (so the
 * far knee can change sides unseen), and the face comes round (look 0.75 -> 0). u should already be eased.
 */
export const turnOnSpot = (side: Pose, front: Pose, u: number, ground: number, s: number, sideA: P, sideB: P, frontA: P, frontB: P): {pose: Pose; look: number} => {
  const p = lerpPose(side, front, u);
  const a = lerpP(sideA, frontA, u), b = lerpP(sideB, frontB, u); // the feet pivot on the spot
  const spread = Math.abs(a[0] - b[0]) / 2, leg = (DIM.thigh + DIM.shin) * s;
  const yTop = ground - Math.sqrt(Math.max(0, leg * leg - spread * spread));
  const y = mix(p.y, yTop, Math.sin(Math.PI * u) ** 2);
  const q: Pose = {...p, y, aF: 0, aFl: 1, bF: u < 0.5 ? 0 : 180, bFl: Math.abs(1 - 2 * u)};
  return {pose: plant(q, a, b, 1, s, 1, u < 0.5 ? 1 : -1), look: 0.75 * (1 - u)};
};

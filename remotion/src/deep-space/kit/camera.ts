import {clamp01} from './theme';

// One continuous space. The camera moves sideways (x) and forward (z). Each scene is a plane that is
// "at rest" when the camera sits at the scene's rest position; flying toward it makes it grow, panning slides it.
export type Vec = {x: number; z: number};
export type Move = {from: number; to: number; dx?: number; dz?: number; ease?: (t: number) => number};
export const FOCAL = 900;

export const camAt = (moves: Move[], f: number): Vec => {
  let x = 0;
  let z = 0;
  for (const m of moves) {
    const p = clamp01((f - m.from) / Math.max(1, m.to - m.from));
    const e = m.ease ? m.ease(p) : p;
    x += (m.dx ?? 0) * e;
    z += (m.dz ?? 0) * e;
  }
  return {x, z};
};

/** Screen transform (scale around the vanishing point + x shift) of a plane resting at `rest`. */
export const planeTransform = (rest: Vec, cam: Vec) => {
  const denom = FOCAL + (rest.z - cam.z);
  if (denom <= 30) return null;
  const s = FOCAL / denom;
  return {s, tx: (rest.x - cam.x) * s};
};

/** Fade a plane in from far away and out as the camera flies through it. */
export const planeOpacity = (s: number, far: [number, number] = [0.26, 0.46]) =>
  clamp01((s - far[0]) / (far[1] - far[0])) * (1 - clamp01((s - 1.6) / 1.1));

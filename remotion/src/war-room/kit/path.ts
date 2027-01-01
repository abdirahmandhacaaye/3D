export type P = [number, number];

/** Catmull-Rom spline through the points, `n` samples per segment. Use it for arrows and rivers. */
export const spline = (pts: P[], n = 40): P[] => {
  const out: P[] = [];
  const at = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};

/** Cumulative arc length at every sample. */
export const arcLengths = (pts: P[]) => {
  const l = [0];
  for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return l;
};

/** The samples between arc lengths a and b, with exact interpolated ends. */
export const between = (pts: P[], lens: number[], a: number, b: number): P[] => {
  const out: P[] = [];
  const point = (L: number): P => {
    let i = 1;
    while (i < lens.length - 1 && lens[i] < L) i++;
    const u = (L - lens[i - 1]) / Math.max(1e-9, lens[i] - lens[i - 1]);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
  };
  if (b <= a) return out;
  out.push(point(a));
  for (let i = 0; i < pts.length; i++) if (lens[i] > a && lens[i] < b) out.push(pts[i]);
  out.push(point(b));
  return out;
};

/** Point and unit tangent at arc length L. */
export const pointAt = (pts: P[], lens: number[], L: number): {p: P; tx: number; ty: number} => {
  let i = 1;
  while (i < lens.length - 1 && lens[i] < L) i++;
  const u = Math.min(1, Math.max(0, (L - lens[i - 1]) / Math.max(1e-9, lens[i] - lens[i - 1])));
  const a = pts[i - 1];
  const b = pts[i];
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return {p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], tx: (b[0] - a[0]) / d, ty: (b[1] - a[1]) / d};
};

/** Fraction (0..1) of the path length at the sample nearest to `q`. */
export const fracAt = (pts: P[], lens: number[], q: P) => {
  let best = 0;
  let bd = Infinity;
  pts.forEach((p, i) => {
    const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
    if (d < bd) {
      bd = d;
      best = i;
    }
  });
  return lens[best] / lens[lens.length - 1];
};

/** Smooth SVG path data through points (straight segments between dense samples). */
export const toD = (pts: P[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');

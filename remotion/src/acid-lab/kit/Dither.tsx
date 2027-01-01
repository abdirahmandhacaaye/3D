import React, {useLayoutEffect, useRef} from 'react';
import {BAYER4} from './textures';

type V3 = [number, number, number];
const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
/**
 * A shaded 3D object drawn with ordered (Bayer 4x4) dithering on a small canvas, shown with hard pixels
 * (image-rendering: pixelated). The shape is a rounded box ray-marched per pixel: radius = half-size is a sphere,
 * a small radius is a cube, so `morph` 0 -> 1 turns the sphere into a cube. `reveal` 0..1 dithers it in and out.
 */
export const DitherObject: React.FC<{
  morph: number;
  yaw: number;
  pitch: number;
  reveal?: number;
  light?: V3;
  res?: number;
  px?: number;
  rgb?: V3;
}> = ({morph, yaw, pitch, reveal = 1, light = [-0.55, 0.7, -0.45], res = 150, px = 4, rgb = [194, 255, 61]}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const img = ctx.createImageData(res, res);
    const d = img.data;
    const B = 0.74;
    const R = B + (0.06 - B) * Math.min(1, Math.max(0, morph));
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const L = norm(light);
    // world -> object: rotate by -yaw (Y) then -pitch (X)
    const toObj = (x: number, y: number, z: number): V3 => {
      const x1 = cy * x - sy * z;
      const z1 = sy * x + cy * z;
      return [x1, cp * y + sp * z1, -sp * y + cp * z1];
    };
    const sdf = (x: number, y: number, z: number) => {
      const [ox, oy, oz] = toObj(x, y, z);
      const qx = Math.abs(ox) - B + R;
      const qy = Math.abs(oy) - B + R;
      const qz = Math.abs(oz) - B + R;
      const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0));
      return out + Math.min(Math.max(qx, qy, qz), 0) - R;
    };
    const camZ = -3.4;
    const focal = 3.2;
    for (let j = 0; j < res; j++) {
      for (let i = 0; i < res; i++) {
        const u = ((i + 0.5) / res) * 2 - 1;
        const v = 1 - ((j + 0.5) / res) * 2;
        const rd = norm([u, v, focal]);
        let t = 1.9;
        let hit = false;
        let px3 = 0;
        let py3 = 0;
        let pz3 = 0;
        for (let s = 0; s < 48; s++) {
          px3 = rd[0] * t;
          py3 = rd[1] * t;
          pz3 = camZ + rd[2] * t;
          const dist = sdf(px3, py3, pz3);
          if (dist < 0.0015) {
            hit = true;
            break;
          }
          t += dist;
          if (t > 5.2) break;
        }
        const k = (j * res + i) * 4;
        if (!hit) {
          d[k + 3] = 0;
          continue;
        }
        const e = 0.002;
        const n = norm([
          sdf(px3 + e, py3, pz3) - sdf(px3 - e, py3, pz3),
          sdf(px3, py3 + e, pz3) - sdf(px3, py3 - e, pz3),
          sdf(px3, py3, pz3 + e) - sdf(px3, py3, pz3 - e),
        ]);
        const lam = Math.max(0, -(n[0] * L[0] + n[1] * L[1] + n[2] * L[2]));
        const rim = Math.pow(1 - Math.max(0, -n[2]), 3) * 0.25;
        const shade = Math.min(1, (0.08 + lam * 0.92 + rim) * reveal);
        const on = shade > BAYER4[(j % 4) * 4 + (i % 4)];
        d[k] = rgb[0];
        d[k + 1] = rgb[1];
        d[k + 2] = rgb[2];
        d[k + 3] = on ? 255 : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [morph, yaw, pitch, reveal, light, res, rgb]);
  return <canvas ref={ref} width={res} height={res} style={{width: res * px, height: res * px, imageRendering: 'pixelated', display: 'block'}} />;
};

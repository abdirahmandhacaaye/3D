import React from 'react';
import {geoContains} from 'd3-geo';
import {feature} from 'topojson-client';
import landTopo from 'world-atlas/land-110m.json';
import {random} from 'remotion';
import {C} from './theme';

type V3 = [number, number, number];
const RAD = Math.PI / 180;
const toV = (lon: number, lat: number): V3 => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];

let DOTS: V3[] | null = null;
/** Land as a dot matrix: a 3-degree grid tested against the 110m world land shape, computed once. */
const landDots = () => {
  if (DOTS) return DOTS;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const topo = landTopo as any;
  const land = feature(topo, topo.objects.land);
  const out: V3[] = [];
  for (let lat = -56; lat <= 78; lat += 3) {
    const step = 3 / Math.max(0.3, Math.cos(lat * RAD));
    for (let lon = -180; lon < 180; lon += step) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if (geoContains(land as any, [lon, lat])) out.push(toV(lon, lat));
    }
  }
  DOTS = out;
  return out;
};

export type Arc = {from: [number, number]; to: [number, number]; at: number};
/**
 * Wireframe globe in SVG (no WebGL): a graticule, land as a dot matrix, and data arcs that lift off the surface
 * with a packet travelling along each. Front half bright, back half dim. Times in frames, relative to the scene.
 */
export const WireGlobe: React.FC<{
  t: number;
  cx: number;
  cy: number;
  r: number;
  yaw: number;
  tilt?: number;
  reveal: number;
  arcs: Arc[];
  fps?: number;
}> = ({t, cx, cy, r, yaw, tilt = 0.32, reveal, arcs, fps = 50}) => {
  const cyw = Math.cos(yaw);
  const syw = Math.sin(yaw);
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const rot = (v: V3): V3 => {
    const x = cyw * v[0] + syw * v[2];
    const z = -syw * v[0] + cyw * v[2];
    return [x, ct * v[1] - st * z, st * v[1] + ct * z];
  };
  const P = (v: V3) => ({x: cx + v[0] * r, y: cy - v[1] * r, z: v[2]});
  // graticule
  const front: string[] = [];
  const back: string[] = [];
  const addLine = (pts: V3[], key: number) => {
    let cur: {x: number; y: number}[] = [];
    let curFront = true;
    const flush = () => {
      if (cur.length > 1) (curFront ? front : back).push(cur.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(''));
      cur = [];
    };
    pts.forEach((v, i) => {
      const q = P(rot(v));
      const f = q.z >= 0;
      if (i === 0) curFront = f;
      if (f !== curFront) {
        cur.push(q);
        flush();
        curFront = f;
      }
      cur.push(q);
    });
    flush();
    return key;
  };
  const lonShow = Math.floor(reveal * 24 + 0.0001);
  for (let k = 0; k < 24; k++) {
    if (k >= lonShow) break;
    const lon = k * 15;
    const pts: V3[] = [];
    for (let lat = -90; lat <= 90; lat += 5) pts.push(toV(lon, lat));
    addLine(pts, k);
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    if (reveal < 0.3 + ((lat + 75) / 150) * 0.6) continue;
    const pts: V3[] = [];
    for (let lon = 0; lon <= 360; lon += 5) pts.push(toV(lon, lat));
    addLine(pts, lat);
  }
  const dots = landDots();
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.moss} strokeWidth={2} opacity={Math.min(0.999, reveal)} />
      <path d={back.join('')} fill="none" stroke={C.moss} strokeWidth={1.2} opacity={0.75} />
      <path d={front.join('')} fill="none" stroke={C.acid} strokeWidth={1.3} opacity={0.32} />
      <g fill={C.acid}>
        {dots.map((v, i) => {
          if (random(`dot${i}`) > reveal * 1.15 - 0.1) return null;
          const q = P(rot(v));
          if (q.z < 0.02) return null;
          const s = 2.2 + 1.6 * q.z;
          return <rect key={i} x={q.x - s / 2} y={q.y - s / 2} width={s} height={s} opacity={0.45 + 0.54 * q.z} />;
        })}
      </g>
      {arcs.map((a, i) => {
        const life = t - a.at;
        if (life < 0 || life > 1.7 * fps) return null;
        const A = toV(a.from[0], a.from[1]);
        const Bv = toV(a.to[0], a.to[1]);
        const w = Math.acos(Math.min(1, A[0] * Bv[0] + A[1] * Bv[1] + A[2] * Bv[2]));
        const at = (s: number) => {
          const k1 = Math.sin((1 - s) * w) / Math.sin(w);
          const k2 = Math.sin(s * w) / Math.sin(w);
          const lift = 1 + 0.22 * w * Math.sin(Math.PI * s);
          return P(rot([(k1 * A[0] + k2 * Bv[0]) * lift, (k1 * A[1] + k2 * Bv[1]) * lift, (k1 * A[2] + k2 * Bv[2]) * lift]));
        };
        const grow = Math.min(1, life / (0.7 * fps));
        const fade = 1 - Math.max(0, (life - 1.4 * fps) / (0.3 * fps));
        const N = 40;
        const pts = [];
        for (let s = 0; s <= N * grow; s++) pts.push(at(s / N));
        const d = pts.map((p, k) => `${k ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
        const packetS = Math.min(1, Math.max(0, (life - 0.35 * fps) / (0.9 * fps)));
        const pk = at(packetS);
        const ping = Math.max(0, (life - 1.25 * fps) / (0.45 * fps));
        const end = at(1);
        const start = at(0);
        return (
          <g key={i} opacity={Math.max(0, Math.min(0.999, fade))}>
            <path d={d} fill="none" stroke={C.acid} strokeWidth={8} opacity={0.12} />
            <path d={d} fill="none" stroke={C.acid} strokeWidth={3} opacity={0.95} />
            <rect x={start.x - 5} y={start.y - 5} width={10} height={10} fill={C.acid} />
            {packetS > 0 && packetS < 1 ? (
              <>
                <rect x={pk.x - 14} y={pk.y - 14} width={28} height={28} fill={C.acid} opacity={0.25} />
                <rect x={pk.x - 8} y={pk.y - 8} width={16} height={16} fill={C.white} />
              </>
            ) : null}
            {ping > 0 && ping < 1 ? (
              <rect x={end.x - 6 - ping * 22} y={end.y - 6 - ping * 22} width={12 + ping * 44} height={12 + ping * 44} fill="none" stroke={C.acid} strokeWidth={2} opacity={1 - ping} />
            ) : null}
            {life > 1.2 * fps ? <rect x={end.x - 5} y={end.y - 5} width={10} height={10} fill={C.acid} /> : null}
          </g>
        );
      })}
    </svg>
  );
};

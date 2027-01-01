// Painted puffy clouds: each variant is baked once on a canvas (overlapping puffs lit from the upper left: cream light,
// peach mid, lavender shade, a flat violet underside, brush dabs), then drawn as camera-facing sprites. The cloud sea,
// the layer the camera dives through, and wisps round the islands all use these.
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {brushCanvas, makeCanvas} from './paint';
import {rng} from './timing';
import {poseBasis, type Pose, type V3} from './Stage';

const W = 1024;
const H = 576;
/** One painted cumulus: the silhouette is a union of puffs (flat base, a dome, small bumps along the top), then it is
 *  shaded as ONE form (top-lit gradient, soft billow shadows, a warm rim on the sunny upper left, brush dabs), so the
 *  puffs never read as separate balls. */
const paintCloud = (seed: number) => {
  const r = rng(seed * 977 + 3);
  const S = W / 640;
  let base = H * 0.74;
  const puffs: [number, number, number][] = [];
  const x0 = W * 0.1;
  const x1 = W * 0.9;
  for (let i = 0; i < 11; i++) {
    const rad = (34 + r() * 26) * S;
    puffs.push([x0 + (x1 - x0) * (i / 10) + (r() - 0.5) * 20 * S, base - rad * 0.55, rad]);
  }
  const dome: [number, number, number][] = [];
  for (let i = 0; i < 8; i++) {
    const u = 0.12 + 0.76 * (i / 7) + (r() - 0.5) * 0.06;
    const k = Math.sin(Math.PI * u);
    const rad = (44 + 58 * k + r() * 18) * S;
    dome.push([W * u, base - (24 + 80 * k) * S - rad * 0.5, rad]);
  }
  const bumps: [number, number, number][] = [];
  for (const [x, y, rad] of dome)
    for (let j = 0; j < 2; j++) {
      const a = -Math.PI * (0.25 + 0.5 * r());
      bumps.push([x + Math.cos(a) * rad * 0.82, y + Math.sin(a) * rad * 0.82, rad * (0.3 + r() * 0.18)]);
    }
  const all = [...puffs, ...dome, ...bumps];
  // fit the whole form inside the canvas (no puff may touch an edge, or the sprite shows a straight cut)
  let fit = 1;
  {
    const m = 10 * S;
    const left = Math.min(...all.map(([x, , rad]) => x - rad));
    const right = Math.max(...all.map(([x, , rad]) => x + rad));
    const top = Math.min(...all.map(([, y, rad]) => y - rad));
    const bottom = base + 28 * S;
    const k = Math.min(1, (W - 2 * m) / (right - left), (H - 2 * m) / (bottom - top));
    const tx = (W - k * (left + right)) / 2;
    const ty = H - m - k * bottom;
    for (const p of all) {
      p[0] = p[0] * k + tx;
      p[1] = p[1] * k + ty;
      p[2] *= k;
    }
    base = base * k + ty;
    fit = k;
  }
  // the silhouette
  const mask = makeCanvas(W, H);
  const mg = mask.getContext('2d')!;
  mg.fillStyle = '#fff';
  for (const [x, y, rad] of all) {
    mg.beginPath();
    mg.arc(x, y, rad, 0, Math.PI * 2);
    mg.fill();
  }
  // flat, soft base
  mg.globalCompositeOperation = 'destination-out';
  const cut = mg.createLinearGradient(0, base - 6 * S * fit, 0, base + 26 * S * fit);
  cut.addColorStop(0, 'rgba(0,0,0,0)');
  cut.addColorStop(1, 'rgba(0,0,0,1)');
  mg.fillStyle = cut;
  mg.fillRect(0, base - 6 * S * fit, W, H);
  const c = makeCanvas(W, H);
  const g = c.getContext('2d')!;
  g.filter = `blur(${(1.2 * S).toFixed(1)}px)`;
  g.drawImage(mask, 0, 0);
  g.filter = 'none';
  // one top-lit form
  g.globalCompositeOperation = 'source-in';
  const top = base - 230 * S * fit;
  const fill = g.createLinearGradient(0, top, 0, base);
  fill.addColorStop(0, '#FFF4E4');
  fill.addColorStop(0.38, '#FAD8BA');
  fill.addColorStop(0.68, '#E1A9B2');
  fill.addColorStop(1, '#8F7CC2');
  g.fillStyle = fill;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-atop';
  // shading: the whole form gets a soft shadow along its lower-right edge (the silhouette minus itself shifted toward
  // the sun), and each big dome puff a faint crescent on its lower-right side, so it reads as a few big rounded
  // billows instead of flat blotches or busy outlines
  const shade = makeCanvas(W, H);
  const sg = shade.getContext('2d')!;
  sg.drawImage(mask, 0, 0);
  sg.globalCompositeOperation = 'destination-out';
  sg.drawImage(mask, -26 * S * fit, -34 * S * fit);
  sg.globalCompositeOperation = 'source-in';
  sg.fillStyle = '#7A5FAA';
  sg.fillRect(0, 0, W, H);
  g.filter = `blur(${(14 * S * fit).toFixed(1)}px)`;
  g.globalAlpha = 0.34;
  g.drawImage(shade, 0, 0);
  const cres = makeCanvas(W, H);
  const cg = cres.getContext('2d')!;
  cg.fillStyle = '#7A5FAA';
  for (const [x, y, rad] of dome) {
    cg.save();
    cg.beginPath();
    cg.arc(x, y, rad, 0, Math.PI * 2);
    cg.clip();
    cg.beginPath();
    cg.arc(x, y, rad, 0, Math.PI * 2);
    cg.arc(x - rad * 0.1, y - rad * 0.15, rad * 0.97, 0, Math.PI * 2);
    cg.fill('evenodd');
    cg.restore();
  }
  g.filter = `blur(${(7 * S * fit).toFixed(1)}px)`;
  g.globalAlpha = 0.2;
  g.drawImage(cres, 0, 0);
  g.globalAlpha = 1;
  g.filter = 'none';
  for (const [x, y, rad] of [...dome, ...bumps]) {
    const hi = g.createRadialGradient(x - rad * 0.35, y - rad * 0.4, 0, x - rad * 0.35, y - rad * 0.4, rad * 0.75);
    hi.addColorStop(0, 'rgba(255,251,240,0.26)');
    hi.addColorStop(1, 'rgba(255,251,240,0)');
    g.fillStyle = hi;
    g.fillRect(x - rad * 1.2, y - rad * 1.2, rad * 2.4, rad * 2.4);
  }
  // a warm rim on the upper-left edges (the silhouette minus itself shifted toward the sun)
  const rim = makeCanvas(W, H);
  const rg = rim.getContext('2d')!;
  rg.drawImage(mask, 0, 0);
  rg.globalCompositeOperation = 'destination-out';
  rg.drawImage(mask, -5 * S, -6 * S);
  rg.globalCompositeOperation = 'source-in';
  rg.fillStyle = 'rgba(255,236,200,0.85)';
  rg.fillRect(0, 0, W, H);
  g.filter = `blur(${(2 * S).toFixed(1)}px)`;
  g.drawImage(rim, 0, 0);
  g.filter = 'none';
  // brush dabs, masked to the cloud
  const dabs = makeCanvas(W, H);
  const dg = dabs.getContext('2d')!;
  dg.drawImage(brushCanvas(), -((r() * 200) | 0), -((r() * 120) | 0), W * 0.7, W * 0.7);
  dg.drawImage(brushCanvas(), W * 0.45, -((r() * 100) | 0), W * 0.7, W * 0.7);
  dg.globalCompositeOperation = 'destination-in';
  dg.drawImage(c, 0, 0);
  g.globalCompositeOperation = 'soft-light';
  g.globalAlpha = 0.7;
  g.drawImage(dabs, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
const TEX: THREE.CanvasTexture[] = [];
export const cloudTexture = (v: number) => {
  const i = ((v % 5) + 5) % 5;
  return (TEX[i] ??= paintCloud(i + 1));
};

export type CloudSpec = {pos: V3; w: number; v: number; tint?: string; opacity?: number};
/** sprite height / width of every cloud */
export const CLOUD_ASPECT = H / W;

/** one painted cloud sprite (`w` = width in units; aspect fixed). Glows, flames and beams draw after the clouds
 *  (renderOrder 2-5), so a cloud that passes in front of lit magic needs `order` 6 to cover it. */
export const Cloud: React.FC<CloudSpec & {offset?: V3; order?: number}> = ({pos, w, v, tint = '#ffffff', opacity = 1, offset = [0, 0, 0], order = 1}) => {
  const mat = useMemo(() => new THREE.SpriteMaterial({map: cloudTexture(v), transparent: true, depthWrite: false, fog: false}), [v]);
  useEffect(() => () => mat.dispose(), [mat]);
  mat.color.set(tint);
  mat.opacity = opacity;
  if (opacity <= 0.002) return null;
  return <sprite material={mat} position={[pos[0] + offset[0], pos[1] + offset[1], pos[2] + offset[2]]} scale={[w, (w * H) / W, 1]} renderOrder={order} />;
};

/** lit magic for `cloudOrders`: a centre and a radius (units) that covers its glow */
export type Spot = {c: V3; r: number};
/** renderOrder for each cloud in `list` (same order). Glows, flames and beams draw after the clouds (renderOrder 2-5), so
 *  a cloud gets 6 (drawn after them) when lit magic behind it overlaps its rectangle on screen, or when a cloud behind
 *  it that draws late overlaps it (so clouds keep their depth order); else 1. An order only flips while something
 *  crosses a rectangle's edge, where the sprite is clear, so it never pops. */
export const cloudOrders = (list: {pos: V3; w: number; opacity?: number}[], pose: Pose, spots: Spot[]) => {
  const {pos: cam, r, u, f} = poseBasis(pose);
  const view = (q: V3) => {
    const d = new THREE.Vector3(q[0] - cam.x, q[1] - cam.y, q[2] - cam.z);
    const z = d.dot(f);
    return {x: d.dot(r) / z, y: d.dot(u) / z, z};
  };
  const lit = spots.map((s) => {
    const v = view(s.c);
    return {...v, r: s.r / v.z};
  });
  const cl = list.map((c) => {
    const v = view(c.pos);
    return {...v, hw: c.w / 2 / v.z, hh: (c.w * CLOUD_ASPECT) / 2 / v.z, on: (c.opacity ?? 1) > 0.002 && v.z > 1};
  });
  const order = list.map(() => 1);
  const late: number[] = [];
  const byDepth = cl.map((_, i) => i).filter((i) => cl[i].on).sort((a, b) => cl[b].z - cl[a].z); // far to near
  for (const i of byDepth) {
    const c = cl[i];
    const overSpot = lit.some((s) => s.z > c.z && Math.abs(s.x - c.x) < c.hw + s.r && Math.abs(s.y - c.y) < c.hh + s.r);
    const overLate = late.some((j) => Math.abs(cl[j].x - c.x) < c.hw + cl[j].hw && Math.abs(cl[j].y - c.y) < c.hh + cl[j].hh);
    if (overSpot || overLate) {
      order[i] = 6;
      late.push(i);
    }
  }
  return order;
};

/** a seeded ring of clouds (the sea below the islands, or a ring of wisps) */
export const cloudRing = (seed: number, n: number, r0: number, r1: number, y0: number, y1: number, w0: number, w1: number, tint?: string): CloudSpec[] => {
  const r = rng(seed);
  return Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2 + r() * 0.5;
    const rad = r0 + (r1 - r0) * r();
    return {pos: [Math.cos(a) * rad, y0 + (y1 - y0) * r(), Math.sin(a) * rad] as V3, w: w0 + (w1 - w0) * r(), v: Math.floor(r() * 5), tint};
  });
};

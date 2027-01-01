// The 2D finish over everything (UI included): a static painted-canvas texture (brush dabs + a fine canvas weave +
// soft mottling, soft-light) and a subtle film grain: ONE grain tile baked once, drawn each frame at a seeded offset
// (overlay). Both are baked from seeded generators, so every frame is deterministic.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {brushCanvas, makeCanvas} from './paint';
import {rng} from './timing';

const TILE = 384;
let GRAIN: HTMLCanvasElement | null = null;
/** soft ~1.5 px clumps of mean-neutral noise, seamless */
const grainTile = () => {
  if (GRAIN) return GRAIN;
  const r = rng(9001);
  const S = TILE;
  const raw = new Float32Array(S * S).map(() => r() + r() + r() - 1.5);
  // soften with a 3x3 kernel (wrapping, so the tile repeats seamlessly), then scale to ~30 grey levels round 128
  const v = new Float32Array(S * S);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      let s = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) s += (dx === 0 ? 2 : 1) * (dy === 0 ? 2 : 1) * raw[((y + dy + S) % S) * S + ((x + dx + S) % S)];
      v[y * S + x] = s / 6; // the kernel's weights: sqrt(sum w^2) = 6, so v keeps the raw spread (sd 0.5)
    }
  const c = makeCanvas(S, S);
  const g = c.getContext('2d')!;
  const im = g.createImageData(S, S);
  for (let i = 0; i < S * S; i++) {
    const k = Math.max(0, Math.min(255, Math.round(128 + v[i] * 60)));
    im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = k;
    im.data[i * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  GRAIN = c;
  return c;
};

let CANVAS: HTMLCanvasElement | null = null;
/** the painted canvas: big brush dabs, a fine weave, soft blotches (half size, drawn enlarged) */
const canvasTexture = () => {
  if (CANVAS) return CANVAS;
  const W = 960;
  const H = 540;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgb(128,128,128)';
  g.fillRect(0, 0, W, H);
  const r = rng(5150);
  for (let i = 0; i < 180; i++) {
    const x = r() * W;
    const y = r() * H;
    const rad = 30 + r() * 110;
    const v = r() < 0.5 ? 255 : 0;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${v},${v},${v},${(0.035 + r() * 0.04).toFixed(3)})`);
    gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = gr;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.globalAlpha = 0.55;
  const b = brushCanvas();
  for (let y = 0; y < H; y += 256) for (let x = 0; x < W; x += 256) g.drawImage(b, x, y, 256, 256);
  g.globalAlpha = 1;
  // canvas weave: faint crossing threads
  for (let y = 0; y < H; y += 2) {
    g.fillStyle = `rgba(${y % 4 === 0 ? 255 : 0},${y % 4 === 0 ? 255 : 0},${y % 4 === 0 ? 255 : 0},0.025)`;
    g.fillRect(0, y, W, 1);
  }
  for (let x = 0; x < W; x += 2) {
    g.fillStyle = `rgba(${x % 4 === 0 ? 0 : 255},${x % 4 === 0 ? 0 : 255},${x % 4 === 0 ? 0 : 255},0.02)`;
    g.fillRect(x, 0, 1, H);
  }
  CANVAS = c;
  return c;
};

const layer = (blend: React.CSSProperties['mixBlendMode'], opacity: number): React.CSSProperties => ({
  position: 'absolute',
  left: 0,
  top: 0,
  width: '100%',
  height: '100%',
  mixBlendMode: blend,
  opacity,
  pointerEvents: 'none',
});

/** film grain: the baked tile at a new seeded offset every frame */
export const Grain: React.FC<{strength?: number}> = ({strength = 0.14}) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    const r = rng(frame * 7919 + 13);
    const p = g.createPattern(grainTile(), 'repeat')!;
    p.setTransform(new DOMMatrix().translateSelf(Math.floor(r() * TILE), Math.floor(r() * TILE)));
    g.fillStyle = p;
    g.fillRect(0, 0, 1920, 1080);
  }, [frame]);
  return <canvas ref={ref} width={1920} height={1080} style={layer('overlay', strength)} />;
};

/** the static painted-canvas texture */
export const PaintTexture: React.FC<{strength?: number}> = ({strength = 0.4}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    g.imageSmoothingQuality = 'high';
    g.drawImage(canvasTexture(), 0, 0, 1920, 1080);
  }, []);
  return <canvas ref={ref} width={1920} height={1080} style={layer('soft-light', strength)} />;
};

/** the finish: canvas texture, then grain, on top of everything */
export const Film: React.FC<{grain?: number; texture?: number}> = ({grain = 0.14, texture = 0.4}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <PaintTexture strength={texture} />
    <Grain strength={grain} />
  </AbsoluteFill>
);

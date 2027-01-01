// A faint paper tooth over the whole frame, so the white page reads as real drawing paper, not screen white. Painted
// ONCE on a canvas (seamless 512 px tile: per-pixel tooth, 3 px grain, soft 40 px formation clouds, rare specks and a
// few short fibres), then multiplied over everything: ink stays pure black, the page stays white, just never flat.
import React from 'react';

let tile = '';
const rng = (seed: number) => () => {
  let t = Math.imul((seed = (seed + 0x6d2b79f5) | 0) ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** Periodic value noise in [-1, 1], wrapping at `size` (so the tile repeats without seams). */
const noise = (r: () => number, size: number, cell: number) => {
  const n = size / cell, v = Array.from({length: n * n}, () => r() * 2 - 1), at = (i: number, j: number) => v[((j + n) % n) * n + ((i + n) % n)];
  const s = (u: number) => u * u * (3 - 2 * u);
  return (x: number, y: number) => {
    const fx = x / cell, fy = y / cell, i = Math.floor(fx), j = Math.floor(fy), u = s(fx - i), w = s(fy - j);
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - w) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * w;
  };
};
const paperTooth = () => {
  if (tile || typeof document === 'undefined') return tile;
  const S = 512, r = rng(907);
  const cv = Object.assign(document.createElement('canvas'), {width: S, height: S});
  const g = cv.getContext('2d');
  if (!g) return '';
  const grain = noise(r, S, 4), cloud = noise(r, S, 64);
  const im = g.createImageData(S, S), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const x = (i / 4) % S, y = Math.floor(i / 4 / S);
    const dark = 4.2 * r() + 2.6 * (grain(x, y) * 0.5 + 0.5) + 3.4 * (cloud(x, y) * 0.5 + 0.5); // 0 .. ~10 levels
    d[i] = 255 - dark * 0.9;
    d[i + 1] = 255 - dark * 0.95;
    d[i + 2] = 255 - dark * 1.15; // a hair warmer in the darker tooth
    d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  // rare specks and short fibres, drawn on all 9 wrap positions so they cross the tile edges cleanly
  const marks: (() => void)[] = [];
  for (let k = 0; k < 26; k++) {
    const x = r() * S, y = r() * S, rad = 0.5 + r() * 0.8, a = 0.1 + r() * 0.12;
    marks.push(() => {
      g.fillStyle = `rgba(90,80,70,${a.toFixed(3)})`;
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.fill();
    });
  }
  for (let k = 0; k < 14; k++) {
    const x = r() * S, y = r() * S, ang = r() * Math.PI, len = 10 + r() * 22, bend = (r() - 0.5) * 8, a = 0.05 + r() * 0.05;
    marks.push(() => {
      g.strokeStyle = `rgba(110,100,90,${a.toFixed(3)})`;
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(ang) * len * 0.5 - Math.sin(ang) * bend, y + Math.sin(ang) * len * 0.5 + Math.cos(ang) * bend, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      g.stroke();
    });
  }
  [-S, 0, S].forEach((dx) =>
    [-S, 0, S].forEach((dy) => {
      g.save();
      g.translate(dx, dy);
      marks.forEach((m) => m());
      g.restore();
    }),
  );
  tile = cv.toDataURL('image/png');
  return tile;
};

/** Put it right before FilmGrain, straight inside the root (no transformed wrapper: it must multiply with the frame). */
export const PaperTooth: React.FC<{strength?: number}> = ({strength = 1}) => {
  const src = paperTooth();
  if (!src) return null;
  return (
    <div
      style={{position: 'absolute', inset: 0, backgroundImage: `url(${src})`, backgroundSize: '512px 512px', mixBlendMode: 'multiply', opacity: Math.min(0.999, strength), pointerEvents: 'none'}}
    />
  );
};

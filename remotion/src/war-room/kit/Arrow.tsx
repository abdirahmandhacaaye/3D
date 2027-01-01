import React from 'react';
import {Cam, toScreen} from './camera';
import {P, arcLengths, between} from './path';

/**
 * A campaign arrow: a tapered body along a curved path, the head riding the tangent at the tip. It grows with `to`
 * (0..1 of the path length). `width(s)` gives the body width in map pixels at fraction s of the WHOLE path (taper it
 * to show an army shrinking); it scales gently with the zoom (k^0.4) so it stays readable at every scale.
 */
export const CampaignArrow: React.FC<{
  pts: P[];
  lens: number[];
  from?: number;
  to: number;
  cam: Cam;
  cx: number;
  width: (s: number) => number;
  fill: string;
  edge: string;
  opacity?: number;
  hatch?: boolean;
  id: string;
}> = ({pts, lens, from = 0, to, cam, cx, width, fill, edge, opacity = 1, hatch = false, id}) => {
  const total = lens[lens.length - 1];
  if (to <= from + 0.002 || opacity <= 0.001) return null;
  const scr = between(pts, lens, from * total, to * total).map((p) => toScreen(p, cam, cx));
  const sl = arcLengths(scr);
  const L = sl[sl.length - 1];
  if (L < 2) return null;
  const zk = Math.pow(cam.k, 0.4);
  const fracAt = (l: number) => from + ((to - from) * l) / L;
  const wTip = width(to) * zk;
  const headLen = Math.min(wTip * 2.1, L * 0.7);
  const headW = wTip * 2.5;
  const baseL = L - headLen;
  const left: P[] = [];
  const right: P[] = [];
  const center: P[] = [];
  const normalAt = (i: number) => {
    const a = scr[Math.max(0, i - 2)];
    const b = scr[Math.min(scr.length - 1, i + 2)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d] as P;
  };
  let lastI = 0;
  for (let i = 0; i < scr.length && sl[i] < baseL; i++) {
    const [nx, ny] = normalAt(i);
    const w = (width(fracAt(sl[i])) * zk) / 2;
    left.push([scr[i][0] + nx * w, scr[i][1] + ny * w]);
    right.push([scr[i][0] - nx * w, scr[i][1] - ny * w]);
    center.push(scr[i]);
    lastI = i;
  }
  // head base point on the path
  let j = lastI;
  while (j < scr.length - 1 && sl[j + 1] < baseL) j++;
  const u = Math.min(1, Math.max(0, (baseL - sl[j]) / Math.max(1e-9, sl[Math.min(j + 1, sl.length - 1)] - sl[j])));
  const nb = scr[Math.min(j + 1, scr.length - 1)];
  const base: P = [scr[j][0] + (nb[0] - scr[j][0]) * u, scr[j][1] + (nb[1] - scr[j][1]) * u];
  const tip = scr[scr.length - 1];
  const dx = tip[0] - base[0];
  const dy = tip[1] - base[1];
  const dd = Math.hypot(dx, dy) || 1;
  const hn: P = [-dy / dd, dx / dd];
  const wb = (width(fracAt(baseL)) * zk) / 2;
  const outline: P[] = [
    ...left,
    [base[0] + hn[0] * wb, base[1] + hn[1] * wb],
    [base[0] + (hn[0] * headW) / 2, base[1] + (hn[1] * headW) / 2],
    tip,
    [base[0] - (hn[0] * headW) / 2, base[1] - (hn[1] * headW) / 2],
    [base[0] - hn[0] * wb, base[1] - hn[1] * wb],
    ...right.reverse(),
  ];
  const d = outline.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + ' Z';
  const cd = center.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(0.999, opacity), willChange: 'opacity'}}>
      <defs>
        <filter id={`${id}-sh`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <pattern id={`${id}-hatch`} width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect width={12} height={12} fill={fill} />
          <rect width={5} height={12} fill="#000" opacity={0.34} />
        </pattern>
      </defs>
      <path d={d} fill="#000" opacity={0.5} transform="translate(0 6)" filter={`url(#${id}-sh)`} />
      <path d={d} fill={hatch ? `url(#${id}-hatch)` : fill} stroke={edge} strokeWidth={2.2} strokeLinejoin="round" />
      {center.length > 1 ? <path d={cd} fill="none" stroke="#FFFFFF" strokeOpacity={0.14} strokeWidth={Math.max(2, wTip * 0.3)} strokeLinecap="round" /> : null}
    </svg>
  );
};

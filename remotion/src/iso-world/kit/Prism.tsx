import React from 'react';
import {C, mix, shade} from './theme';
import {pathD, sideFaces, shadowOf, topFace, V2} from './iso';

/** Put once inside every world <svg>: shadow blurs, face gradients (light from the upper left), patterns. */
export const IsoDefs: React.FC = () => (
  <defs>
    <filter id="iw-soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="5" />
    </filter>
    <filter id="iw-contact" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="1.8" />
    </filter>
    <filter id="iw-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="7" />
    </filter>
    <radialGradient id="iw-floor" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor={C.navy} stopOpacity="0.2" />
      <stop offset="0.6" stopColor={C.navy} stopOpacity="0.08" />
      <stop offset="1" stopColor={C.navy} stopOpacity="0" />
    </radialGradient>
    <pattern id="iw-stripes" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <rect width="4" height="9" fill="#FFFFFF" fillOpacity="0.42" />
    </pattern>
    {/* walls: a touch of sky light at the top, a touch of navy at the foot (drawn on the face's own unit square) */}
    <linearGradient id="iw-wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.16" />
      <stop offset="0.42" stopColor="#FFFFFF" stopOpacity="0" />
      <stop offset="1" stopColor={C.navy} stopOpacity="0.1" />
    </linearGradient>
    {/* ambient occlusion: a fixed-height band where a wall meets the ground */}
    <linearGradient id="iw-ao" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={C.navy} stopOpacity="0" />
      <stop offset="0.55" stopColor={C.navy} stopOpacity="0.07" />
      <stop offset="1" stopColor={C.navy} stopOpacity="0.3" />
    </linearGradient>
    <linearGradient id="iw-cyl" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.1" />
      <stop offset="0.3" stopColor="#FFFFFF" stopOpacity="0.3" />
      <stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0" />
      <stop offset="1" stopColor={C.navy} stopOpacity="0.36" />
    </linearGradient>
    <linearGradient id="iw-toplight" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.24" />
      <stop offset="0.7" stopColor="#FFFFFF" stopOpacity="0" />
    </linearGradient>
    {/* window glass: sky reflection at the top, deeper at the bottom, one diagonal glint band */}
    <linearGradient id="iw-glass" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" stopColor="#E9F8FF" />
      <stop offset="0.28" stopColor="#B4E3F4" />
      <stop offset="0.3" stopColor="#D6F2FC" />
      <stop offset="0.42" stopColor="#D6F2FC" />
      <stop offset="0.44" stopColor="#9FD3EC" />
      <stop offset="1" stopColor="#6FA9D6" />
    </linearGradient>
    <linearGradient id="iw-glass-lit" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFF3C2" />
      <stop offset="1" stopColor="#FFC24A" />
    </linearGradient>
    {/* the shadow eaves and canopies throw on the wall right under them */}
    <linearGradient id="iw-eave" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={C.navy} stopOpacity="0.3" />
      <stop offset="1" stopColor={C.navy} stopOpacity="0" />
    </linearGradient>
    {/* water: lighter near the island, deeper towards the rim of the tray (an iso circle: y squashed by 0.577) */}
    <radialGradient id="iw-water" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="660" gradientTransform="scale(1 0.5774)">
      <stop offset="0.42" stopColor="#7CE0E7" />
      <stop offset="0.66" stopColor="#4DCBE1" />
      <stop offset="1" stopColor="#2FAEDA" />
    </radialGradient>
    {/* the tray's water walls: a bright skin just under the surface, darker towards the bottom */}
    <linearGradient id="iw-wside" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.34" />
      <stop offset="0.1" stopColor="#FFFFFF" stopOpacity="0.08" />
      <stop offset="1" stopColor={C.navy} stopOpacity="0.3" />
    </linearGradient>
    {/* the island's soil cliff: shaded under the grass lip and towards the water */}
    <linearGradient id="iw-cliff" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={C.navy} stopOpacity="0.2" />
      <stop offset="0.22" stopColor={C.navy} stopOpacity="0" />
      <stop offset="1" stopColor={C.navy} stopOpacity="0.24" />
    </linearGradient>
  </defs>
);

const f2 = (v: number) => v.toFixed(2);
/** SVG matrix that maps the unit square onto a parallelogram: (0,0) -> a, (1,0) -> b, (0,1) -> c. */
export const unitTo = (a: V2, b: V2, c: V2) => `matrix(${f2(b[0] - a[0])} ${f2(b[1] - a[1])} ${f2(c[0] - a[0])} ${f2(c[1] - a[1])} ${f2(a[0])} ${f2(a[1])})`;
/**
 * Fill a parallelogram (a = top-left, b = top-right, c = bottom-left) with a bounding-box gradient that FOLLOWS the
 * face: drawn as a unit rect under unitTo(), so 'top -> bottom' means up the wall, even on a slanted iso face.
 */
export const FaceFill: React.FC<{a: V2; b: V2; c: V2; fill: string; opacity?: number}> = ({a, b, c, fill, opacity}) => (
  <rect x={0} y={0} width={1} height={1} fill={fill} opacity={opacity} transform={unitTo(a, b, c)} />
);
const lerp2 = (p: V2, q: V2, t: number): V2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

export type PrismProps = {
  poly: V2[];
  z0: number;
  z1: number;
  top: string;
  /** Base colour of the walls (defaults to the top colour). The lit side is a touch darker, the shade side darker. */
  side?: string;
  ao?: boolean;
  rim?: boolean;
  /** face gradients (sky light at the top of each wall) */
  soft?: boolean;
  opacity?: number;
};
/**
 * A shaded prism, three tones: the top lightest, the wall facing the light (down-left) a little darker, the wall in
 * shade (down-right) darkest. Every wall gets a gradient that follows the face (light at the top), a fixed-height
 * occlusion band at its foot, the top a soft top-light, and the near edges a thin highlight (rim + front corner).
 */
export const Prism: React.FC<PrismProps> = ({poly, z0, z1, top, side, ao = true, rim = true, soft = true, opacity = 1}) => {
  const h = z1 - z0;
  if (h < 1e-3) return null;
  const base = side ?? top;
  const lit = shade(base, 0.93), dark = shade(base, 0.72);
  const faces = sideFaces(poly, z0, z1);
  const t = topFace(poly, z1);
  const band = Math.min(0.2, h * 0.6) / h;
  // the front corner(s): where a lit face meets a shaded one
  const corners: V2[][] = [];
  for (let i = 0; i + 1 < faces.length; i++) {
    if (faces[i].f - faces[i + 1].f > 0.5 && Math.hypot(faces[i].p[1][0] - faces[i + 1].p[0][0], faces[i].p[1][1] - faces[i + 1].p[0][1]) < 0.01) corners.push([faces[i].p[1], faces[i].p[2]]);
  }
  return (
    <g opacity={opacity < 0.999 ? opacity : undefined}>
      {faces.map((fc, i) => {
        const col = mix(dark, lit, fc.f);
        return <path key={i} d={pathD(fc.p)} fill={col} stroke={col} strokeWidth={0.9} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />;
      })}
      {soft && h > 0.04 ? faces.map((fc, i) => <FaceFill key={'w' + i} a={fc.p[3]} b={fc.p[2]} c={fc.p[0]} fill="url(#iw-wall)" />) : null}
      {ao && h > 0.04
        ? faces.map((fc, i) => <FaceFill key={'a' + i} a={lerp2(fc.p[0], fc.p[3], band)} b={lerp2(fc.p[1], fc.p[2], band)} c={fc.p[0]} fill="url(#iw-ao)" />)
        : null}
      <path d={pathD(t)} fill={top} />
      <path d={pathD(t)} fill="url(#iw-toplight)" />
      {rim ? (
        <path
          d={faces.map((fc) => `M${f2(fc.p[3][0])} ${f2(fc.p[3][1])}L${f2(fc.p[2][0])} ${f2(fc.p[2][1])}`).join('') + corners.map(([a, b]) => `M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}`).join('')}
          stroke="#FFFFFF"
          strokeOpacity={0.5}
          strokeWidth={1.3}
          strokeLinecap="round"
          fill="none"
        />
      ) : null}
    </g>
  );
};

export type ShadowItem = {poly: V2[]; h: number; base: number; a?: number; contact?: boolean};
/** Grow a footprint outwards by e (about its centre): the contact shadow is a hair larger than the object. */
const grow = (p: V2[], e: number): V2[] => {
  const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length;
  return p.map(([x, y]) => {
    const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1;
    return [x + (dx / l) * e, y + (dy / l) * e] as V2;
  });
};
/**
 * Shadows of many objects, each drawn ONCE per kind inside one blurred layer (overlaps never double up):
 * long soft shadows pushed away from the sun, plus a tight dark contact shadow hugging every footprint.
 */
export const Shadows: React.FC<{items: ShadowItem[]; opacity?: number}> = ({items, opacity = 0.17}) => {
  const live = items.filter((s) => (s.a ?? 1) > 0.01 && s.h > 0.001);
  return (
    <>
      <g filter="url(#iw-soft)" opacity={opacity}>
        {live.map((s, i) => <path key={i} d={pathD(shadowOf(s.poly, s.h, s.base))} fill={C.shadow} fillOpacity={s.a ?? 1} />)}
      </g>
      <g filter="url(#iw-contact)" opacity={0.3}>
        {live.filter((s) => s.contact !== false).map((s, i) => <path key={i} d={pathD(topFace(grow(s.poly, 0.05), s.base))} fill={C.shadow} fillOpacity={s.a ?? 1} />)}
      </g>
    </>
  );
};

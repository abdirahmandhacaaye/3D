import React, {useMemo} from 'react';
import {Cam, lonLatToScreen} from './camera';
import {safeFade} from './layout';
import {REGIONS, graticulePath, landPath, niemenPts, riverPaths} from './geo';
import {MapTexture} from './MapTexture';
import {toD} from './path';
import {C, OSWALD, SERIF} from './theme';

/** The dark sea of the map table (a soft lighter centre, darker edges). Drawn once under every map layer. */
export const SeaBackground: React.FC = () => (
  <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <radialGradient id="wr-sea" cx="50%" cy="46%" r="75%">
        <stop offset="0" stopColor={C.seaHi} />
        <stop offset="1" stopColor="#0A0F13" />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={1920} height={1080} fill="url(#wr-sea)" />
  </svg>
);

// Two faint folds across the sheet (map units), like a field map that lived in a pocket.
const CREASES: [number, number, number, number][] = [
  [520, -1600, 520, 1700],
  [-3200, 40, 2500, 40],
];

/**
 * The map: textured land (relief, mottling, forests, paper tooth, stains, engraved coasts: see MapTexture) under crisp
 * vectors: a faint graticule, the coastline, the river network, two paper folds and a parchment "lamp" that lights the
 * land around the camera focus. Geography is projected once (map units) and moved with ONE transform; strokes keep
 * their width with vector-effect, so glides and zooms stay cheap and crisp. Draw it on top of <SeaBackground/>.
 */
export const MapLayer: React.FC<{cam: Cam; cx: number; lamp?: number; river?: number; id: string; style?: React.CSSProperties}> = ({cam, cx, lamp = 1, river = 1, id, style}) => {
  const land = landPath();
  const grat = graticulePath();
  const riverD = useMemo(() => toD(niemenPts()), []);
  const rivers = riverPaths();
  const tf = `translate(${(cx - cam.x * cam.k).toFixed(2)} ${(540 - cam.y * cam.k).toFixed(2)}) scale(${cam.k.toFixed(5)})`;
  const px = 1 / cam.k; // one screen pixel in map units
  const line = {fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, vectorEffect: 'non-scaling-stroke' as const};
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, ...style}}>
      <MapTexture cam={cam} cx={cx} />
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <radialGradient id={`${id}-lamp`} gradientUnits="userSpaceOnUse" cx={cam.x} cy={cam.y} r={860 / cam.k}>
            <stop offset="0" stopColor={C.parchment} stopOpacity={0.19 * lamp} />
            <stop offset="0.55" stopColor={C.parchment} stopOpacity={0.07 * lamp} />
            <stop offset="1" stopColor={C.parchment} stopOpacity={0} />
          </radialGradient>
        </defs>
        <g transform={tf}>
          <path d={land} fill={`url(#${id}-lamp)`} />
          <path d={grat} {...line} stroke={C.parchment} strokeOpacity={0.065} strokeWidth={1} />
          <path d={land} {...line} stroke={C.border} strokeWidth={1.4} />
          {river > 0 ? (
            <g opacity={Math.min(1, river)}>
              {rivers.map((r) => (
                <path key={`${r.name}-u`} d={r.d} {...line} stroke={C.ink} strokeOpacity={0.3} strokeWidth={r.w + 2.6} />
              ))}
              {rivers.map((r) => (
                <path key={r.name} d={r.d} {...line} stroke={C.river} strokeOpacity={0.9} strokeWidth={r.w} />
              ))}
              <path d={riverD} {...line} stroke={C.ink} strokeOpacity={0.35} strokeWidth={5} />
              <path d={riverD} {...line} stroke={C.river} strokeOpacity={0.95} strokeWidth={2.6} />
            </g>
          ) : null}
          {CREASES.map(([x1, y1, x2, y2], i) => {
            const v = x1 === x2;
            const o = 1.5 * px;
            return (
              <g key={i}>
                <line x1={x1 + (v ? o : 0)} y1={y1 + (v ? 0 : o)} x2={x2 + (v ? o : 0)} y2={y2 + (v ? 0 : o)} stroke="#000" strokeOpacity={0.13} strokeWidth={3} vectorEffect="non-scaling-stroke" />
                <line x1={x1 - (v ? o : 0)} y1={y1 - (v ? 0 : o)} x2={x2 - (v ? o : 0)} y2={y2 - (v ? 0 : o)} stroke={C.parchment} strokeOpacity={0.06} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};

/** Territory, sea and river names at a constant screen size (they never scale with the zoom). */
export const MapLabels: React.FC<{cam: Cam; cx: number; opacity: number; webcam: boolean}> = ({cam, cx, opacity, webcam}) => {
  if (opacity <= 0.001) return null;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(0.999, opacity), willChange: 'opacity'}}>
      {REGIONS.map((r) => {
        const [x, y] = lonLatToScreen(r.lon, r.lat, cam, cx);
        if (x < -700 || x > 2620 || y < -200 || y > 1280) return null;
        const fade = safeFade(x, y, (r.text.length * r.size * (r.italic ? 0.42 : 0.5 + r.spacing)) / 2, r.size, webcam);
        if (fade <= 0.01) return null;
        return (
          <text
            opacity={fade}
            key={r.text}
            x={x + (r.spacing * r.size) / 2}
            y={y}
            textAnchor="middle"
            fontFamily={r.italic ? SERIF : OSWALD}
            fontStyle={r.italic ? 'italic' : 'normal'}
            fontWeight={r.italic ? 600 : 500}
            fontSize={r.size}
            letterSpacing={`${r.spacing}em`}
            fill={r.italic ? C.frost : C.parchment}
            fillOpacity={r.italic ? 0.62 : 0.5}
            textRendering="geometricPrecision"
          >
            {r.text}
          </text>
        );
      })}
    </svg>
  );
};

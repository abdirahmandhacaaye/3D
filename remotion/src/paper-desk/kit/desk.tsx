// The desk world: layout, oak desk, paper sheets, the camera rig, light, grain and the shared SVG defs.
import React, {createContext, useContext, useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, random} from 'remotion';
import {speedBlur, type Pt} from './motion';
import {grainTile, paperTile, toothTile, woodTile} from './textures';
import {C, sh} from './theme';

// Layout: with a webcam in the top-right corner, centre everything on x = 760 instead of 960.
export type Layout = {cx: number; webcam: boolean};
export const layoutFor = (webcam: boolean): Layout => ({cx: webcam ? 760 : 960, webcam});
export const LayoutCtx = createContext<Layout>(layoutFor(true));
export const useLayout = () => useContext(LayoutCtx);
/** Holds the render until an image is downloaded AND decoded, so a CSS background never paints empty. False if it fails. */
export const useImage = (src?: string) => {
  const [handle] = useState(() => (src ? delayRender(`image ${src}`) : null));
  const [state, setState] = useState<'wait' | 'ok' | 'fail'>(src ? 'wait' : 'fail');
  useEffect(() => void (src && Object.assign(new Image(), {src}).decode().then(() => setState('ok'), () => setState('fail'))), [src]);
  useEffect(() => void (state !== 'wait' && handle !== null && continueRender(handle)), [state, handle]); // after React committed the state
  return state === 'ok';
};
/**
 * The tabletop (world space); make it larger than every camera view. `photo` = a seamless top-down wood photo
 * (e.g. staticFile('paper-desk/desk-oak.jpg')) tiled at `tile` px; without it (or if it fails) the painted oak is used.
 */
export const Desk: React.FC<{x: number; y: number; w: number; h: number; photo?: string; tile?: [number, number]; tone?: number}> = ({x, y, w, h, photo, tile = [3520, 2160], tone = 0.14}) => {
  const ok = useImage(photo), [img, size] = ok ? [`url(${photo})`, `${tile[0]}px ${tile[1]}px`] : [`url(${woodTile()})`, '1600px 1040px'];
  const shade = `linear-gradient(rgba(58,32,14,${tone}), rgba(58,32,14,${tone}))`; // deepens the wood so paper and ink pop
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h, backgroundColor: C.oak, backgroundImage: `${shade}, ${img}`, backgroundSize: `100% 100%, ${size}`}} />;
};

export type SheetKind = 'plain' | 'dots' | 'graph' | 'ruled' | 'card';
const PATTERN: Record<SheetKind, [string, string, string, string][]> = {
  // [image, size, position, repeat]
  plain: [],
  dots: [[`radial-gradient(circle, ${C.dot} 1.05px, rgba(226,218,203,0) 1.85px)`, '36px 36px', '0 0', 'repeat']],
  graph: [
    ['linear-gradient(to right, rgba(84,140,190,0.42) 1.5px, transparent 1.5px)', '120px 120px', '-1px 0', 'repeat'],
    ['linear-gradient(to bottom, rgba(84,140,190,0.42) 1.5px, transparent 1.5px)', '120px 120px', '0 -1px', 'repeat'],
    ['linear-gradient(to right, rgba(110,160,205,0.22) 1px, transparent 1px)', '24px 24px', '0 0', 'repeat'],
    ['linear-gradient(to bottom, rgba(110,160,205,0.22) 1px, transparent 1px)', '24px 24px', '0 0', 'repeat'],
  ],
  ruled: [
    ['linear-gradient(to right, transparent 118px, rgba(222,110,110,0.55) 118px, rgba(222,110,110,0.55) 120px, transparent 120px)', '100% 100%', '0 0', 'no-repeat'],
    ['repeating-linear-gradient(to bottom, transparent 0px, transparent 45px, rgba(110,150,215,0.42) 45px, rgba(110,150,215,0.42) 47px, transparent 47px, transparent 48px)', '100% calc(100% - 150px)', '0 150px', 'no-repeat'],
  ],
  card: [
    ['linear-gradient(to bottom, transparent 110px, rgba(222,98,98,0.6) 110px, rgba(222,98,98,0.6) 112px, transparent 112px)', '100% 100%', '0 0', 'no-repeat'],
    ['repeating-linear-gradient(to bottom, transparent 0px, transparent 51px, rgba(110,150,215,0.38) 51px, rgba(110,150,215,0.38) 53px, transparent 53px, transparent 54px)', '100% calc(100% - 112px)', '0 112px', 'no-repeat'],
  ],
};

export type Corner = 'tl' | 'tr' | 'bl' | 'br';
const CORNER: Record<Corner, [string, number]> = {tl: ['0% 0%', 135], tr: ['100% 0%', 225], bl: ['0% 100%', 45], br: ['100% 100%', 315]};
/** Per-sheet surface (seeded by the sheet's place, so no two sheets match): warm unevenness, an optional curl or crease. */
const surface = (seed: string, curl?: Corner, crease?: number): [string, string, string, string][] => {
  const r = (k: string) => random(`${seed}-${k}`);
  const blot = (i: number) => {
    const c = i === 2 ? '255,255,255' : '170,126,76', a = i === 2 ? 0.22 : 0.05 + 0.05 * r(`a${i}`);
    return `radial-gradient(ellipse ${45 + 35 * r(`w${i}`)}% ${35 + 30 * r(`h${i}`)}% at ${100 * r(`x${i}`)}% ${100 * r(`y${i}`)}%, rgba(${c},${a.toFixed(3)}), rgba(${c},0))`;
  };
  const out: [string, string, string, string][] = [0, 1, 2].map((i) => [blot(i), '100% 100%', '0 0', 'no-repeat']);
  if (curl) {
    const [at, deg] = CORNER[curl]; // the lifted corner catches light; a soft shadow line marks where it bends
    out.unshift([`radial-gradient(circle at ${at}, rgba(255,255,255,0.4), rgba(255,255,255,0) 150px)`, '100% 100%', '0 0', 'no-repeat'],
      [`linear-gradient(${deg}deg, rgba(120,86,48,0) 80px, rgba(120,86,48,0.075) 104px, rgba(120,86,48,0) 150px)`, '100% 100%', '0 0', 'no-repeat']);
  }
  if (crease !== undefined) out.unshift([`linear-gradient(${crease}deg, rgba(0,0,0,0) calc(50% - 2px), rgba(255,255,255,0.6) 50%, rgba(120,90,50,0.1) calc(50% + 2px), rgba(0,0,0,0) calc(50% + 8px))`, '100% 100%', '0 0', 'no-repeat']);
  return out;
};
/** A sheet of paper lying on the desk. (x, y) = centre; children are placed relative to that centre. */
export const Sheet: React.FC<{
  x: number; y: number; w: number; h: number; rot?: number; kind?: SheetKind; color?: string; curl?: Corner; crease?: number;
  dx?: number; dy?: number; lift?: number; style?: React.CSSProperties; children?: React.ReactNode;
}> = ({x, y, w, h, rot = 0, kind = 'plain', color = C.paper, curl, crease, dx = 0, dy = 0, lift = 0, style, children}) => {
  const layers = [...surface(`${x}|${y}|${w}`, curl, crease), [`url(${paperTile()})`, '640px 640px', '0 0', 'repeat'], ...PATTERN[kind]];
  const bg = (i: number) => layers.map((l) => l[i]).join(',');
  return (
    <div
      style={{
        position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`,
        backgroundColor: color, backgroundImage: bg(0), backgroundSize: bg(1), backgroundPosition: bg(2), backgroundRepeat: bg(3),
        // edge shading inside (lit top-left edge, darker rim), then contact, mid and soft shadows on the desk
        boxShadow: `inset 0 0 36px rgba(130,96,56,0.11), inset 1px 1px 0 rgba(255,255,255,0.6), inset -1px -1px 0 rgba(120,90,50,0.12), 0 0 0 0.5px ${sh(0.16)}, 0 1px 2px ${sh(0.36 - 0.2 * lift)}, ${2 + 10 * lift}px ${3 + 14 * lift}px ${7 + 8 * lift}px ${sh(0.18 + 0.04 * lift)}, ${10 + 18 * lift}px ${16 + 22 * lift}px 34px ${sh(0.2)}`,
        ...style,
      }}
    >
      <div style={{position: 'absolute', left: w / 2, top: h / 2}}>{children}</div>
    </div>
  );
};
/**
 * The camera: moves the world, adds the slow push-in of cameraLife(), and blurs along big moves at peak speed (max 6 px).
 * `tools` are drawn above the paper, in the same world coordinates, and blur with it.
 */
export const CameraRig: React.FC<{cam: Pt; vel: Pt; zoom?: number; dy?: number; children: React.ReactNode; tools?: React.ReactNode}> = ({cam, vel, zoom = 1, dy = 0, children, tools}) => {
  const {cx} = useLayout();
  // The camera point lands on (cx, 540 + dy) and the world scales about it (zoom from cameraLife).
  const tx = cx + 80 - zoom * cam.x, ty = 540 + 80 + dy - zoom * cam.y, b = speedBlur(vel.x, vel.y);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="pd-camblur" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation={`${b.x.toFixed(2)} ${b.y.toFixed(2)}`} /></filter>
      </svg>
      {/* oversized by 80 px so the blur's soft edge stays outside the frame */}
      <div style={{position: 'absolute', left: -80, top: -80, width: 2080, height: 1240, filter: b.on ? 'url(#pd-camblur)' : 'none'}}>
        {/* perspective + a 0.002 deg tilt (invisible: < 0.01 px) make Chrome draw text as true outlines. With a flat 2D
            matrix it snaps every glyph to whole pixels, so during the slow push text would tick 1 px at a time against
            the paper. Measured: steps of 0.99 px every ~10 frames before, a smooth 0.03-0.07 px a frame after. */}
        <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `perspective(20000px) translate(${tx}px, ${ty}px) scale(${zoom}) rotateX(0.002deg)`}}>
          {children}
          {tools}
        </div>
      </div>
    </AbsoluteFill>
  );
};
/** Soft daylight from the top-left and a gentle warm falloff to the corners (screen space). */
export const Light: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(85% 75% at 8% 0%, rgba(255,248,230,0.22) 0%, rgba(255,248,230,0) 70%), radial-gradient(130% 110% at 45% 40%, rgba(0,0,0,0) 55%, rgba(66,40,16,0.2) 100%)'}} />
);
/** Film grain: one tile painted once, moved to a seeded offset every 2 frames. */
export const Grain: React.FC<{frame: number; opacity?: number}> = ({frame, opacity = 0.09}) => {
  const f = Math.floor(frame / 2), o = (k: string) => -Math.floor(random(`pd-g${k}-${f}`) * 256);
  return (
    <AbsoluteFill style={{overflow: 'hidden', pointerEvents: 'none', mixBlendMode: 'overlay', opacity}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 2176, height: 1336, backgroundImage: `url(${grainTile()})`, transform: `translate(${o('x')}px, ${o('y')}px)`}} />
    </AbsoluteFill>
  );
};

const vg = (id: string, stops: [number, string][], diag = false) => (
  <linearGradient id={id} x1="0" y1="0" x2={diag ? 1 : 0} y2="1">{stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}</linearGradient>
);
/** Gradients, blurs and the graphite-tooth mask used by the tools and stationery. Mount ONCE. */
export const KitDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}} aria-hidden>
    <defs>
      {vg('pd-navy', [[0, '#0A1230'], [0.14, '#1B2B5E'], [0.29, '#4C67AC'], [0.4, '#2B4182'], [0.66, '#17255A'], [0.86, '#0E1738'], [0.94, '#26386F'], [1, '#0A1128']])}
      {vg('pd-gold', [[0, '#7E5A1C'], [0.18, '#D9AE55'], [0.33, '#FFF0C0'], [0.46, '#E3B65C'], [0.72, '#A57A2C'], [0.9, '#CFA65A'], [1, '#6E4C14']])}
      {vg('pd-black', [[0, '#000'], [0.2, '#2C2C30'], [0.33, '#80808A'], [0.45, '#1E1E22'], [0.85, '#060607'], [0.94, '#2A2A2E'], [1, '#000']])}
      {vg('pd-yellow', [[0, '#B98F00'], [0.14, '#F0C81C'], [0.3, '#FFF4AE'], [0.42, '#FFE33F'], [0.72, '#F1C710'], [0.9, '#E0B40A'], [1, '#A88200']])}
      {vg('pd-yellowcap', [[0, '#A98200'], [0.15, '#E9BD0E'], [0.3, '#FFEE8E'], [0.45, '#F7D21E'], [0.8, '#DDB000'], [1, '#9C7800']])}
      {vg('pd-collar', [[0, 'rgba(196,186,148,0.95)'], [0.3, 'rgba(255,252,236,0.97)'], [0.62, 'rgba(232,222,184,0.95)'], [1, 'rgba(168,158,120,0.95)']])}
      {vg('pd-wood', [[0, '#B88E5E'], [0.3, '#F2D7B0'], [0.55, '#E0BC8C'], [1, '#A97F50']])}
      {vg('pd-metal', [[0, '#6F7378'], [0.25, '#E9ECEF'], [0.4, '#B4B9BF'], [0.7, '#8C9197'], [0.88, '#D0D4D8'], [1, '#5E6267']])}
      {vg('pd-eraser', [[0, '#B85A5E'], [0.3, '#F3A6A4'], [0.6, '#E38485'], [1, '#A84E52']])}
      {vg('pd-clipmetal', [[0, '#8E979F'], [0.3, '#F4F7FA'], [0.5, '#9AA3AC'], [0.75, '#E6EAEE'], [1, '#7D8690']], true)}
      {vg('pd-sheen', [[0, 'rgba(255,255,255,0.32)'], [0.45, 'rgba(255,255,255,0.04)'], [1, 'rgba(255,255,255,0.18)']], true)}
      <filter id="pd-b1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2" /></filter>
      <filter id="pd-b3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" /></filter>
      <filter id="pd-b6" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6" /></filter>
      <filter id="pd-b14" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14" /></filter>
      <pattern id="pd-tooth-pat" width="128" height="128" patternUnits="userSpaceOnUse"><image href={toothTile()} width="128" height="128" /></pattern>
      <mask id="pd-tooth" maskUnits="userSpaceOnUse" x="-6000" y="-6000" width="12000" height="12000"><rect x="-6000" y="-6000" width="12000" height="12000" fill="url(#pd-tooth-pat)" /></mask>
    </defs>
  </svg>
);

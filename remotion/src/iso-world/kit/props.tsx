import React from 'react';
import {C, mix, shade} from './theme';
import {discPts, iso, pathD, roundRect, S, sideFaces, topFace, turnedRect, V2, V3, wallPt, wallQuad} from './iso';
import {FaceFill, Prism} from './Prism';

const q = pathD;
const f2 = (v: number) => v.toFixed(2);
const seg = (a: V2, b: V2) => `M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}`;
const lerp2 = (p: V2, r: V2, t: number): V2 => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t];
/** Window frames, trims, fascia boards: one warm white. */
export const FRAME = '#FFFDF7';

/** Scale a group about an iso anchor point (grow, squash). */
export const about = (p: V2, sx: number, sy = sx) => `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${(-p[0]).toFixed(2)} ${(-p[1]).toFixed(2)})`;

// ---- windows + doors -----------------------------------------------------------------------------------------
export type WinSpec = {face: 'y' | 'x'; plane: number; u0: number; u1: number; z0: number; z1: number};
/** Where a house's windows go (shared by the house and the dusk glow layer). */
export const winSpecs = ({x, y, z, w, d, h, wins = 2, door = true}: {x: number; y: number; z: number; w: number; d: number; h: number; wins?: number; door?: boolean}): WinSpec[] => {
  const x0 = x - w / 2, x1 = x + w / 2, y0 = y - d / 2;
  const ww = Math.min(0.2, (w - 0.3) / (wins + 0.8));
  const z0 = z + h * 0.36, z1 = z0 + Math.min(0.24, h * 0.36);
  const out: WinSpec[] = [];
  for (let i = 0; i < wins; i++) {
    if (door && i === 0) continue;
    const u = x0 + ((i + 1) / (wins + 1)) * w;
    out.push({face: 'y', plane: y + d / 2, u0: u - ww / 2, u1: u + ww / 2, z0, z1});
  }
  const n = Math.max(1, Math.round(d / 0.55));
  const ws = Math.min(ww, d / (n + 1) - 0.09);
  for (let i = 0; i < n; i++) {
    const u = y0 + ((i + 1) / (n + 1)) * d;
    out.push({face: 'x', plane: x1, u0: u - ws / 2, u1: u + ws / 2, z0, z1});
  }
  return out;
};
export const winPoly = (sp: WinSpec): V2[] => wallQuad(sp.face, sp.plane + 0.004, sp.u0, sp.u1, sp.z0, sp.z1);

/**
 * A window on the lit (+y) or shaded (+x) wall: white frame, glass with a sky reflection (a gradient that follows the
 * wall), a cross mullion and a sill (or a flower box) that sticks out of the wall. Glass turns warm gold as lit -> 1.
 */
export const Win: React.FC<{sp: WinSpec; lit?: number; flowers?: boolean; frame?: string}> = ({sp, lit = 0, flowers = false, frame = FRAME}) => {
  const {face, u0, u1, z0, z1} = sp;
  const at = sp.plane + 0.004;
  const P = (u: number, zz: number) => wallPt(face, at, u, zz);
  const litFace = face === 'y';
  const fc = litFace ? frame : shade(frame, 0.8);
  const fr = 0.026, um = (u0 + u1) / 2, zm = z0 + (z1 - z0) * 0.55;
  const ledge = (e: number, dep: number) => (face === 'y' ? roundRect(u0 - e, sp.plane, u1 + e, sp.plane + dep) : roundRect(sp.plane, u0 - e, sp.plane + dep, u1 + e));
  const onLedge = (t: number, zz: number) => (face === 'y' ? iso(u0 + (u1 - u0) * t, sp.plane + 0.03, zz) : iso(sp.plane + 0.03, u0 + (u1 - u0) * t, zz));
  return (
    <g>
      <path d={q(wallQuad(face, at, u0 - fr, u1 + fr, z0 - fr, z1 + fr))} fill={fc} />
      <FaceFill a={P(u0, z1)} b={P(u1, z1)} c={P(u0, z0)} fill="url(#iw-glass)" />
      {!litFace ? <path d={q(wallQuad(face, at, u0, u1, z0, z1))} fill={C.navy} opacity={0.2} /> : null}
      {lit > 0.005 ? <FaceFill a={P(u0, z1)} b={P(u1, z1)} c={P(u0, z0)} fill="url(#iw-glass-lit)" opacity={Math.min(1, lit)} /> : null}
      <path d={seg(P(um, z0), P(um, z1)) + seg(P(u0, zm), P(u1, zm))} stroke={fc} strokeWidth={1.8} />
      {flowers ? (
        <>
          <Prism poly={ledge(0.012, 0.06)} z0={z0 - fr - 0.055} z1={z0 - fr} top={shade(C.wood, 1.12)} side={C.wood} rim={false} ao={false} soft={false} />
          {[0.12, 0.38, 0.62, 0.88].map((t, i) => {
            const c = onLedge(t, z0 - fr + 0.01);
            return <circle key={'l' + i} cx={c[0]} cy={c[1]} r={2.6} fill={i % 2 ? C.leaf : shade(C.leaf, 0.85)} />;
          })}
          {[0.24, 0.5, 0.76].map((t, i) => {
            const c = onLedge(t, z0 - fr + 0.03);
            return <circle key={'f' + i} cx={c[0]} cy={c[1]} r={2.2} fill={[C.coral, C.yellow, '#FFFFFF'][i]} />;
          })}
        </>
      ) : (
        <Prism poly={ledge(fr * 1.6, 0.045)} z0={z0 - fr - 0.028} z1={z0 - fr} top={shade(fc, 0.98)} side={fc} rim={false} ao={false} soft={false} />
      )}
    </g>
  );
};

/** A front door: frame, panel with a small glass light, a knob, a stone step and a little canopy (with its shadow). */
export const Door: React.FC<{face: 'y' | 'x'; plane: number; u: number; zg: number; z: number; h: number; color: string; canopy: string; dw?: number}> = ({face, plane, u, zg, z, h, color, canopy, dw = 0.1}) => {
  const at = plane + 0.004, fr = 0.03;
  const P = (uu: number, zz: number) => wallPt(face, at, uu, zz);
  const lf = face === 'y';
  const fc = lf ? FRAME : shade(FRAME, 0.8);
  const col = lf ? color : shade(color, 0.8);
  const pad = (e: number, dep: number) => (lf ? roundRect(u - e, plane, u + e, plane + dep) : roundRect(plane, u - e, plane + dep, u + e));
  const knob = P(u + dw * 0.62, z + h * 0.44);
  return (
    <g>
      <path d={q(wallQuad(face, at, u - dw - fr, u + dw + fr, z, z + h + fr))} fill={fc} />
      <path d={q(wallQuad(face, at, u - dw, u + dw, z, z + h))} fill={col} />
      <FaceFill a={P(u - dw, z + h)} b={P(u + dw, z + h)} c={P(u - dw, z)} fill="url(#iw-wall)" />
      <FaceFill a={P(u - dw * 0.55, z + h * 0.88)} b={P(u + dw * 0.55, z + h * 0.88)} c={P(u - dw * 0.55, z + h * 0.6)} fill="url(#iw-glass)" />
      <circle cx={knob[0]} cy={knob[1]} r={1.9} fill={FRAME} />
      <FaceFill a={P(u - dw - fr, z + h + fr)} b={P(u + dw + fr, z + h + fr)} c={P(u - dw - fr, z + h - 0.08)} fill="url(#iw-eave)" />
      {z - zg > 0.004 ? <Prism poly={pad(dw + 0.05, 0.1)} z0={zg} z1={z} top={shade(C.stone, 1.06)} side={C.stone} rim={false} ao={false} soft={false} /> : null}
      <Prism poly={pad(dw + 0.065, 0.12)} z0={z + h + fr + 0.005} z1={z + h + fr + 0.04} top={shade(canopy, 1.06)} side={canopy} rim={false} ao={false} soft={false} />
    </g>
  );
};

/** Round attic window on a gable (a disc standing in the wall plane). */
const GableWin: React.FC<{c: V3; ux: number; uy: number; r: number; lit: number; dark?: boolean}> = ({c, ux, uy, r, lit, dark}) => {
  const fc = dark ? shade(FRAME, 0.8) : FRAME;
  const g = mix(dark ? shade(C.glass, 0.78) : C.glass, C.window, lit);
  const P = (a: number, rr: number) => iso(c[0] + ux * Math.cos(a) * rr, c[1] + uy * Math.cos(a) * rr, c[2] + Math.sin(a) * rr);
  return (
    <g>
      <path d={q(discPts(c, ux, uy, r * 1.34, 20))} fill={fc} />
      <path d={q(discPts(c, ux, uy, r, 20))} fill={g} />
      <path d={seg(P(0, r), P(Math.PI, r)) + seg(P(Math.PI / 2, r), P(-Math.PI / 2, r))} stroke={fc} strokeWidth={1.6} />
    </g>
  );
};

// ---- roofs ---------------------------------------------------------------------------------------------------
/** Gable roof geometry: ridge height, ridge z, slope, eave z (the eaves continue the slope past the walls). */
export const roofGeom = (x0: number, y0: number, x1: number, y1: number, zh: number, ridge: 'x' | 'y', pitch = 0.42, o = 0.1) => {
  const span = ridge === 'x' ? y1 - y0 : x1 - x0;
  const rh = span * pitch, sl = rh / (span / 2);
  return {rh, zr: zh + rh, sl, ze: zh - o * sl};
};
const chimneyBox = (x0: number, y0: number, x1: number, y1: number, zh: number, pitch = 0.42) => {
  const {zr, sl} = roofGeom(x0, y0, x1, y1, zh, 'x', pitch);
  const ym = (y0 + y1) / 2, cx0 = x0 + (x1 - x0) * 0.2, cx1 = cx0 + 0.15, cy0 = ym - 0.27, cy1 = ym - 0.12;
  return {cx0, cx1, cy0, cy1, zb: zr - (ym - (cy0 + cy1) / 2) * sl, zc: zr + 0.15};
};
/** Where a house chimney's top is (for the smoke). Chimneys sit on the back slope of an 'x'-ridge roof. */
export const chimneyTop = (x0: number, y0: number, x1: number, y1: number, zh: number): V3 => {
  const b = chimneyBox(x0, y0, x1, y1, zh);
  return [(b.cx0 + b.cx1) / 2, (b.cy0 + b.cy1) / 2, b.zc + 0.05];
};

type RoofP = {x0: number; y0: number; x1: number; y1: number; zh: number; ridge: 'x' | 'y'; roof: string; wall: string; trim?: string; pitch?: number; lit?: number; chimney?: boolean; gableWin?: boolean; hayloft?: boolean};
/**
 * A gable roof with real thickness: overhanging eaves that continue the slope, white fascia and barge boards, tile
 * rows, a ridge cap, the gable wall under it (with a round attic window or a hayloft door) and an optional chimney.
 */
export const Roof: React.FC<RoofP> = ({x0, y0, x1, y1, zh, ridge, roof, wall, trim = FRAME, pitch = 0.42, lit = 0, chimney = false, gableWin = false, hayloft = false}) => {
  const o = 0.1, t = 0.065;
  const {rh, zr, ze} = roofGeom(x0, y0, x1, y1, zh, ridge, pitch, o);
  const X0 = x0 - o, X1 = x1 + o, Y0 = y0 - o, Y1 = y1 + o;
  const cap = (a: V2, b: V2) => (
    <>
      <path d={seg(a, b)} stroke={shade(roof, 0.72)} strokeWidth={3.4} strokeLinecap="round" />
      <path d={seg([a[0], a[1] - 1], [b[0], b[1] - 1])} stroke={shade(roof, 1.32)} strokeWidth={1.2} strokeLinecap="round" />
    </>
  );
  if (ridge === 'x') {
    const ym = (y0 + y1) / 2;
    const back = shade(roof, 0.86), front = shade(roof, 1.03);
    const rows = (fs: number[], yE: number) => fs.map((f) => seg(iso(X0, ym + f * (yE - ym), zr + f * (ze - zr)), iso(X1, ym + f * (yE - ym), zr + f * (ze - zr)))).join('');
    const frontQ: V2[] = [iso(X0, ym, zr), iso(X1, ym, zr), iso(X1, Y1, ze), iso(X0, Y1, ze)];
    const ch = chimney ? chimneyBox(x0, y0, x1, y1, zh, pitch) : null;
    return (
      <g>
        <path d={q([iso(x1, y0, zh), iso(x1, y1, zh), iso(x1, ym, zr)])} fill={mix(shade(wall, 0.72), '#FFFFFF', 0.12)} />
        {gableWin ? <GableWin c={[x1 + 0.004, ym, zh + rh * 0.4]} ux={0} uy={1} r={rh * 0.2} lit={lit} dark /> : null}
        <path d={q([iso(X0, Y0, ze), iso(X1, Y0, ze), iso(X1, ym, zr), iso(X0, ym, zr)])} fill={back} />
        <path d={rows([0.36, 0.7], Y0)} stroke={shade(back, 0.9)} strokeWidth={1.4} />
        {ch ? (
          <g>
            <Prism poly={roundRect(ch.cx0, ch.cy0, ch.cx1, ch.cy1)} z0={ch.zb} z1={ch.zc} top={C.navy} side="#D9785A" rim={false} ao={false} />
            <Prism poly={roundRect(ch.cx0 - 0.022, ch.cy0 - 0.022, ch.cx1 + 0.022, ch.cy1 + 0.022)} z0={ch.zc} z1={ch.zc + 0.035} top={shade(C.stone, 1.05)} side={C.stone} rim={false} ao={false} soft={false} />
            <path d={q(topFace(roundRect(ch.cx0 + 0.025, ch.cy0 + 0.025, ch.cx1 - 0.025, ch.cy1 - 0.025), ch.zc + 0.036))} fill="#3A3D80" />
          </g>
        ) : null}
        <path d={q(frontQ)} fill={front} />
        <FaceFill a={frontQ[0]} b={frontQ[1]} c={frontQ[3]} fill="url(#iw-wall)" />
        <path d={rows([0.2, 0.4, 0.6, 0.8], Y1)} stroke={shade(front, 0.86)} strokeWidth={1.6} />
        <path d={q([iso(X0, Y1, ze), iso(X1, Y1, ze), iso(X1, Y1, ze - t), iso(X0, Y1, ze - t)])} fill={trim} />
        <path d={q([iso(X1, Y0, ze), iso(X1, ym, zr), iso(X1, Y1, ze), iso(X1, Y1, ze - t), iso(X1, ym, zr - t), iso(X1, Y0, ze - t)])} fill={shade(trim, 0.8)} />
        {cap(iso(X0, ym, zr), iso(X1, ym, zr))}
      </g>
    );
  }
  const xm = (x0 + x1) / 2;
  const left = shade(roof, 1.07), right = shade(roof, 0.8);
  const rows = (fs: number[], xE: number) => fs.map((f) => seg(iso(xm + f * (xE - xm), Y0, zr + f * (ze - zr)), iso(xm + f * (xE - xm), Y1, zr + f * (ze - zr)))).join('');
  const hx0 = xm - 0.13, hx1 = xm + 0.13, hz0 = zh + 0.035, hz1 = zh + Math.min(0.25, rh * 0.58);
  const HP = (u: number, zz: number) => wallPt('y', y1 + 0.006, u, zz);
  return (
    <g>
      <path d={q([iso(x0, y1, zh), iso(x1, y1, zh), iso(xm, y1, zr)])} fill={mix(shade(wall, 0.93), '#FFFFFF', 0.12)} />
      {gableWin ? <GableWin c={[xm, y1 + 0.004, zh + rh * 0.4]} ux={1} uy={0} r={rh * 0.2} lit={lit} /> : null}
      {hayloft ? (
        <g>
          <path d={q(wallQuad('y', y1 + 0.005, hx0 - 0.03, hx1 + 0.03, hz0 - 0.03, hz1 + 0.03))} fill={FRAME} />
          <path d={q(wallQuad('y', y1 + 0.006, hx0, hx1, hz0, hz1))} fill={shade(wall, 0.6)} />
          <path d={seg(HP(hx0, hz0), HP(hx1, hz1)) + seg(HP(hx0, hz1), HP(hx1, hz0))} stroke={FRAME} strokeWidth={2.4} strokeLinecap="round" />
        </g>
      ) : null}
      <path d={q([iso(xm, Y0, zr), iso(xm, Y1, zr), iso(X0, Y1, ze), iso(X0, Y0, ze)])} fill={left} />
      <FaceFill a={iso(xm, Y0, zr)} b={iso(xm, Y1, zr)} c={iso(X0, Y0, ze)} fill="url(#iw-wall)" />
      <path d={rows([0.3, 0.6], X0)} stroke={shade(left, 0.9)} strokeWidth={1.4} />
      <path d={q([iso(xm, Y0, zr), iso(X1, Y0, ze), iso(X1, Y1, ze), iso(xm, Y1, zr)])} fill={right} />
      <FaceFill a={iso(xm, Y0, zr)} b={iso(xm, Y1, zr)} c={iso(X1, Y0, ze)} fill="url(#iw-wall)" />
      <path d={rows([0.2, 0.4, 0.6, 0.8], X1)} stroke={shade(right, 0.86)} strokeWidth={1.6} />
      <path d={q([iso(X1, Y0, ze), iso(X1, Y1, ze), iso(X1, Y1, ze - t), iso(X1, Y0, ze - t)])} fill={shade(trim, 0.8)} />
      <path d={q([iso(X0, Y1, ze), iso(xm, Y1, zr), iso(X1, Y1, ze), iso(X1, Y1, ze - t), iso(xm, Y1, zr - t), iso(X0, Y1, ze - t)])} fill={trim} />
      {cap(iso(xm, Y0, zr), iso(xm, Y1, zr))}
    </g>
  );
};

// ---- buildings -------------------------------------------------------------------------------------------------
export type HouseProps = {x: number; y: number; z: number; w: number; d: number; h: number; roof?: string; wall?: string; ridge?: 'x' | 'y'; lit?: number; door?: boolean; wins?: number; chimney?: boolean; doorColor?: string};
/**
 * A little house: stone plinth, walls (three tones + face gradient + occlusion), framed windows with flower boxes,
 * a door with a canopy and a step, the shadow of the eaves on the wall, and a gable roof. Footprint centred on (x, y).
 */
export const House: React.FC<HouseProps> = ({x, y, z, w, d, h, roof = C.roof, wall = C.wall, ridge = 'x', lit = 0, door = true, wins = 2, chimney = false, doorColor}) => {
  const x0 = x - w / 2, x1 = x + w / 2, y0 = y - d / 2, y1 = y + d / 2, zh = z + h, pz = z + 0.06;
  const eave =
    ridge === 'x' ? (
      <FaceFill a={iso(x0, y1 + 0.004, zh)} b={iso(x1, y1 + 0.004, zh)} c={iso(x0, y1 + 0.004, zh - 0.17)} fill="url(#iw-eave)" />
    ) : (
      <FaceFill a={iso(x1 + 0.004, y0, zh)} b={iso(x1 + 0.004, y1, zh)} c={iso(x1 + 0.004, y0, zh - 0.17)} fill="url(#iw-eave)" />
    );
  return (
    <g>
      <Prism poly={roundRect(x0 - 0.035, y0 - 0.035, x1 + 0.035, y1 + 0.035)} z0={z} z1={pz} top={shade(C.stone, 1.04)} side={C.stone} rim={false} soft={false} />
      <Prism poly={roundRect(x0, y0, x1, y1)} z0={pz} z1={zh} top={wall} rim={false} />
      {winSpecs({x, y, z, w, d, h, wins, door}).map((sp, i) => (
        <Win key={i} sp={sp} lit={lit} flowers={sp.face === 'y'} />
      ))}
      {door ? <Door face="y" plane={y1} u={x0 + w / (wins + 1)} zg={z} z={pz} h={Math.min(0.36, h * 0.58)} color={doorColor ?? mix(C.teal, C.navy, 0.3)} canopy={roof} /> : null}
      {eave}
      <Roof x0={x0} y0={y0} x1={x1} y1={y1} zh={zh} ridge={ridge} roof={roof} wall={wall} lit={lit} chimney={chimney && ridge === 'x'} gableWin />
    </g>
  );
};

const BARN_RED = '#E4553F';
const BARN_ROOF = '#5C6496';
/** The barn's two windows on its shaded side (shared with the dusk glow). */
export const barnWins = (x: number, y: number, z: number, w: number, d: number, h: number): WinSpec[] =>
  [1, 2].map((k) => {
    const u = y - d / 2 + (k / 3) * d;
    return {face: 'x' as const, plane: x + w / 2, u0: u - 0.09, u1: u + 0.09, z0: z + h * 0.46, z1: z + h * 0.46 + 0.2};
  });
/** A red barn: board siding, white corner trims, a big double door with X braces under the gable, a hayloft door. */
export const Barn: React.FC<{x: number; y: number; z: number; w: number; d: number; h: number; lit?: number}> = ({x, y, z, w, d, h, lit = 0}) => {
  const x0 = x - w / 2, x1 = x + w / 2, y0 = y - d / 2, y1 = y + d / 2, zh = z + h, pz = z + 0.06;
  const ny = (n: number, a: number, b: number) => Array.from({length: n}, (_, i) => a + ((i + 1) / (n + 1)) * (b - a));
  const boardsY = ny(Math.round(w / 0.09), x0, x1).map((u) => seg(iso(u, y1 + 0.003, pz), iso(u, y1 + 0.003, zh))).join('');
  const boardsX = ny(Math.round(d / 0.09), y0, y1).map((u) => seg(iso(x1 + 0.003, u, pz), iso(x1 + 0.003, u, zh))).join('');
  const dx0 = x - 0.25, dx1 = x + 0.25, dz1 = pz + Math.min(0.5, h * 0.62);
  const D = (u: number, zz: number) => wallPt('y', y1 + 0.007, u, zz);
  return (
    <g>
      <Prism poly={roundRect(x0 - 0.035, y0 - 0.035, x1 + 0.035, y1 + 0.035)} z0={z} z1={pz} top={shade(C.stone, 1.04)} side={C.stone} rim={false} soft={false} />
      <Prism poly={roundRect(x0, y0, x1, y1)} z0={pz} z1={zh} top={BARN_RED} rim={false} />
      <path d={boardsY} stroke={shade(BARN_RED, 0.84)} strokeWidth={1.2} />
      <path d={boardsX} stroke={shade(BARN_RED, 0.62)} strokeWidth={1.2} />
      {[wallQuad('y', y1 + 0.004, x0, x0 + 0.05, pz, zh), wallQuad('y', y1 + 0.004, x1 - 0.05, x1, pz, zh)].map((p, i) => <path key={'ty' + i} d={q(p)} fill={FRAME} />)}
      {[wallQuad('x', x1 + 0.004, y0, y0 + 0.05, pz, zh), wallQuad('x', x1 + 0.004, y1 - 0.05, y1, pz, zh)].map((p, i) => <path key={'tx' + i} d={q(p)} fill={shade(FRAME, 0.8)} />)}
      <path d={q(wallQuad('y', y1 + 0.005, dx0 - 0.035, dx1 + 0.035, pz, dz1 + 0.035))} fill={FRAME} />
      <path d={q(wallQuad('y', y1 + 0.006, dx0, dx1, pz, dz1))} fill={shade(BARN_RED, 0.8)} />
      <path
        d={seg(D(dx0, pz), D(x, dz1)) + seg(D(dx0, dz1), D(x, pz)) + seg(D(x, pz), D(dx1, dz1)) + seg(D(x, dz1), D(dx1, pz)) + seg(D(x, pz), D(x, dz1))}
        stroke={FRAME}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      {barnWins(x, y, z, w, d, h).map((sp, i) => <Win key={i} sp={sp} lit={lit} />)}
      <FaceFill a={iso(x1 + 0.004, y0, zh)} b={iso(x1 + 0.004, y1, zh)} c={iso(x1 + 0.004, y0, zh - 0.17)} fill="url(#iw-eave)" />
      <Roof x0={x0} y0={y0} x1={x1} y1={y1} zh={zh} ridge="y" roof={BARN_ROOF} wall={BARN_RED} lit={lit} hayloft />
    </g>
  );
};

/** Vertical cylinder (silo, tank). Side shading comes from a gradient overlay; a dome gets a soft highlight. */
export const Cylinder: React.FC<{x: number; y: number; z: number; r: number; h: number; color: string; dome?: string}> = ({x, y, z, r, h, color, dome}) => {
  const top = iso(x, y, z + h), bot = iso(x, y, z), rx = r * S * 1.2247, ry = r * S * 0.7071;
  const body = `M${bot[0] - rx} ${bot[1]}L${top[0] - rx} ${top[1]}L${top[0] + rx} ${top[1]}L${bot[0] + rx} ${bot[1]}A${rx} ${ry} 0 0 1 ${bot[0] - rx} ${bot[1]}Z`;
  const domeD = `M${top[0] - rx} ${top[1]}A${rx} ${rx * 0.9} 0 0 1 ${top[0] + rx} ${top[1]}A${rx} ${ry} 0 0 1 ${top[0] - rx} ${top[1]}Z`;
  return (
    <g>
      <path d={body} fill={color} />
      <path d={body} fill="url(#iw-cyl)" />
      {dome ? (
        <>
          <path d={domeD} fill={dome} />
          <path d={domeD} fill="url(#iw-cyl)" />
          <ellipse cx={top[0] - rx * 0.36} cy={top[1] - rx * 0.5} rx={rx * 0.26} ry={rx * 0.16} fill="#FFFFFF" opacity={0.38} />
        </>
      ) : (
        <ellipse cx={top[0]} cy={top[1]} rx={rx} ry={ry} fill={shade(color, 1.1)} />
      )}
    </g>
  );
};

/** A grain silo: banded cylinder, domed cap, a ladder up its lit side. */
export const Silo: React.FC<{x: number; y: number; z: number; r: number; h: number; color?: string; dome?: string}> = ({x, y, z, r, h, color = '#F2E6D6', dome = C.coral}) => {
  const rx = r * S * 1.2247, ry = r * S * 0.7071;
  const rings = [0.18, 0.36, 0.54, 0.72, 0.9]
    .map((t) => {
      const c = iso(x, y, z + h * t);
      return `M${f2(c[0] - rx)} ${f2(c[1])}A${f2(rx)} ${f2(ry)} 0 0 0 ${f2(c[0] + rx)} ${f2(c[1])}`;
    })
    .join('');
  const nx = -0.35, ny = 0.937, tx = 0.937, ty = 0.35;
  const L = (off: number, zz: number) => iso(x + (r + 0.01) * nx + tx * off, y + (r + 0.01) * ny + ty * off, zz);
  let ladder = seg(L(-0.045, z + 0.08), L(-0.045, z + h)) + seg(L(0.045, z + 0.08), L(0.045, z + h));
  for (let zz = z + 0.14; zz < z + h - 0.02; zz += 0.085) ladder += seg(L(-0.045, zz), L(0.045, zz));
  return (
    <g>
      <Cylinder x={x} y={y} z={z} r={r} h={h} color={color} dome={dome} />
      <path d={rings} stroke={shade(color, 0.8)} strokeWidth={1.7} fill="none" />
      <path d={ladder} stroke={shade(color, 0.5)} strokeWidth={1.7} strokeLinecap="round" />
    </g>
  );
};

// ---- plants ----------------------------------------------------------------------------------------------------
/** Canopy palettes: shade, body, light. */
export const TREE_COL = {
  leaf: ['#2A8A5C', '#3DB077', '#7AD69A'],
  green: ['#38894F', '#4DAE62', '#8BD27A'],
  teal: ['#1C978E', '#2CC0B2', '#7EE0D4'],
  yellow: ['#DE942A', '#FDBE3B', '#FFE28A'],
};
export type TreeColor = keyof typeof TREE_COL;
/**
 * A round tree with a layered canopy: a shaded silhouette, a body offset towards the light (so a dark rim stays on the
 * bottom right) and highlight clusters on the top left. Trunk is a little prism; a tight contact shadow at the foot.
 */
export const Tree: React.FC<{x: number; y: number; z: number; s?: number; color?: TreeColor; grow?: number; sway?: number}> = ({x, y, z, s = 1, color = 'leaf', grow = 1, sway = 0}) => {
  if (grow <= 0.001) return null;
  const [dk, md, lt] = TREE_COL[color];
  const foot = iso(x, y, z), th = 0.3 * s, R = 0.34 * s * S;
  const c = iso(x, y, z + th + 0.34 * s * 0.85);
  const tt = iso(x, y, z + th);
  const lobes: [number, number, number][] = [[0, 0, 1], [-0.52, 0.22, 0.66], [0.52, 0.18, 0.64], [0.02, -0.46, 0.72]];
  return (
    <g transform={about(foot, grow)}>
      <ellipse cx={foot[0] + R * 0.1} cy={foot[1] + 0.5} rx={R * 0.5} ry={R * 0.2} fill={C.navy} opacity={0.24} />
      <Prism poly={roundRect(x - 0.045 * s, y - 0.045 * s, x + 0.045 * s, y + 0.045 * s)} z0={z} z1={z + th + 0.12} top={C.wood} rim={false} ao={false} soft={false} />
      <g transform={`rotate(${sway.toFixed(2)} ${tt[0].toFixed(2)} ${tt[1].toFixed(2)})`}>
        {lobes.map(([dx, dy, rr], i) => <circle key={'d' + i} cx={c[0] + dx * R} cy={c[1] + dy * R} r={rr * R} fill={dk} />)}
        {lobes.map(([dx, dy, rr], i) => <circle key={'m' + i} cx={c[0] + dx * R * 0.92 - R * 0.11} cy={c[1] + dy * R * 0.92 - R * 0.13} r={rr * R * 0.84} fill={md} />)}
        <circle cx={c[0] - R * 0.3} cy={c[1] - R * 0.56} r={R * 0.4} fill={lt} />
        <circle cx={c[0] - R * 0.66} cy={c[1] - R * 0.02} r={R * 0.27} fill={lt} />
        <circle cx={c[0] - R * 0.42} cy={c[1] - R * 0.7} r={R * 0.13} fill="#FFFFFF" opacity={0.35} />
      </g>
    </g>
  );
};

/** Pine: three stacked cones with rounded skirts, each split into a lit and a shaded half. */
export const Pine: React.FC<{x: number; y: number; z: number; s?: number; grow?: number}> = ({x, y, z, s = 1, grow = 1}) => {
  if (grow <= 0.001) return null;
  const foot = iso(x, y, z), W = 0.3 * s * S, H = 0.46 * s * S, cx = foot[0];
  const lit = '#4FAE63', dark = '#2E7C4B';
  const tier = (by: number, w: number, h: number, k: number) => (
    <g key={k}>
      <path d={`M${f2(cx - w)} ${f2(by)}Q${f2(cx - w * 0.45)} ${f2(by + w * 0.34)} ${f2(cx)} ${f2(by + w * 0.36)}L${f2(cx)} ${f2(by - h)}Z`} fill={lit} />
      <path d={`M${f2(cx + w)} ${f2(by)}Q${f2(cx + w * 0.45)} ${f2(by + w * 0.34)} ${f2(cx)} ${f2(by + w * 0.36)}L${f2(cx)} ${f2(by - h)}Z`} fill={dark} />
      <path d={`M${f2(cx - w * 0.62)} ${f2(by - h * 0.28)}L${f2(cx - w * 0.12)} ${f2(by - h * 0.8)}`} stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={2} strokeLinecap="round" />
    </g>
  );
  const b0 = foot[1] - 0.13 * S * s;
  return (
    <g transform={about(foot, grow)}>
      <ellipse cx={foot[0] + W * 0.12} cy={foot[1] + 0.5} rx={W * 0.55} ry={W * 0.22} fill={C.navy} opacity={0.24} />
      <rect x={cx - 2.6 * s} y={foot[1] - 0.16 * S * s} width={5.2 * s} height={0.16 * S * s} fill={shade(C.wood, 0.9)} />
      {tier(b0, W, H, 0)}
      {tier(b0 - H * 0.42, W * 0.78, H * 0.88, 1)}
      {tier(b0 - H * 0.8, W * 0.56, H * 0.78, 2)}
    </g>
  );
};

/** A small round bush (three lobes, lit from the top left). */
export const Bush: React.FC<{x: number; y: number; z: number; s?: number; color?: TreeColor; grow?: number}> = ({x, y, z, s = 1, color = 'leaf', grow = 1}) => {
  if (grow <= 0.001) return null;
  const [dk, md, lt] = TREE_COL[color];
  const foot = iso(x, y, z), R = 0.13 * s * S, c: V2 = [foot[0], foot[1] - R * 0.7];
  return (
    <g transform={about(foot, grow)}>
      <ellipse cx={foot[0] + R * 0.15} cy={foot[1] + 0.5} rx={R * 1.2} ry={R * 0.45} fill={C.navy} opacity={0.2} />
      <circle cx={c[0] - R * 0.55} cy={c[1] + R * 0.12} r={R * 0.72} fill={dk} />
      <circle cx={c[0] + R * 0.55} cy={c[1] + R * 0.12} r={R * 0.72} fill={dk} />
      <circle cx={c[0]} cy={c[1] - R * 0.2} r={R * 0.9} fill={dk} />
      <circle cx={c[0] - R * 0.62} cy={c[1] - R * 0.02} r={R * 0.58} fill={md} />
      <circle cx={c[0] - R * 0.1} cy={c[1] - R * 0.34} r={R * 0.72} fill={md} />
      <circle cx={c[0] - R * 0.36} cy={c[1] - R * 0.62} r={R * 0.32} fill={lt} />
    </g>
  );
};

// ---- street furniture --------------------------------------------------------------------------------------------
/** Where a street lamp's bulb hangs: its arm reaches over the road, towards -y ('y') or towards +x ('x'). */
export const lampHead = (x: number, y: number, z: number, g = 1, dir: 'x' | 'y' = 'y'): V3 => (dir === 'y' ? [x, y - 0.15 * g, z + 0.66 * g] : [x + 0.15 * g, y, z + 0.66 * g]);
/** Street lamp: base, pole, curved arm, hood and bulb (the bulb warms up as lit -> 1). */
export const Lamp: React.FC<{x: number; y: number; z: number; g?: number; lit?: number; dir?: 'x' | 'y'}> = ({x, y, z, g = 1, lit = 0, dir = 'y'}) => {
  const b = iso(x, y, z), top = iso(x, y, z + 0.7 * g), H = iso(...lampHead(x, y, z, g, dir)), pole = '#464A84';
  const mid = dir === 'y' ? iso(x, y - 0.06 * g, z + 0.74 * g) : iso(x + 0.06 * g, y, z + 0.74 * g);
  return (
    <g>
      <ellipse cx={b[0] + 1.5} cy={b[1] + 0.5} rx={5} ry={2.2} fill={C.navy} opacity={0.26} />
      <path d={seg(b, iso(x, y, z + 0.06 * g))} stroke={pole} strokeWidth={5} strokeLinecap="round" />
      <path d={seg(b, top)} stroke={pole} strokeWidth={2.8} strokeLinecap="round" />
      <path d={`M${f2(top[0])} ${f2(top[1])}Q${f2(mid[0])} ${f2(mid[1])} ${f2(H[0])} ${f2(H[1] - 2.5 * g)}`} stroke={pole} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d={`M${f2(H[0] - 5.5 * g)} ${f2(H[1])}Q${f2(H[0])} ${f2(H[1] - 7 * g)} ${f2(H[0] + 5.5 * g)} ${f2(H[1])}Z`} fill={pole} />
      <ellipse cx={H[0]} cy={H[1] + 0.6 * g} rx={3.6 * g} ry={1.9 * g} fill={mix('#FFF3DA', '#FFE7A0', lit)} />
    </g>
  );
};

/** A picket or rail fence from a to b (same z): posts every `step`, two rails. Strokes scale with the world. */
export const Fence: React.FC<{a: V3; b: V3; h?: number; color?: string; step?: number}> = ({a, b, h = 0.17, color = FRAME, step = 0.1}) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.round(len / step));
  const z = a[2];
  const posts = Array.from({length: n + 1}, (_, i) => {
    const px = a[0] + ((b[0] - a[0]) * i) / n, py = a[1] + ((b[1] - a[1]) * i) / n;
    return seg(iso(px, py, z), iso(px, py, z + h));
  }).join('');
  const rail = (zz: number) => seg(iso(a[0], a[1], z + zz), iso(b[0], b[1], z + zz));
  return (
    <g>
      <path d={rail(h * 0.38) + rail(h * 0.8)} stroke={shade(color, 0.76)} strokeWidth={1.9} strokeLinecap="round" />
      <path d={posts} stroke={color} strokeWidth={2.7} strokeLinecap="round" />
    </g>
  );
};

/** A wooden crate: planked box with a framed face and a diagonal brace on every visible side. */
export const Crate: React.FC<{x: number; y: number; z: number; s?: number; a?: number; color?: string}> = ({x, y, z, s = 0.22, a = 0, color = C.crate}) => {
  const poly = turnedRect(x, y, s, s, a);
  const ink = shade(color, 0.66);
  const inset = (p: V2[], k: number) => {
    const cx = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4, cy = (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4;
    return p.map((pt) => lerp2(pt, [cx, cy], k));
  };
  const lines = sideFaces(poly, z, z + s)
    .map((fc) => {
      const r = inset(fc.p, 0.17);
      return q(r) + seg(r[0], r[2]);
    })
    .join('');
  return (
    <g>
      <Prism poly={poly} z0={z} z1={z + s} top={shade(color, 1.1)} side={color} ao={false} soft={false} />
      <path d={lines} stroke={ink} strokeWidth={1.3} strokeLinejoin="round" fill="none" />
      <path d={q(inset(topFace(poly, z + s), 0.17))} stroke={ink} strokeWidth={1.2} fill="none" opacity={0.7} />
    </g>
  );
};

// ---- vehicles ----------------------------------------------------------------------------------------------------
/** Where a truck's exhaust pipe is (behind it, on its left side), for the puffs. */
export const exhaustAt = (x: number, y: number, a: number): V2 => [x + Math.cos(a) * -0.5 - Math.sin(a) * -0.12, y + Math.sin(a) * -0.5 + Math.cos(a) * -0.12];
/**
 * A little truck along heading `a` (radians, 0 = +x): chassis, a cab with windscreen, side window, grille and
 * headlights, and either a wooden flatbed with crates ('flat') or a box body with a stripe ('box'). Wheels are discs
 * standing in the truck's plane with a bolt that turns as it rolls (roll = distance / radius).
 */
export const Truck: React.FC<{x: number; y: number; z: number; a: number; cab?: string; kind?: 'flat' | 'box'; crates?: number; roll?: number; box?: string; stripe?: string}> = ({
  x, y, z, a, cab = C.yellow, kind = 'flat', crates = 2, roll = 0, box = '#FFF8F0', stripe = C.coral,
}) => {
  const ux = Math.cos(a), uy = Math.sin(a);
  const W = (u: number, v: number): V2 => [x + ux * u - uy * v, y + uy * u + ux * v];
  const P = (u: number, v: number, zz: number) => iso(...W(u, v), z + zz);
  const rect = (u0: number, u1: number, v0: number, v1: number): V2[] => [W(u1, v1), W(u0, v1), W(u0, v0), W(u1, v0)];
  const frontVis = ux + uy > 0;
  const near = ux - uy > 0 ? 1 : -1;
  const fFront = (uy - ux + 1) / 2, fSide = near > 0 ? (ux + uy + 1) / 2 : (-ux - uy + 1) / 2;
  const R = 0.085;
  const wheel = (u: number, side: number, k: string) => {
    const vo = side * 0.215, vi = side * 0.155;
    const hc: V3 = [...W(u, vo + side * 0.004), z + R];
    const th = Math.PI / 2 - roll;
    const bolt = iso(hc[0] + ux * Math.cos(th) * R * 0.3, hc[1] + uy * Math.cos(th) * R * 0.3, hc[2] + Math.sin(th) * R * 0.3);
    return (
      <g key={k}>
        <path d={q(discPts([...W(u, vi), z + R], ux, uy, R, 16))} fill="#25275A" />
        <path d={q(discPts([...W(u, vo), z + R], ux, uy, R, 16))} fill="#33366E" />
        <path d={q(discPts(hc, ux, uy, R * 0.52, 12))} fill="#DCE4EE" />
        <circle cx={bolt[0]} cy={bolt[1]} r={1.9} fill="#33366E" />
      </g>
    );
  };
  const glass = (pts: V2[], f: number, k: string) => (
    <g key={k}>
      <FaceFill a={pts[3]} b={pts[2]} c={pts[0]} fill="url(#iw-glass)" />
      {f < 0.98 ? <path d={q(pts)} fill={C.navy} opacity={(1 - f) * 0.24} /> : null}
    </g>
  );
  const uF = 0.47, uB = -0.47;
  // cab + its face details
  const cabEl = (
    <g key="cab">
      <Prism poly={rect(0.13, uF, -0.21, 0.21)} z0={z + 0.135} z1={z + 0.42} top={shade(cab, 1.08)} side={cab} />
      {frontVis ? (
        <>
          {glass([P(uF + 0.004, -0.16, 0.27), P(uF + 0.004, 0.16, 0.27), P(uF + 0.004, 0.16, 0.385), P(uF + 0.004, -0.16, 0.385)], fFront, 'ws')}
          <path d={q([P(uF + 0.005, -0.08, 0.16), P(uF + 0.005, 0.08, 0.16), P(uF + 0.005, 0.08, 0.235), P(uF + 0.005, -0.08, 0.235)])} fill={shade(cab, 0.62)} />
          {[-1, 1].map((sd) => (
            <path key={sd} d={q([P(uF + 0.005, sd * 0.125, 0.175), P(uF + 0.005, sd * 0.185, 0.175), P(uF + 0.005, sd * 0.185, 0.225), P(uF + 0.005, sd * 0.125, 0.225)])} fill="#FFF6D2" />
          ))}
          <path d={q([P(uF + 0.006, -0.21, 0.135), P(uF + 0.006, 0.21, 0.135), P(uF + 0.006, 0.21, 0.165), P(uF + 0.006, -0.21, 0.165)])} fill="#3A3D80" />
        </>
      ) : null}
      {glass([P(0.2, near * 0.214, 0.27), P(0.4, near * 0.214, 0.27), P(0.4, near * 0.214, 0.385), P(0.2, near * 0.214, 0.385)], fSide, 'sw')}
      <path d={seg(P(0.165, near * 0.214, 0.16), P(0.165, near * 0.214, 0.39))} stroke={shade(cab, 0.7)} strokeWidth={1.2} />
    </g>
  );
  const cargo: React.ReactNode[] = [];
  if (kind === 'box') {
    cargo.push(<Prism key="box" poly={rect(uB, 0.1, -0.22, 0.22)} z0={z + 0.135} z1={z + 0.5} top={shade(box, 1.02)} side={box} />);
    cargo.push(<path key="st" d={q([P(uB + 0.02, near * 0.224, 0.29), P(0.08, near * 0.224, 0.29), P(0.08, near * 0.224, 0.35), P(uB + 0.02, near * 0.224, 0.35)])} fill={near > 0 ? stripe : shade(stripe, 0.8)} />);
    if (!frontVis) {
      cargo.push(<path key="rd" d={seg(P(uB - 0.004, 0, 0.16), P(uB - 0.004, 0, 0.48))} stroke={shade(box, 0.7)} strokeWidth={1.4} />);
    }
  } else {
    const railV = (side: number): [number, number] => (side > 0 ? [0.185, 0.215] : [-0.215, -0.185]);
    const rail = (side: number, k: string) => {
      const [v0, v1] = railV(side);
      return <Prism key={k} poly={rect(uB, 0.12, v0, v1)} z0={z + 0.19} z1={z + 0.27} top={shade(C.wood, 1.12)} side={C.wood} rim={false} ao={false} soft={false} />;
    };
    cargo.push(<Prism key="bed" poly={rect(uB, 0.12, -0.215, 0.215)} z0={z + 0.135} z1={z + 0.19} top={shade(C.wood, 1.16)} side={shade(C.wood, 0.92)} rim={false} ao={false} />);
    cargo.push(rail(-near, 'rf'));
    const cr = Array.from({length: crates}, (_, i) => {
      const [cx, cy] = W(-0.3 + i * 0.24, 0);
      return {d: cx + cy, el: <Crate key={'c' + i} x={cx} y={cy} z={z + 0.19} s={0.2} a={a} />};
    }).sort((p1, p2) => p1.d - p2.d);
    cr.forEach((c) => cargo.push(c.el));
    cargo.push(rail(near, 'rn'));
    cargo.push(<Prism key="rb" poly={rect(uB, uB + 0.03, -0.215, 0.215)} z0={z + 0.19} z1={z + 0.27} top={shade(C.wood, 1.12)} side={C.wood} rim={false} ao={false} soft={false} />);
  }
  const cargoEl = <g key="cargo">{cargo}</g>;
  return (
    <g>
      {wheel(-0.27, -near, 'w0')}
      {wheel(0.3, -near, 'w1')}
      <Prism poly={rect(-0.47, 0.47, -0.19, 0.19)} z0={z + 0.075} z1={z + 0.14} top="#4A4E86" side="#3A3D80" rim={false} ao={false} soft={false} />
      {wheel(-0.27, near, 'w2')}
      {wheel(0.3, near, 'w3')}
      {frontVis ? [cargoEl, cabEl] : [cabEl, cargoEl]}
    </g>
  );
};

/** Dust puff when something lands: soft cream puffs roll outward and fade. p 0..1. */
export const Dust: React.FC<{x: number; y: number; z: number; w: number; d: number; p: number}> = ({x, y, z, w, d, p}) => {
  if (p <= 0 || p >= 1) return null;
  const n = 8;
  return (
    <g opacity={(1 - p) * 0.95}>
      {Array.from({length: n}, (_, i) => {
        const ang = (i / n) * Math.PI * 2 + 0.4;
        const rx = (w / 2 + 0.1 + p * 0.45) * Math.cos(ang), ry = (d / 2 + 0.1 + p * 0.45) * Math.sin(ang);
        const c = iso(x + rx, y + ry, z + p * 0.12);
        const r = (0.09 + p * 0.1) * S * (0.8 + (i % 3) * 0.15);
        return (
          <g key={i}>
            <circle cx={c[0]} cy={c[1]} r={r} fill="#FFF8EF" />
            <circle cx={c[0] + r * 0.2} cy={c[1] + r * 0.25} r={r * 0.75} fill="#F2E2CD" opacity={0.6} />
          </g>
        );
      })}
    </g>
  );
};

// ---- life --------------------------------------------------------------------------------------------------------
/**
 * Smoke / steam puffs rising from `at`: n puffs on a loop of `period` seconds (pick a period that divides the video
 * length so the loop stays exact). Each puff fades in fast, grows, drifts with the wind and fades out slowly.
 */
export const Smoke: React.FC<{at: V3; sec: number; n?: number; period?: number; rise?: number; size?: number; a?: number; phase?: number}> = ({at, sec, n = 4, period = 2.5, rise = 0.62, size = 1, a = 1, phase = 0}) => {
  if (a <= 0.01) return null;
  return (
    <g opacity={Math.min(1, a)}>
      {Array.from({length: n}, (_, k) => {
        const u = (((sec / period + k / n + phase) % 1) + 1) % 1;
        const p = iso(at[0] + 0.24 * u, at[1] - 0.12 * u, at[2] + rise * u);
        const r = (0.04 + 0.085 * u) * S * size;
        const al = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.12)), 1.3) * 0.88;
        return (
          <g key={k} opacity={al}>
            <circle cx={p[0]} cy={p[1]} r={r} fill="#FFFFFF" />
            <circle cx={p[0] + r * 0.28} cy={p[1] + r * 0.32} r={r * 0.68} fill="#E6E2F0" opacity={0.75} />
          </g>
        );
      })}
    </g>
  );
};

/** A gull seen from below-side: two arched wings; flap -1..1 lifts / drops the wing tips. p = iso point. */
export const Bird: React.FC<{p: V2; s?: number; flap: number; color?: string}> = ({p, s = 1, flap, color = C.navy}) => {
  const w = 11 * s, tip = flap * 5.5 * s, arch = (5.5 - flap * 1.5) * s;
  return (
    <path
      d={`M${f2(p[0] - w)} ${f2(p[1] - tip)}Q${f2(p[0] - w * 0.45)} ${f2(p[1] - arch - tip * 0.4)} ${f2(p[0])} ${f2(p[1])}Q${f2(p[0] + w * 0.45)} ${f2(p[1] - arch - tip * 0.4)} ${f2(p[0] + w)} ${f2(p[1] - tip)}`}
      stroke={color}
      strokeWidth={2.6 * s}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
};

/** Wind turbine: tapered white tower, nacelle, three blades turning in a plane that faces the camera, a red light. */
export const Turbine: React.FC<{x: number; y: number; z: number; h?: number; R?: number; ang: number; light: number; g?: number}> = ({x, y, z, h = 1.9, R = 0.62, ang, light, g = 1}) => {
  if (g <= 0.001) return null;
  const foot = iso(x, y, z), topZ = z + h;
  const t = iso(x, y, topZ);
  const bw = 4.2, tw = 2.2;
  const hub: V3 = [x + 0.075, y + 0.075, topZ + 0.015];
  const e: V3 = [0.7071, -0.7071, 0];
  const blade = (k: number) => {
    const th = ang + (k * Math.PI * 2) / 3;
    const dx = Math.cos(th), dz = Math.sin(th);
    const W = (tt: number, ww: number): V2 => {
      const px = -dz, pz = dx; // perpendicular inside the rotor plane
      return iso(hub[0] + e[0] * (dx * tt * R + px * ww), hub[1] + e[1] * (dx * tt * R + px * ww), hub[2] + dz * tt * R + pz * ww);
    };
    const ts = [0.08, 0.3, 0.55, 0.8, 1];
    const lead = ts.map((tt) => W(tt, 0.055 * Math.pow(1 - tt, 0.7) + 0.008));
    const trail = ts.map((tt) => W(tt, -(0.02 * (1 - tt) + 0.006))).reverse();
    return <path key={k} d={q([...lead, ...trail])} fill="#FFFFFF" stroke="#C5CFDF" strokeWidth={1} strokeLinejoin="round" />;
  };
  const lp = iso(x - 0.02, y - 0.02, topZ + 0.075);
  return (
    <g transform={about(foot, g)}>
      <ellipse cx={foot[0] + 2} cy={foot[1] + 0.5} rx={9} ry={3.6} fill={C.navy} opacity={0.22} />
      <Prism poly={roundRect(x - 0.11, y - 0.11, x + 0.11, y + 0.11)} z0={z} z1={z + 0.05} top={shade(C.stone, 1.05)} side={C.stone} rim={false} soft={false} />
      <path d={`M${f2(foot[0] - bw)} ${f2(foot[1] - 2.8)}L${f2(t[0] - tw)} ${f2(t[1])}L${f2(t[0])} ${f2(t[1])}L${f2(foot[0])} ${f2(foot[1] - 2.8)}Z`} fill="#FFFFFF" />
      <path d={`M${f2(foot[0])} ${f2(foot[1] - 2.8)}L${f2(t[0])} ${f2(t[1])}L${f2(t[0] + tw)} ${f2(t[1])}L${f2(foot[0] + bw)} ${f2(foot[1] - 2.8)}Z`} fill="#D3DBE8" />
      <Prism poly={turnedRect(x, y, 0.22, 0.1, Math.PI / 4)} z0={topZ - 0.045} z1={topZ + 0.06} top="#FFFFFF" side="#EEF2F8" rim={false} ao={false} soft={false} />
      {light > 0.01 ? <circle cx={lp[0]} cy={lp[1]} r={7} fill="#FF6B5E" opacity={0.3 * light} /> : null}
      <circle cx={lp[0]} cy={lp[1]} r={2.4} fill={mix('#B84B44', '#FF5A4D', light)} />
      {[0, 1, 2].map(blade)}
      {(() => {
        const c = iso(...hub);
        return (
          <>
            <circle cx={c[0]} cy={c[1]} r={4.2} fill="#FFFFFF" stroke="#C5CFDF" strokeWidth={1} />
            <circle cx={c[0] - 0.8} cy={c[1] - 0.8} r={1.6} fill="#E3E9F2" />
          </>
        );
      })()}
    </g>
  );
};

/** A little motor boat: two-tone hull with a pointed bow, a deck, a cabin with windows, a foam line at the water. */
export const Boat: React.FC<{x: number; y: number; z: number; a?: number; hull?: string; g?: number; tilt?: number}> = ({x, y, z, a = 0, hull = C.coral, g = 1, tilt = 0}) => {
  if (g <= 0.001) return null;
  const ux = Math.cos(a), uy = Math.sin(a);
  const W = (u: number, v: number): V2 => [x + ux * u - uy * v, y + uy * u + ux * v];
  const poly = (k: number): V2[] => [W(0.46 * k, 0), W(0.22 * k, 0.17 * k), W(-0.42 * k, 0.17 * k), W(-0.42 * k, -0.17 * k), W(0.22 * k, -0.17 * k)];
  const cab: V2[] = [W(0.02, 0.105), W(-0.3, 0.105), W(-0.3, -0.105), W(0.02, -0.105)];
  const foot = iso(x, y, 0);
  const near = ux - uy > 0 ? 1 : -1;
  const sw = [iso(...W(-0.26, near * 0.107), z + 0.16), iso(...W(-0.04, near * 0.107), z + 0.16), iso(...W(-0.04, near * 0.107), z + 0.225), iso(...W(-0.26, near * 0.107), z + 0.225)];
  return (
    <g transform={`${about(foot, g)} rotate(${tilt.toFixed(3)} ${foot[0].toFixed(2)} ${foot[1].toFixed(2)})`}>
      <path d={q(poly(1.12).map(([px, py]) => iso(px, py, 0.003)))} fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeOpacity={0.8} strokeLinejoin="round" />
      <Prism poly={poly(1)} z0={z - 0.02} z1={z + 0.06} top={FRAME} side="#FFF6EC" rim={false} ao={false} soft={false} />
      <Prism poly={poly(1)} z0={z + 0.06} z1={z + 0.11} top={shade('#E8C9A0', 1.06)} side={hull} rim={false} ao={false} />
      <Prism poly={cab} z0={z + 0.11} z1={z + 0.25} top={shade(FRAME, 0.98)} side="#FFF6EC" rim={false} />
      <FaceFill a={sw[3]} b={sw[2]} c={sw[0]} fill="url(#iw-glass)" />
    </g>
  );
};

/** A wooden jetty: posts standing in the water, a planked deck. Deck top at z. */
export const Dock: React.FC<{x0: number; y0: number; x1: number; y1: number; z: number; g?: number}> = ({x0, y0, x1, y1, z, g = 1}) => {
  if (g <= 0.001) return null;
  const xs = [x0 + 0.1, x0 + 0.5, x0 + 0.9, x1 - 0.07].filter((v) => v < x1);
  const post = (px: number, py: number, k: string) => <Prism key={k} poly={roundRect(px - 0.032, py - 0.032, px + 0.032, py + 0.032)} z0={0} z1={z + 0.07} top={shade(C.wood, 1.08)} side={shade(C.wood, 0.86)} rim={false} ao={false} soft={false} />;
  const planks = Array.from({length: Math.floor((x1 - x0) / 0.09)}, (_, i) => {
    const px = x0 + (i + 1) * 0.09;
    return seg(iso(px, y0, z + 0.001), iso(px, y1, z + 0.001));
  }).join('');
  const foot = iso((x0 + x1) / 2, (y0 + y1) / 2, 0);
  return (
    <g transform={about(foot, g)}>
      {xs.map((px, i) => post(px, y0 + 0.035, 'b' + i))}
      {xs.map((px, i) => post(px, y1 - 0.035, 'f' + i))}
      {xs.map((px, i) => {
        const c = iso(px, y1 - 0.035, 0.002);
        return <ellipse key={'r' + i} cx={c[0]} cy={c[1]} rx={5} ry={2.2} fill="none" stroke="#FFFFFF" strokeWidth={1.6} strokeOpacity={0.7} />;
      })}
      <Prism poly={roundRect(x0, y0, x1, y1)} z0={z - 0.045} z1={z} top="#DDAE7E" side={C.wood} rim={false} ao={false} />
      <path d={planks} stroke={shade(C.wood, 0.92)} strokeWidth={1.3} />
    </g>
  );
};

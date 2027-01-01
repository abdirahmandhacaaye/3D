// Writing tools drawn in code: fountain pen, highlighter, graphite pencil, red pencil.
// Each is drawn lying along +x with its tip at (0, 0). Needs <KitDefs/> mounted once.
import React from 'react';
import {track, type Key} from './motion';

export type ToolKind = 'pen' | 'highlighter' | 'pencil' | 'redpencil';
/** x, y = tip position; rot = direction from tip to back (deg); lift 0 = touching, 1 = carried; tilt 0 = lying flat, 1 = held to write */
export type ToolPose = {x: number; y: number; rot: number; lift: number; tilt: number};
/** Keyframed tool motion: every field eases between keys (add e: E.out etc. to a key for its segment). */
export const pose = (t: number, keys: Key<ToolPose>[]) => track<ToolPose>(t, keys);

const hl = (x: number, y: number, w: number, h: number, o: number) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="#fff" opacity={o} />;

const PEN = (
  <g>
    <path d="M30,-8.5 L72,-14 L72,14 L30,8.5 Z" fill="#141416" />
    <path d="M0,0 C10,-2.6 30,-10 66,-13.5 L66,13.5 C30,10 10,2.6 0,0 Z" fill="url(#pd-gold)" />
    <path d="M2.5,0 L38,0" stroke="#4A3210" strokeWidth={1.3} />
    <circle cx={40} cy={0} r={2.7} fill="#3A270C" />
    <path d="M49,-9 Q57,0 49,9" fill="none" stroke="rgba(90,60,20,0.55)" strokeWidth={1.1} />
    <path d="M64,-15 L142,-18.5 L142,18.5 L64,15 Z" fill="url(#pd-black)" />
    <rect x={140} y={-20} width={8} height={40} rx={1.5} fill="url(#pd-gold)" />
    <path d="M147,-20.5 L392,-21.5 L392,21.5 L147,20.5 Z" fill="url(#pd-navy)" />
    <path d="M384,-24 L556,-24 Q580,-24 580,0 Q580,24 556,24 L384,24 Z" fill="url(#pd-navy)" />
    <rect x={384} y={-24.5} width={10} height={49} rx={2} fill="url(#pd-gold)" />
    <path d="M424,-5.5 L558,-5.5 Q567,-5.5 567,0 Q567,5.5 558,5.5 L424,5.5 Q417,5.5 417,0 Q417,-5.5 424,-5.5 Z" fill="url(#pd-gold)" />
    <circle cx={424} cy={0} r={6.5} fill="url(#pd-gold)" />
    {hl(152, -14.5, 230, 5, 0.3)}
    {hl(398, -17, 152, 5, 0.26)}
    {hl(70, -10.5, 66, 3, 0.35)}
    {hl(160, 10.5, 220, 2, 0.08)}
  </g>
);
// Chisel tip: its contact edge runs through (0,0) at 45 deg, so held at rot 45 the edge stands vertical (a 62 px band).
const HIGHLIGHTER = (
  <g>
    <path d="M-22,-22 L40,-30 L40,30 L22,22 Z" fill="#EDC50E" />
    <path d="M-22,-22 L40,-30 L40,-4 L2,2 Z" fill="#FBE35A" />
    <path d="M-22,-22 L22,22" stroke="rgba(176,136,0,0.7)" strokeWidth={2.2} strokeLinecap="round" />
    <path d="M38,-31 L66,-34 L66,34 L38,31 Z" fill="url(#pd-collar)" />
    <path d="M64,-36 Q64,-38 68,-38 L340,-38 L340,38 L68,38 Q64,38 64,36 Z" fill="url(#pd-yellow)" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={92 + i * 13} y={-37} width={4.5} height={74} fill="rgba(160,120,0,0.15)" />)}
    <path d="M300,-41 L414,-41 Q432,-41 432,-20 L432,20 Q432,41 414,41 L300,41 Z" fill="url(#pd-yellowcap)" />
    <path d="M318,-10 L424,-10 Q431,-10 431,-2 L431,2 Q431,10 424,10 L318,10 Z" fill="url(#pd-yellowcap)" stroke="rgba(140,100,0,0.35)" strokeWidth={1} />
    {hl(72, -27, 222, 8, 0.4)}
    {hl(306, -29, 110, 6, 0.32)}
    {hl(80, 24, 210, 3, 0.1)}
  </g>
);

const pencil = (top: string, mid: string, bot: string, core: string, eraser: boolean) => (
  <g>
    <path d="M14,-4.2 L84,-15 L84,15 L14,4.2 Z" fill="url(#pd-wood)" />
    <path d="M30,-6 L80,-13 M34,4 L80,9" stroke="rgba(140,96,50,0.25)" strokeWidth={1} />
    <path d="M0,0 L16,-4.2 L16,4.2 Z" fill={core} />
    <path d="M0,0 L16,-4.2 L16,-1.2 Z" fill="rgba(255,255,255,0.28)" />
    <path d="M84,-15 Q75,-10 80,-5 L470,-5 L470,-15 Z" fill={top} />
    <path d="M80,-5 Q68,0 80,5 L470,5 L470,-5 Z" fill={mid} />
    <path d="M80,5 Q75,10 84,15 L470,15 L470,5 Z" fill={bot} />
    {hl(86, -4, 380, 2.5, 0.3)}
    {hl(90, -13.5, 376, 1.5, 0.12)}
    {eraser ? (
      <g>
        <rect x={468} y={-16} width={46} height={32} fill="url(#pd-metal)" />
        {[476, 484, 498, 506].map((x) => <rect key={x} x={x} y={-16} width={2} height={32} fill="rgba(60,60,64,0.35)" />)}
        <path d="M512,-15 L540,-15 Q554,-15 554,0 Q554,15 540,15 L512,15 Z" fill="url(#pd-eraser)" />
      </g>
    ) : (
      <rect x={466} y={-15} width={9} height={30} fill={bot} />
    )}
  </g>
);

const ART: Record<ToolKind, React.ReactNode> = {
  pen: PEN,
  highlighter: HIGHLIGHTER,
  pencil: pencil('#3F6B57', '#55856D', '#2A4A3C', '#3B3C40', true),
  redpencil: pencil('#D44A3E', '#E4655A', '#A8302A', '#C2302A', false),
};
/** Outlines for the shadows. */
const SIL: Record<ToolKind, string> = {
  pen: 'M0,0 C10,-3 30,-10 66,-14 L142,-19 L384,-22 L384,-24 L556,-24 Q580,-24 580,0 Q580,24 556,24 L384,24 L142,19 L66,14 C30,10 10,3 0,0 Z',
  highlighter: 'M-22,-22 L40,-30 L66,-34 L68,-38 L300,-38 L300,-41 L414,-41 Q432,-41 432,-20 L432,20 Q432,41 414,41 L300,41 L300,38 L68,38 L66,34 L40,30 L22,22 Z',
  pencil: 'M0,0 L16,-4.2 L84,-15 L540,-15 Q554,-15 554,0 Q554,15 540,15 L84,15 L16,4.2 Z',
  redpencil: 'M0,0 L16,-4.2 L84,-15 L475,-15 L475,15 L84,15 L16,4.2 Z',
};
/**
 * A tool with a physical shadow. Light comes from the top-left. Held to write (tilt 1), the back end rises,
 * so the shadow is sheared away from the body and meets the tip where it touches the paper.
 */
export const Tool: React.FC<{kind: ToolKind} & ToolPose> = ({kind, x, y, rot, lift, tilt}) => {
  const s = 1 + 0.045 * lift, r = (rot * Math.PI) / 180, ux = Math.cos(r), uy = Math.sin(r), sx = 0.552, sy = 0.834; // (sx, sy) = light direction
  const k = 0.17 * tilt + 0.05 * lift, off = 2.5 + 32 * lift;
  const m = `matrix(${(1 + k * sx * ux).toFixed(4)} ${(k * sy * ux).toFixed(4)} ${(k * sx * uy).toFixed(4)} ${(1 + k * sy * uy).toFixed(4)} 0 0)`;
  const shadow = (filter: string, o: number) => (
    <g filter={`url(#${filter})`} opacity={Math.max(0, o)}>
      <path d={SIL[kind]} fill="rgb(74,48,22)" transform={`translate(${x + off * sx} ${y + off * sy}) ${m} rotate(${rot}) scale(${s})`} />
    </g>
  );
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {shadow('pd-b3', 0.34 * (1 - lift) * (1 - 0.35 * tilt))}
      {shadow('pd-b14', 0.07 + 0.16 * Math.max(lift, 0.55 * tilt))}
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>{ART[kind]}</g>
    </svg>
  );
};

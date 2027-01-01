import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ghost} from '../kit/Ghost';
import {Osd} from '../kit/Osd';
import {SynthWorld} from '../kit/Synth';
import {C, EASE, EASE_OUT, NEON, RUSSO, VT, mix, prog} from '../kit/theme';
import {SceneProps} from '../kit/scene';

const Cover: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${C.night} 0%, ${C.purple} 55%, #6A1A6A 100%)`, overflow: 'hidden', border: '3px solid #0A0418'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 64, background: '#0A0418', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px'}}>
      <div style={{fontFamily: RUSSO, fontSize: 34, color: '#0A0418', background: C.osd, padding: '0 12px', borderRadius: 6, lineHeight: '42px'}}>VHS</div>
      <div style={{fontFamily: VT, fontSize: 32, color: C.osd}}>HI-FI STEREO</div>
    </div>
    <svg width={360} height={640} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <linearGradient id="cv-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.yellow} />
          <stop offset="1" stopColor={C.magenta} />
        </linearGradient>
      </defs>
      <circle cx={180} cy={330} r={92} fill="url(#cv-sun)" />
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} x={80} y={338 + k * 20} width={200} height={4 + k * 3} fill={C.purple} />
      ))}
      <rect x={0} y={400} width={360} height={240} fill="#14062E" />
      {Array.from({length: 9}, (_, k) => (
        <line key={k} x1={180 + (k - 4) * 6} y1={400} x2={180 + (k - 4) * 70} y2={640} stroke={C.magenta} strokeWidth={2} />
      ))}
      {[410, 425, 448, 480, 525, 590].map((yy) => (
        <line key={yy} x1={0} y1={yy} x2={360} y2={yy} stroke={C.magenta} strokeWidth={2} />
      ))}
    </svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 104, textAlign: 'center', fontFamily: NEON, fontSize: 50, color: '#D4FFFF', textShadow: `0 0 10px ${C.cyan}, 0 0 24px ${C.cyan}`, lineHeight: 1.1}}>
      NIGHT
      <br />
      DRIVE
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 16, textAlign: 'center', fontFamily: VT, fontSize: 32, color: C.osd}}>SP · 120 MIN</div>
    <div style={{position: 'absolute', left: 18, top: 446, width: 124, height: 124, borderRadius: 62, background: C.yellow, border: '4px solid #0A0418', transform: 'rotate(-14deg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: VT, fontSize: 32, lineHeight: 0.95, color: '#0A0418'}}>
      <span>BE KIND</span>
      <span>REWIND</span>
    </div>
  </div>
);

const Reel: React.FC<{x: number; r: number; a: number}> = ({x, r, a}) => (
  <g transform={`translate(${x} 112)`}>
    <circle r={r} fill="#2A2A2A" />
    <circle r={30} fill="#EDEDED" />
    <g transform={`rotate(${a.toFixed(1)})`}>
      {[0, 60, 120, 180, 240, 300].map((d) => (
        <rect key={d} x={-4} y={-30} width={8} height={14} fill="#3A3A3A" transform={`rotate(${d})`} />
      ))}
    </g>
    <circle r={9} fill="#3A3A3A" />
  </g>
);
const Cassette: React.FC<{spin: number}> = ({spin}) => (
  <svg width={528} height={324} viewBox="0 0 440 270" style={{display: 'block'}}>
    <rect x={2} y={2} width={436} height={266} rx={14} fill="#1A1820" stroke="#55506A" strokeWidth={3} />
    <rect x={8} y={6} width={424} height={10} rx={5} fill="#FFFFFF" opacity={0.08} />
    <rect x={30} y={22} width={380} height={60} rx={4} fill="#F2EBDD" />
    <text x={220} y={64} textAnchor="middle" fontFamily={VT} fontSize={40} fill="#2B0F54">NIGHT DRIVE</text>
    <rect x={92} y={92} width={256} height={96} rx={10} fill="#1E1C24" stroke="#3A3842" strokeWidth={2} />
    <Reel x={150} r={44} a={spin} />
    <Reel x={290} r={34} a={spin * 1.3} />
    <rect x={120} y={214} width={200} height={40} rx={6} fill="#1B1A20" />
  </svg>
);

export const TapeBox: React.FC<SceneProps & {worldSec: number}> = ({t, dur, cx, webcam, fps, worldSec}) => {
  const s = (x: number) => x * fps;
  const slide = (f: number) => prog(f, s(0.05), s(1.2), EASE_OUT);
  const ang = (f: number) => -76 + 56 * slide(f);
  const bx = (f: number) => cx - 220 - (1 - slide(f)) * 480;
  const ej = (f: number) => prog(f, s(2.3), s(1.0), EASE);
  const tx = (f: number) => cx - 220 + ej(f) * (webcam ? 420 : 470);
  const ty = (f: number) => 560 - Math.sin(Math.PI * ej(f)) * 60;
  const spin = t * 9;
  const boxDx = bx(t) - bx(t - 1);
  const tapeDx = tx(t) - tx(t - 1);
  const tapeDy = ty(t) - ty(t - 1);
  return (
    <AbsoluteFill>
      <SynthWorld sec={worldSec} cx={cx} sun={mix(1, 0, prog(t, 0, s(0.6), EASE))} dim={mix(0, 0.55, prog(t, 0, s(0.6), EASE))} />
      <Ghost dx={tapeDx * 1.4} dy={tapeDy}>
        <div style={{position: 'absolute', left: tx(t) - 264, top: ty(t) - 162, transform: `rotate(${(-6 + 6 * ej(t)).toFixed(2)}deg)`, opacity: ej(t) > 0.02 ? 1 : 0, filter: 'drop-shadow(0 0 16px rgba(45,226,230,0.4)) drop-shadow(0 26px 30px rgba(0,0,0,0.6))'}}>
          <Cassette spin={spin} />
        </div>
      </Ghost>
      <Ghost dx={boxDx * 1.4} dy={0}>
        <div style={{position: 'absolute', left: bx(t) - 180, top: 240, width: 360, height: 640, perspective: 1600}}>
          <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${ang(t).toFixed(2)}deg)`}}>
            <div style={{position: 'absolute', inset: 0, transform: 'translateZ(45px)', boxShadow: '0 30px 60px rgba(0,0,0,0.55)'}}>
              <Cover />
            </div>
            <div style={{position: 'absolute', left: -45, top: 0, width: 90, height: 640, transform: 'rotateY(-90deg)', background: '#0B0A10', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{transform: 'rotate(-90deg)', whiteSpace: 'pre', fontFamily: RUSSO, fontSize: 40, color: C.osd, letterSpacing: '0.08em'}}>NIGHT DRIVE</div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 40, height: 10, background: C.magenta}} />
            </div>
          </div>
        </div>
      </Ghost>
      {t >= s(2.25) && t < dur - 1 ? <Osd x={120} y={96} text="EJECT" size={96} icon="eject" /> : null}
    </AbsoluteFill>
  );
};

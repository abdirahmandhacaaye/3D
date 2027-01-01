import React from 'react';
import {SpacedTitle} from '../kit/Type';
import {C, EASE_OUT, MONO, OSWALD, TEXT_SHADOW, mix, prog} from '../kit/theme';

// Day 0 = 1 June 1812, day 213 = 31 December 1812. Dates are the campaign's true dates.
const DAYS = 213;
const MONTH_STARTS = [0, 30, 61, 92, 122, 153, 183, 213];
const EVENTS = [
  {day: 23, date: '24 JUN', label: 'NIEMEN', up: true},
  {day: 98, date: '7 SEP', label: 'BORODINO', up: false},
  {day: 105, date: '14 SEP', label: 'MOSCOW', up: true},
  {day: 140, date: '19 OCT', label: 'RETREAT', up: false},
  {day: 196, date: 'DEC', label: 'NIEMEN', up: true},
];

/** A gold ruler of the year: month ticks, then event markers that drop in one by one, labels alternating above/below. */
export const Ruler: React.FC<{t: number; dur: number; fps: number; cx: number}> = ({t, dur, fps, cx}) => {
  if (t < 0 || t >= dur) return null;
  const s = (x: number) => x * fps;
  const out = dur - s(0.1);
  const fade = 1 - prog(t, out - s(0.45), s(0.45));
  const x0 = cx - 560;
  const x1 = cx + 560;
  const y = 600;
  const X = (d: number) => x0 + (d / DAYS) * (x1 - x0);
  const line = prog(t, s(0.25), s(1.0));
  return (
    <>
      <div style={{position: 'absolute', left: cx - 960, width: 1920, top: 236, display: 'flex', justifyContent: 'center'}}>
        <SpacedTitle text="1812" t={t} inAt={s(0.15)} outAt={out} size={124} fps={fps} color={C.cream} from={0.3} to={0.1} style={{fontVariantNumeric: 'lining-nums'}} />
      </div>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(0.999, fade), willChange: 'opacity'}}>
        <line x1={x0} y1={y} x2={mix(x0, x1, line)} y2={y} stroke={C.gold} strokeWidth={2.5} />
        {MONTH_STARTS.map((d, i) => {
          const x = X(d);
          const on = prog(t, s(0.25) + (d / DAYS) * s(1.0), s(0.2));
          return <line key={i} x1={x} y1={y - 10 * on} x2={x} y2={y + 10 * on} stroke={C.gold} strokeOpacity={0.8} strokeWidth={2} />;
        })}
        {EVENTS.map((e, i) => {
          const at = s(0.85 + i * 0.36);
          const p = prog(t, at, s(0.35), EASE_OUT);
          if (p <= 0) return null;
          const x = X(e.day);
          const dir = e.up ? -1 : 1;
          const stem = prog(t, at + s(0.1), s(0.3));
          const tp = prog(t, at + s(0.25), s(0.5));
          const sp = mix(0.3, 0.16, prog(t, at + s(0.25), s(0.9), EASE_OUT));
          const labelY = e.up ? y - 100 : y + 100 + 30;
          const dateY = e.up ? y - 152 : y + 152 + 34;
          return (
            <g key={i}>
              <line x1={x} y1={y + dir * 12} x2={x} y2={y + dir * (12 + 62 * stem)} stroke={C.gold} strokeOpacity={0.7} strokeWidth={1.5} />
              <rect x={-9} y={-9} width={18} height={18} fill={C.gold} stroke={C.ink} strokeWidth={2} transform={`translate(${x} ${y}) rotate(45) scale(${p.toFixed(3)})`} />
              <text x={x} y={dateY} textAnchor="middle" fontFamily={MONO} fontWeight={500} fontSize={40} fill={C.cream} opacity={Math.min(0.999, tp)} textRendering="geometricPrecision" style={{textShadow: TEXT_SHADOW}}>
                {e.date}
              </text>
              <text x={x + (sp * 36) / 2} y={labelY} textAnchor="middle" fontFamily={OSWALD} fontWeight={500} fontSize={36} letterSpacing={`${sp}em`} fill={C.gold} opacity={Math.min(0.999, tp)} textRendering="geometricPrecision">
                {e.label}
              </text>
            </g>
          );
        })}
      </svg>
    </>
  );
};

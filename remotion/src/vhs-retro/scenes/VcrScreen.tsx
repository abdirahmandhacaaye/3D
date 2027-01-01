import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Osd, OsdIcon} from '../kit/Osd';
import {C, OSD_SHADOW, VT} from '../kit/theme';

/**
 * The blue VCR screen with its OSD, and the unset VCR clock blinking 12:00 in the middle.
 * Frame 0 of the loop and the end of the rewind use the same state; `clockOn` comes from one loop-continuous blink.
 */
export const VcrScreen: React.FC<{label: string; icon: OsdIcon; cx?: number; clockOn?: boolean}> = ({label, icon, cx = 960, clockOn = false}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, #2147E6 0%, ${C.vcr} 55%, #1632C2 100%)`}}>
    <Osd x={120} y={96} text={label} size={104} icon={icon} />
    {clockOn ? (
      <div
        style={{
          position: 'absolute',
          left: cx - 400,
          width: 800,
          top: 330,
          textAlign: 'center',
          fontFamily: VT,
          fontSize: 260,
          lineHeight: 1,
          color: C.osd,
          textShadow: OSD_SHADOW.replace(/3px 3px/, '6px 6px'),
          letterSpacing: '0.06em',
        }}
      >
        12:00
      </div>
    ) : null}
    <Osd x={120} y={930} text="SP" size={72} />
    <Osd x={1800} y={930} text="CH 03" size={72} align="right" />
  </AbsoluteFill>
);

import React from 'react';

/** Puts children centred on x = cx with their top at y (flex centring = measured by the browser). */
export const Centered: React.FC<{cx: number; y: number; children: React.ReactNode}> = ({cx, y, children}) => (
  <div style={{position: 'absolute', left: cx - 1200, width: 2400, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>{children}</div>
);

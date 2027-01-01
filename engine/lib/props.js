// Props drawn around (0,0) = their base / handle point
const PROPS = {
  phone: (o = {}) => rect(-16, -54, 32, 58, '#1d1f24', 6) + rect(-12, -50, 24, 46, o.screen || '#7fc4f0', 3),
  cup: (o = {}) => path('M-18,-40 L18,-40 L14,0 L-14,0Z', o.c || '#fff') + path('M18,-32 q16,4 0,20', 'none', 'stroke="#ddd" stroke-width="6"'),
  book: (o = {}) => rect(-34, -46, 68, 50, o.c || '#3e7bd6', 4) + rect(-30, -42, 60, 6, 'rgba(255,255,255,.4)'),
  notebook: (o = {}) => rect(-38, -52, 76, 56, o.c || '#f4c430', 4) + line(-26, -36, 26, -36, 'rgba(0,0,0,.25)', 3) + line(-26, -22, 26, -22, 'rgba(0,0,0,.25)', 3) + line(-26, -8, 14, -8, 'rgba(0,0,0,.25)', 3),
  letter: (o = {}) => rect(-40, -30, 80, 54, '#fff', 3, 'stroke="#ccc" stroke-width="2"') + path('M-40,-30 L0,0 L40,-30', 'none', 'stroke="#ccc" stroke-width="3"'),
  gift: (o = {}) => rect(-40, -70, 80, 70, o.c || '#e5484d', 4) + rect(-8, -70, 16, 70, '#f4c430') + rect(-40, -44, 80, 14, '#f4c430') + ell(-14, -78, 16, 10, '#f4c430') + ell(14, -78, 16, 10, '#f4c430'),
  ball: (o = {}) => circ(0, -30, 30, '#fff', 'stroke="#222" stroke-width="3"') + poly([[0, -42], [11, -34], [7, -21], [-7, -21], [-11, -34]], '#222'),
  backpack: (o = {}) => rect(-46, -120, 92, 120, o.c || '#e5484d', 22) + rect(-30, -60, 60, 40, 'rgba(0,0,0,.15)', 10) + path('M-26,-120 q26,-30 52,0', 'none', `stroke="${o.c || '#e5484d'}" stroke-width="10"`),
  suitcase: (o = {}) => rect(-60, -150, 120, 150, o.c || '#3e7bd6', 14) + rect(-20, -176, 40, 30, 'none', 8, 'stroke="#333" stroke-width="8"') + line(-30, -140, -30, -10, 'rgba(0,0,0,.15)', 6) + line(30, -140, 30, -10, 'rgba(0,0,0,.15)', 6) + circ(-40, 6, 9, '#333') + circ(40, 6, 9, '#333'),
  laptop: (o = {}) => rect(-90, -110, 180, 110, '#2a2f38', 8) + rect(-80, -100, 160, 90, o.screen || '#7fb8e6') + rect(-110, 0, 220, 12, '#9aa3ad', 4),
  plate: (o = {}) => ell(0, 0, 70, 16, '#fff', 'stroke="#ddd" stroke-width="3"') + (o.food ? ell(0, -8, 40, 12, o.food) : ''),
  money: (o = {}) => rect(-50, -26, 100, 52, '#6cbf7a', 4) + circ(0, 0, 16, '#4c9f5a') + txt(0, 9, '€', { size: 24, fill: '#e8f8e8' }),
  trophy: (o = {}) => path('M-36,-120 L36,-120 Q36,-60 0,-50 Q-36,-60 -36,-120Z', '#f4c430') + rect(-8, -50, 16, 30, '#d9a91c') + rect(-30, -20, 60, 20, '#8a6440', 4),
  bike: (o = {}) => circ(-90, -50, 50, 'none', 'stroke="#2a2a2a" stroke-width="8"') + circ(90, -50, 50, 'none', 'stroke="#2a2a2a" stroke-width="8"') + path('M-90,-50 L-20,-50 L30,-120 L-40,-120 Z M30,-120 L90,-50 M-40,-120 L-50,-140 M30,-120 L36,-150', 'none', `stroke="${o.c || '#e5484d'}" stroke-width="9" stroke-linejoin="round"`) + rect(-70, -150, 50, 12, '#333', 6),
  carSide: (o = {}) => path('M-220,-40 L-200,-110 Q-150,-170 -60,-176 L90,-176 Q150,-170 190,-110 L230,-90 L230,-40Z', o.c || '#3e7bd6') + path('M-150,-110 Q-110,-160 -60,-162 L-10,-162 L-10,-110Z M10,-110 L10,-162 L80,-162 Q130,-158 160,-110Z', '#bfe3f4') + circ(-130, -36, 40, '#2a2a2a') + circ(130, -36, 40, '#2a2a2a') + circ(-130, -36, 16, '#bbb') + circ(130, -36, 16, '#bbb'),
  crib: (o = {}) => { let s = rect(-170, -200, 340, 14, '#e8dcc8', 6) + rect(-170, -40, 340, 14, '#e8dcc8', 6); for (let i = 0; i < 11; i++) s += rect(-160 + i * 31, -190, 10, 160, '#e8dcc8', 4); return s + rect(-180, -220, 20, 220, '#d8c8b0', 8) + rect(160, -220, 20, 220, '#d8c8b0', 8); },
  box: (o = {}) => rect(-80, -120, 160, 120, o.c || '#c99a5a', 4) + rect(-80, -120, 160, 24, 'rgba(0,0,0,.1)') + line(0, -120, 0, -96, 'rgba(0,0,0,.2)', 6),
  bin: (o = {}) => path('M-40,-110 L40,-110 L32,0 L-32,0Z', o.c || '#5b6b7a') + rect(-46, -122, 92, 16, '#4a5866', 6),
  tray: (o = {}) => rect(-80, -10, 160, 14, '#c0c6cc', 4) + ell(-30, -20, 30, 12, '#f4c430') + rect(20, -40, 30, 34, '#e5484d', 4),
  balloon: (o = {}) => ell(0, -200, 40, 50, o.c || '#e5484d') + path('M0,-150 q10,60 -6,150', 'none', 'stroke="#888" stroke-width="2"'),
};
const prop = (name, x, y, o = {}, s = 1, r = 0) => tr(x, y, (PROPS[name] || (() => ''))(o), s, r);

function frame(t){
  let s = SETS.classroom(0,{board:''}) + '';
  s += watchUI(0,1,5,{from:3,to:3,time:'??:??:??',x:1420,y:600,s:1.3});
  s += tr(600, 1200, person({id:'k',kid:true,hair:'spiky',skin:C.skinB,shirt:C.orange,mood:'shock',pose:'raise'}, 0.2), 1.6);
  s += txt(70, 180, '◀◀ 10 SECONDES', {size:120, fill:'#fff', anchor:'start', stroke:'#111', sw:22, weight:900});
  s += txt(70, 320, 'MAIS À QUEL PRIX ?', {size:110, fill:'#f4c430', anchor:'start', stroke:'#111', sw:22, weight:900});
  return s;
}

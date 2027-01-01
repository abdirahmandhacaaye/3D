function frame(t){
  const DADC = { id:'cv', hair: 'short', hairC: '#3a2e28', skin: C.skinC, beard: true, beardC: '#3a2e28', shirt: '#5a6b80', vest: '#f2a33a', pants: C.pantsK };
  let s = SETS.warehouse(0,{}) + rect(0,0,W,H,'rgba(20,20,40,.35)');
  s += tr(1540, 1330, person(Object.assign({}, DADC, {mood:'shock', pose:'cover'}), 0.2), 1.55);
  s += powerTag(1540, 1330-650*1.55, 'TOI', {c:'#f07a2a', size:80}, 1);
  s += tr(560, 1120, person({id:'k',kid:true,hair:'spiky',skin:C.skinB,shirt:C.orange,mood:'sly',pose:'cross'}, 0.2), 1.25);
  s += powerTag(560, 1120-650*1.25*.72, 'PAPA', {c:'#3e7bd6', size:60}, 1);
  s += txt(70, 200, '24 H DANS LE CORPS', {size:120, fill:'#fff', anchor:'start', stroke:'#111', sw:22, weight:900});
  s += txt(70, 340, 'DE MON PÈRE…', {size:130, fill:'#f4c430', anchor:'start', stroke:'#111', sw:22, weight:900});
  return s;
}

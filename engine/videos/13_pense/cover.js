function frame(t){
  let s = SETS.bedroom(0,{night:true}) + rect(0,0,W,H,'rgba(20,18,40,.45)');
  s += tr(560, 1250, person({id:'k',kid:true,hair:'spiky',skin:C.skinB,shirt:C.orange,mood:'shock',pose:'phone',hold:PROPS.phone({screen:'#b89ae8'})}, 0.2), 1.6);
  let inner = rect(-182,-350,364,90,'#8a5cd0',34)+rect(-182,-290,364,30,'#8a5cd0')+txt(0,-292,'Classement',{size:36,fill:'#fff'});
  inner += tr(0,-190, rect(-166,-50,332,100,'#fff3c4',18,'stroke="#f4c430" stroke-width="5"')+txt(-140,14,'1.',{size:40,anchor:'start',fill:'#8a5cd0'})+txt(-96,14,'???',{size:40,anchor:'start',fill:'#222'})+txt(150,14,'312',{size:38,anchor:'end',fill:'#e5484d'}));
  inner += tr(0,-70, rect(-166,-44,332,88,'#fff',18)+txt(-140,12,'2. Maman',{size:32,anchor:'start',fill:'#444'}));
  inner += tr(0,40, rect(-166,-44,332,88,'#fff',18)+txt(-140,12,'3. Malik',{size:32,anchor:'start',fill:'#444'}));
  s += phoneFrame(inner, 1400, 600, 1.15);
  s += txt(70, 170, 'QUI PENSE', {size:130, fill:'#fff', anchor:'start', stroke:'#111', sw:22, weight:900});
  s += txt(70, 310, 'À TOI ?', {size:150, fill:'#f4c430', anchor:'start', stroke:'#111', sw:22, weight:900});
  return s;
}

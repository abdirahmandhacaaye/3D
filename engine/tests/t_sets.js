function frame(t){ const names=Object.keys(SETS); let s='';
 names.forEach((n,i)=>{ const x=(i%5)*384, y=Math.floor(i/5)*216; s+=`<svg x="${x}" y="${y}" width="384" height="216" viewBox="0 0 1920 1080">`+SETS[n](t,{})+P(700,940,{id:'h'+i,kid:true,hair:'spiky',shirt:C.orange,mood:'smile'},t)+txt(960,1040,n,{size:80,fill:'#fff',stroke:'#000'})+'</svg>'; });
 s+= `<svg x="0" y="864" width="384" height="216" viewBox="0 0 1920 1080">`+SETS.living(t,{})+powerTag(600,420,'3 jours',{t})+speech(1300,500,"Tu viens jouer au foot ?",{},1)+badge('JOUR 1','Lundi')+'</svg>';
 s+= `<svg x="384" y="864" width="384" height="216" viewBox="0 0 1920 1080">`+SETS.kitchen(t,{})+factCard('Dans la vraie vie',['Les enfants posent 70 questions par heure.','Chouinard, 2007'],0.5)+'</svg>';
 s+= `<svg x="768" y="864" width="384" height="216" viewBox="0 0 1920 1080">`+SETS.bedroom(t,{night:true})+phoneScreen(960,560,[{t:'Salut ça va ?'},{t:'Oui et toi ?',me:true}],1)+'</svg>';
 s+= `<svg x="1152" y="864" width="384" height="216" viewBox="0 0 1920 1080">`+SETS.park(t,{})+prop('bike',600,900)+prop('suitcase',1200,900)+prop('gift',900,900)+titleCard('Et si tu pouvais lire les pensées ?','',0.5)+'</svg>';
 return s;}

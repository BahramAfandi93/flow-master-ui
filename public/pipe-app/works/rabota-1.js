/* Работа 1. Труба с кюветом в бетонном кожухе, d = 0,5 и 0,6 м.
   Каждая работа сайта лежит в своём файле и добавляет себя в window.WORKS (см. README.md).
   Ось x идёт вдоль трубы:
   0 = ось дороги, вход со стороны минуса. Тексты: [русский, азербайджанский]. */
{
const{calc}=window.RASCHET1;      // расчёт лежит в rabota-1-raschet.js

/* ---------- схемы ---------- */
const pts=a=>a.map(p=>p.map(v=>v.toFixed(1)).join()).join(' ');
const txt=(x,y,t,a='middle',c='')=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" class="${c}">${t}</text>`;
function dim(x1,x2,y,t){return`<path class="dm" d="M${x1} ${y}H${x2}M${x1-4} ${y+4}l8 -8M${x2-4} ${y+4}l8 -8M${x1} ${y-7}v14M${x2} ${y-7}v14"/>`+txt((x1+x2)/2,y-6,t)}
const vdim=(x,y1,y2,t,a='start')=>`<path class="dm" d="M${x} ${y1}V${y2}M${x-4} ${y1+4}l8 -8M${x-4} ${y2+4}l8 -8"/>`+txt(x+(a==='start'?8:-8),(y1+y2)/2+5,t,a);

function section(r,w,T){
  const{DN,HB,GP,HP,TP,GO,GT,JB,JT,RI}=r.K;
  const xa=Math.min(r.XL-r.DL-.6,-r.toe-.5), xb=Math.max(r.XR,r.toe)+2.2, mir=r.s<0;
  const lo=mir?-xb:xa, hi=mir?-xa:xb, k=w/(hi-lo), top=Math.max(r.ax,...r.bz)+1.15, bot=r.ZR-HB-GP-1.25, H=(top-bot)*k;
  const X=x=>((mir?-x:x)-lo)*k, Z=z=>(top-z)*k, p=(x,z)=>[X(x),Z(z)], poly=(c,a)=>`<polygon class="${c}" points="${pts(a.map(q=>p(...q)))}"/>`, line=(c,a)=>`<polyline class="${c}" points="${pts(a.map(q=>p(...q)))}"/>`;
  const[h0,h1]=r.half,xi0=r.XL+TP,xi1=r.XR-TP,iv=r.inv;
  const surf=[[xa,r.zold(r.XL-xa)],[r.XL-r.DL,r.ZE],[r.XL,r.ZL],[r.XL,r.slL(r.XL)],[-r.br[0],r.bz[0]],[-h0,r.bz[0]],[-h0,r.ed[0]],[0,r.ax],[h1,r.ed[1]],[h1,r.bz[1]],[r.br[1],r.bz[1]],[r.XR,r.slR(r.XR)],[r.XR,r.ZR],[xb,r.ZR]];
  const band=(c,a,b,x0=xi0,x1=xi1)=>poly(c,[[x0,iv(x0)+a],[x1,iv(x1)+a],[x1,iv(x1)+b],[x0,iv(x0)+b]]);
  let o=poly('soil',[...surf,[xb,bot],[xa,bot]]);
  if(r.LIN){const q=(a,b)=>[[r.XL-r.DL,r.ZE-a],[r.XL,r.ZL-a],[r.XL,r.ZL-b],[r.XL-r.DL,r.ZE-b]];o+=poly('grav',q(r.TC,r.TC+r.TG))+poly('conc',q(0,r.TC))}
  o+=poly('pave',[[-h0,r.ed[0]],[0,r.ax],[h1,r.ed[1]],[h1,r.ed[1]-r.pav],[0,r.ax-r.pav],[-h0,r.ed[0]-r.pav]]);
  o+=line('gnd',[[xa,r.gr(xa)],...r.GR.filter(g=>g[0]>xa&&g[0]<xb),[xb,r.gr(xb)]]);
  o+=band('grav',-GT,-JB)+band('conc',-JB,JT);
  for(const[a,z]of[[r.XL,r.ZL],[xi1,r.ZR]])o+=poly('grav',[[a-GO,z-HB-GP],[a+TP+GO,z-HB-GP],[a+TP+GO,z-HB],[a-GO,z-HB]])+poly('conc',[[a,z-HB],[a+TP,z-HB],[a+TP,z+HP],[a,z+HP]]);
  o+=band('pipe',0,DN,r.XL,r.XR)+line('surf',surf)+line('low',[[r.XBL,r.low(r.XBL)],[-h0,r.low(-h0)],[0,r.low(0)],[h1,r.low(h1)],[r.XBR,r.low(r.XBR)]]);
  o+=`<path class="ax" d="M${X(0)} ${Z(r.ax)-30}V${Z(bot)}"/>`;
  const ym=Z(iv(0)+RI)+5, ar=mir?-1:1, cx=X(0);
  o+=txt(cx-ar*k*2.2,ym,`i = ${(r.I*100).toFixed(1)}%`,'middle','on')+`<path class="flow" d="M${cx-ar*k*.7} ${ym-5}h${ar*k*1.6}m${-ar*9} -5l${ar*9} 5l${-ar*9} 5"/>`;
  o+=txt(cx+6,Z(r.ax)-12,r.ax.toFixed(3),'start','b')+txt(X(-r.br[0]),Z(r.bz[0])-9,r.bz[0].toFixed(3))+txt(X(r.br[1]),Z(r.bz[1])-9,r.bz[1].toFixed(3));
  const out=(x,z,t,side)=>txt(X(x)+side*7,Z(z)-(x<0?20:8),t,side>0?'start':'end','b');
  o+=out(r.XL,r.ZL,r.ZL.toFixed(3),-ar)+out(r.XR,r.ZR,r.ZR.toFixed(3),ar);
  o+=txt(X(h1)-(mir?-1:1)*8,Z(r.low(h1))-8,T(['низ одежды ','geyimin altı ','pavement base '])+r.low(0).toFixed(3),mir?'start':'end','lowt');
  const xs=[X(r.XL),X(r.XR)].sort((a,b)=>a-b), yd=Z(bot)-12;
  o+=dim(xs[0],xs[1],yd,T(['труба ','boru ','pipe '])+r.LEN.toFixed(2)+' '+T(['м','m','m']));
  o+=txt(X(r.XL+TP/2),Z(r.ZL-HB-GP)+18,T(['вход','giriş','inlet']))+txt(X(r.XR-TP/2),Z(r.ZR-HB-GP)+18,T(['выход','çıxış','outlet']));
  return{w,h:H,o};
}
function trench(r,w,T){
  const{J,GW,RO,RI,GT,JB,JT}=r.K,zi=r.inv(0),zb=zi-GT,zg=r.gr(0),hb=J/2+r.ws,D=Math.max(.1,zg-zb),tt=hb+r.mt*D,zp=Math.min(zg,r.low(0)),tp=hb+r.mt*(zp-zb);
  const half=tt+1.15,topz=Math.max(zg,zi+JT)+.5,bz=zb-.75,k=w/(2*half),X=x=>(x+half)*k,Z=z=>(topz-z)*k,poly=(c,a)=>`<polygon class="${c}" points="${pts(a.map(q=>[X(q[0]),Z(q[1])]))}"/>`;
  const u=T(['м','m','m']);
  let o=poly('soil',[[-half,zg],[half,zg],[half,bz],[-half,bz]])+poly('cut',[[-tt,zg],[-hb,zb],[hb,zb],[tt,zg]])+poly('back',[[-tp,zp],[-hb,zb],[hb,zb],[tp,zp]]);
  o+=poly('grav',[[-GW/2,zb],[GW/2,zb],[GW/2,zi-JB],[-GW/2,zi-JB]])+poly('conc',[[-J/2,zi-JB],[J/2,zi-JB],[J/2,zi+JT],[-J/2,zi+JT]]);
  o+=`<circle class="pipe" cx="${X(0)}" cy="${Z(zi+RI)}" r="${RO*k}"/><circle class="hole" cx="${X(0)}" cy="${Z(zi+RI)}" r="${RI*k}"/>`;
  o+=`<path class="low" d="M${X(-tp)} ${Z(zp)}H${X(tp)}"/>`+txt(X(0),Z(zi+RI)+5,'Ø'+r.K.dn,'middle','b');
  o+=dim(X(-tt),X(tt),Z(zg)-12,(2*tt).toFixed(2)+' '+u)+dim(X(-hb),X(hb),Z(zb)+32,(2*hb).toFixed(2)+' '+u);
  o+=vdim(X(tt)+14,Z(zg),Z(zb),D.toFixed(2));
  o+=txt(X(-(hb+tt)/2)-10,Z((zb+zg)/2)+5,r.mt>0?'1:'+r.mt:T(['верт.','şaquli','vertical']),'end')+txt(X(-half)+6,Z(zg)+18,zg.toFixed(2),'start');
  return{w,h:(topz-bz)*k,o};
}

/* ---------- описание раздела ---------- */
const side=(id,ru,az,en,x)=>[{id:id+'L',label:[ru+' слева',az+', solda',en+', left'],...x},{id:id+'R',label:[ru+' справа',az+', sağda',en+', right'],...x}];
const m=['м','m','m'], Z={unit:m,min:-500,max:5000}, M1={min:.5,max:5};
(window.WORKS=window.WORKS||[]).push({
  id:'rabota-1',pipe:true,page:{title:['Труба с бетонным кожухом,','Beton köynəkli boru,','Pipe in a concrete casing,'],note:['Ответьте на вопросы о воде и трубе, и сайт отдаст готовый чертёж с объёмами.','Su və boru haqqında suallara cavab verin, sayt həcmlərlə hazır çertyoj verəcək.','Answer the questions about the water and the pipe, and the site will return a finished drawing with quantities.']},
  menu:['Чертить сооружения','Qurğuların çertyoju','Draw structures'],        // пункт верхнего меню, в который входит работа
  about:['Пластиковая труба в бетоне толщиной 20 см, на концах порталы. Для малой воды, под дорогой с кюветами.','20 sm beton içində plastik boru, uclarında portal. Az su üçün, kanallı yolun altında.','Plastic pipe in 20 cm of concrete with headwalls at both ends. For small flows, under a road with ditches.'],
  title:['Труба D=500 мм или D=600 мм с бетонным кожухом','Beton köynəkli boru, D=500 mm və ya D=600 mm','Pipe D=500 mm or D=600 mm in a concrete casing'],
  note:['Труба SN8 под дорогой с кюветами. Вокруг трубы бетон B20 толщиной 20 см, на концах порталы.','Kanallı yolun altında SN8 borusu. Borunun ətrafında 20 sm qalınlığında B20 beton, uclarında portal.','SN8 pipe under a road with ditches. The pipe is surrounded by 20 cm of B20 concrete, with headwalls at both ends.'],
  groups:[
    {title:['Труба','Boru','Pipe'],open:true,fields:[
      {id:'dn',label:['Диаметр трубы внутри','Borunun daxili diametri','Inside diameter of the pipe'],kind:'select',opts:[['500',['500 мм','500 mm','500 mm']],['600',['600 мм','600 mm','600 mm']]]},
      {id:'station',label:['Пикет, от начала дороги','Piket, yolun başından','Station, from the start of the road'],unit:m,min:0,max:1e6},
      {id:'dir',label:['Вода течёт','Suyun axını','Water flows'],kind:'select',opts:[['LR',['слева направо','soldan sağa','left to right']],['RL',['справа налево','sağdan sola','right to left']]]},
      {id:'zOut',label:['Отметка лотка на выходе','Çıxışda novun yüksəkliyi','Invert level at the outlet'],...Z},
      {id:'slope',label:['Уклон трубы','Borunun mailliyi','Pipe slope'],unit:['%','%'],min:.1,max:15}]},
    {title:['Дорога','Yol','Road'],open:true,fields:[
      {id:'axis',label:['Отметка на оси','Oxda yüksəklik','Level at the axis'],...Z,wide:true},
      ...side('edge','Край дороги','Yolun kənarı','Road edge level',Z),...side('half','Ширина от оси','Oxdan en','Width from axis',{unit:m,min:1,max:30}),
      ...side('browZ','Бровка, отметка','Qaş, yüksəklik','Shoulder level',Z),...side('brow','Бровка от оси','Qaş, oxdan','Shoulder from axis',{unit:m,min:1,max:40}),
      ...side('m','Откос 1:','Yamac 1:','Slope 1:',M1),
      {id:'pav',label:['Толщина дорожной одежды','Yol geyiminin qalınlığı','Pavement thickness'],unit:m,min:.1,max:2,wide:true}]},
    {title:['Кюветы','Kanallar','Ditches'],open:true,fields:[
      ...side('ditch','Дно кювета','Kanalın dibi','Ditch bottom',Z),
      {id:'ditchW',label:['Ширина дна','Dibin eni','Bottom width'],unit:m,min:.2,max:3},
      {id:'ditchI',label:['Уклон кювета от трубы','Kanalın borudan mailliyi','Ditch slope away from the pipe'],unit:['%','%'],min:-10,max:10},
      {id:'head',label:['Начало кювета на входе, от оси дороги','Girişdə kanalın başı, yolun oxundan','Start of the inlet ditch, from the road axis'],unit:m,min:1,max:60},
      {id:'headZ',label:['Отметка края кювета там же','Həmin yerdə kanalın kənarı','Ditch edge level at that point'],...Z}]},
    {title:['Укрепление кювета на входе','Girişdə kanalın üzlüyü','Ditch lining at the inlet'],fields:[
      {id:'lining',label:['Укрепить бетоном B20','B20 betonla üzləmək','Line with B20 concrete'],kind:'check'},
      {id:'linL',label:['Длина углубления','Dərinləşmənin uzunluğu','Length of the deepened part'],unit:m,min:1,max:100},
      {id:'linM',label:['Откос 1:','Yamac 1:','Slope 1:'],min:.25,max:4,when:d=>d.lining},
      {id:'linC',label:['Бетон','Beton','Concrete'],unit:m,min:.05,max:.5,when:d=>d.lining},
      {id:'linG',label:['Щебень','Çınqıl','Gravel'],unit:m,min:0,max:.5,when:d=>d.lining}]},
    {title:['Грунт и траншея','Qrunt və xəndək','Soil and trench'],fields:[
      {id:'soil',label:['Грунт','Qrunt','Soil'],kind:'select',opts:[['clay',['глина','gil','clay']],['loam',['суглинок','gillicə','loam']],['sandy',['супесь','qumluca','sandy loam']],['sand',['песок, гравий','qum, çınqıl','sand, gravel']],['loess',['лёсс','lös','loess']],['fill',['свежая насыпь','təzə tökmə','fresh fill']],['own',['свой откос','öz yamacım','my own slope']]]},
      {id:'soilM',label:['Откос траншеи 1:','Xəndəyin yamacı 1:','Trench slope 1:'],min:0,max:3,when:d=>d.soil==='own'},
      {id:'work',label:['Место для работы, с каждой стороны','İş sahəsi, hər tərəfdən','Working space, each side'],unit:m,min:0,max:2}]},
    {title:['Линия земли по оси трубы','Borunun oxu üzrə torpaq xətti','Ground line along the pipe'],fields:[
      {id:'ground',kind:'points',label:['От оси дороги, слева с минусом','Yolun oxundan, solda mənfi','From the road axis, minus on the left'],cols:[['От оси, м','Oxdan, m','From axis, m'],['Отметка, м','Yüksəklik, m','Level, m']]}]}],
  sample:{name:['Пример','Nümunə','Example'],data:{dn:'500',station:100,dir:'LR',zOut:98.4,slope:.8,axis:100,edgeL:99.95,edgeR:99.95,halfL:3,halfR:3,browZL:100.2,browZR:100.2,browL:5.5,browR:5.5,mL:1.5,mR:1.5,pav:.55,
    ditchL:99.3,ditchR:98.45,ditchW:.4,ditchI:.3,head:10,headZ:100.3,lining:true,linL:5,linM:1,linC:.1,linG:.1,soil:'clay',soilM:.5,work:.6,
    ground:[[-20,99.5],[-10,99.6],[-5,99.7],[0,99.8],[5,99.7],[10,99.6],[20,99.5]].map(([x,z])=>({x,z}))}},
  calc,
  keys:r=>[[['Длина трубы','Borunun uzunluğu','Pipe length'],r.LEN.toFixed(2),m],[['Лоток на входе','Girişdə nov','Invert at the inlet'],r.ZL.toFixed(3)],[['Лоток на выходе','Çıxışda nov','Invert at the outlet'],r.ZR.toFixed(3)],[['Бетон, всего','Beton, cəmi','Concrete, total'],(r.V.conH+r.V.conB+r.V.kb).toFixed(2),['м³','m³','m³']]],
  drawings:[{title:['Разрез по оси трубы','Borunun oxu boyu kəsik','Section along the pipe'],draw:section,main:true},{title:['Разрез траншеи по оси дороги','Yolun oxu üzrə xəndəyin kəsiyi','Trench section at the road axis'],draw:trench}],
  bill:r=>{const v=r.V,m3=['м³','m³','m³'],kg=['кг','kq','kg'],m2=['м²','m²','m²'],
    exc=['Выемка','Qazma','Excavation'],fil=['Обратная засыпка','Geri doldurma','Backfill'],con=['Бетон B20, F200, W6','Beton B20, F200, W6','Concrete B20, F200, W6'],st=['Арматура A-III, Ø8','Armatur A-III, Ø8','Steel bars A-III, Ø8'],gr=['Щебень или гравий','Çınqıl yaxud qırmadaş','Gravel or crushed stone'],iz=['Обмазочная гидроизоляция','Sürtmə hidroizolyasiyası','Bitumen waterproofing'];
    return[
    {title:['Оголовки, 2 портала','Borunun başlığı, 2 portal','Pipe ends, 2 headwalls'],rows:[[exc,m3,v.excH,1],[con,m3,v.conH,2],[st,kg,v.stH,2],[gr,m3,v.grH,2],[iz,m2,v.izH,2],[fil,m3,v.fillH,1]]},
    {title:['Тело трубы','Borunun gövdəsi','Pipe body'],rows:[[[`Труба SN8, ${r.K.dn} мм`,`SN8 borusu, ${r.K.dn} mm`,`SN8 pipe, ${r.K.dn} mm`],m,v.len,2],[iz,m2,v.izB,2],[exc,m3,v.excB,1],[con,m3,v.conB,2],[st,kg,v.stB,2],[gr,m3,v.grB,2],[fil,m3,v.fillB,1]]},
    {title:['Кювет на входе','Girişdə kanal','Ditch at the inlet'],rows:[[exc,m3,v.kq,1],...(r.LIN?[[con,m3,v.kb,2],[gr,m3,v.kg,2]]:[])]},
    {title:['Всего','Cəmi','Total'],total:true,rows:[[exc,m3,v.excH+v.excB+v.kq,1],[fil,m3,v.fillH+v.fillB,1],[con,m3,v.conH+v.conB+v.kb,2],[st,kg,v.stH+v.stB,2],[gr,m3,v.grH+v.grB+v.kg,2],[iz,m2,v.izH+v.izB,2]]}]},
  info:r=>[[`Глубина траншеи до ${r.depth.toFixed(2)} м, откос ${r.mt>0?'1:'+r.mt:'вертикальный'}. От верха дороги до кожуха на оси ${r.cover0.toFixed(2)} м.`,`Xəndəyin dərinliyi ${r.depth.toFixed(2)} m-ə qədər, yamac ${r.mt>0?'1:'+r.mt:'şaquli'}. Oxda yolun üstündən köynəyə qədər ${r.cover0.toFixed(2)} m.`,`Trench depth up to ${r.depth.toFixed(2)} m, slope ${r.mt>0?'1:'+r.mt:'vertical'}. At the axis, ${r.cover0.toFixed(2)} m from the road surface to the casing.`]]
});
}

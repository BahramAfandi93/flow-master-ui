/* Работа 1: расчёт трубы, объёмов и траншеи. Интерфейса здесь нет. Ось x вдоль трубы: 0 = ось дороги, вход со стороны минуса. */
{
const KG8=.3946;
/* Диаметры. Чтобы добавить новый, впишите сюда строку и добавьте выбор в поле dn (rabota-1.js) и в вопрос dn (rabota-1-voprosy.js).
   DN внутренний, OD наружный диаметр трубы; WP ширина портала (кратна 0,2 м плюс 0,1 м), HP и HB высота портала выше и ниже лотка;
   N6 число шпилек поз. 6 в портале. Всё остальное, вместе с арматурой, считает size(). */
const PIPES={
  500:{DN:.5,OD:.56,WP:1.5,HP:1.13,HB:1.03,N6:14},
  600:{DN:.6,OD:.70,WP:1.7,HP:1.25,HB:1.05,N6:17}};   // наружный 700 мм: DN/ID 600 SN8 по каталогу Polieco
// СНиП 12-04-2002, п. 5.2.6: заложение при глубине до 1,5 / 3 / 5 м
const SOIL={fill:[.67,1,1.25],sand:[.5,1,1],sandy:[.25,.67,.85],loam:[0,.5,.75],clay:[0,.25,.5],loess:[0,.5,.5]};
const rnd=(v,n)=>Math.round((v+Number.EPSILON)*10**n)/10**n;
const interp=(P,x)=>{
  if(x<=P[0][0])return P[0][1];
  for(let i=1;i<P.length;i++){const[a,za]=P[i-1],[b,zb]=P[i];if(x<=b)return b>a?za+(zb-za)*(x-a)/(b-a):zb}
  return P[P.length-1][1]};
/* все размеры сечения для одного диаметра, в метрах; высоты считаются от лотка */
function size(dn){
  const P=PIPES[dn]||PIPES[500],{DN,OD,WP,HP,HB}=P,r=v=>rnd(v,4),mm=v=>Math.round(v*1000);
  const RO=r(OD/2),WT=r((OD-DN)/2),J=r(OD+.4),GB=.3,GW=r(J+.2),TP=.3,GP=.1,GO=.3; // стенка, кожух 20 см вокруг трубы, щебень, портал
  const JB=r(WT+.2),JT=r(DN+WT+.2),GT=r(JB+GB);                                    // низ и верх кожуха, низ щебня
  // кожух: хомут поз. 1 и продольные стержни поз. 2 с шагом 200 мм
  const a=r(J/2-.05),w=r(2*a),k=Math.floor(w/.2+1e-6),even=Math.abs(w-k*.2)<1e-6,kx=even?k:k%2?k-1:k-2,mx=r(kx*.1);
  const xs=[...Array(kx+1)].map((_,i)=>r(-mx+.2*i)),inX=even?xs.slice(1,-1):xs,kz=Math.floor((a+RO)/.2+1e-6),zs=[...Array(kz)].map((_,i)=>r(a-.2*(i+1)));
  const S1=r(w-.064),S2=r(a+RO-.032),ST=r(S1+2*S2+.1),NL=inX.length+2+2*kz;
  // портал: вертикальные стержни через 200 мм, у отверстия они прерываются, вокруг него кольцо поз. 5
  const RG=r(RO+.05),h=r(WP/2-.05),bz=r(-HB+.05),tz=r(HP-.05),vx=[...Array(Math.round(2*h/.2)+1)].map((_,i)=>r(-h+.2*i)),cut=vx.filter(x=>Math.abs(x)<RO+.01).length;
  const full=[],split=[];for(let z=bz;z<DN/2+RG;z=r(z+.2))(z<DN/2-RG?full:split).push(z);
  const H2=mm(HP+HB-.1),LA=mm(HB-.05-WT-.034),W2=mm(2*h),names=new Map;
  const rows=[...split].reverse().map(z=>{const l=mm(h-Math.sqrt(RG*RG-(z-DN/2)**2));if(!names.has(l))names.set(l,{n:'4'+'abcdef'[names.size],k:0});names.get(l).k+=4;return{z,n:names.get(l).n}});
  const POS=[['1',H2+200,2*(vx.length-cut)],['1a',LA+200,2*cut],['2',1600,vx.length],['3',W2+200,8],['4',W2+200,2*full.length],...[...names].map(([l,v])=>[v.n,l+200,v.k]),['5',Math.ceil(Math.PI*2*RG*1000+180),2],['6',400,P.N6]];
  const SK={1:H2,'1a':LA,3:W2,4:W2,...Object.fromEntries([...names].map(([l,v])=>[v.n,l]))};
  const two=v=>Math.round((v+1e-9)*100)/100,STEEL=rnd(POS.reduce((s,[,l,n])=>s+two(two(l/1000*KG8)*n),0),2);
  return{dn:PIPES[dn]?+dn:500,DN,OD,RI:DN/2,RO,WT,J,HJ:r(J/2),GB,GW,HG:r(GW/2),JB,JT,GT,WP,HW:r(WP/2),HP,HB,TP,GP,GO,
    ka:a,kx,mx,even,inX,zs,S1,S2,ST,NL,RG,bz,tz,vx,cutR:r(RO+.03),full,rows,LA,POS,SK,STEEL};
}
const root=(f,a,b)=>{const s=Math.sign(f(a));if(s===Math.sign(f(b)))return b;for(let i=0;i<60;i++){const m=(a+b)/2;Math.sign(f(m))===s?a=m:b=m}return(a+b)/2};

/* геометрия без объёмов: её же вызывает подбор рабочей отметки */
function geom(d){
  const lr=d.dir==='LR', s=lr?1:-1, A=lr?'L':'R', B=lr?'R':'L';
  const half=[d['half'+A],d['half'+B]], ed=[d['edge'+A],d['edge'+B]], br=[d['brow'+A],d['brow'+B]],
        bz=[d['browZ'+A],d['browZ'+B]], m=[d['m'+A],d['m'+B]], old=[d['ditch'+A],d['ditch'+B]];
  const GR=d.ground.map(p=>[s*p.x,p.z]).sort((a,b)=>a[0]-b[0]), gr=x=>interp(GR,x);
  if(br[0]<half[0]||br[1]<half[1])return{error:['Бровка должна быть не ближе к оси, чем край дороги.','Qaş yolun kənarından oxa yaxın ola bilməz.','The shoulder must not be closer to the axis than the road edge.']};
  const K=size(d.dn), TP=K.TP, ZR=d.zOut, i0=d.slope/100, up=K.JT;   // up: верх кожуха над лотком
  // правило длины: верх кожуха пересекает откосы
  const XR=rnd(br[1]+m[1]*(bz[1]-ZR-up),2);
  const XL=-rnd((br[0]+m[0]*(bz[0]-ZR-up-i0*XR))/(1+m[0]*i0),2);
  const LEN=rnd(XR-XL,2);
  if(!(XR>br[1]&&-XL>br[0]))return{error:['Верх кожуха выше бровки, труба не помещается под дорогой. Опустите выход или уменьшите уклон.','Köynəyin üstü qaşdan yuxarıdır, boru yolun altına yerləşmir. Çıxışı aşağı salın və ya mailliyi azaldın.','The top of the casing is above the shoulder, so the pipe does not fit under the road. Lower the outlet or reduce the slope.']};
  const ZL=rnd(ZR+i0*LEN,3), I=(ZL-ZR)/LEN, inv=x=>ZL-(x-XL)*I, LB=rnd(LEN-2*TP,2);
  const slL=x=>bz[0]-(-br[0]-x)/m[0], slR=x=>bz[1]-(x-br[1])/m[1];
  // низ дорожной одежды, продолжен до откосов
  const ax=d.axis, P=d.pav;
  const low=x=>x<0?ax-P+(ed[0]-ax)/half[0]*-x:ax-P+(ed[1]-ax)/half[1]*x;
  const XBL=root(x=>low(x)-slL(x),-br[0]-6,-br[0]), XBR=root(x=>low(x)-slR(x),br[1],br[1]+6);
  // кожух должен проходить под дорожной одеждой до самых откосов
  const top=x=>low(x)-(inv(x)+up), cm=Math.min(top(Math.max(XL,XBL)),top(-half[0]),top(0),top(half[1]),top(Math.min(XR,XBR)));
  // дно кювета, ниже которого должен быть вход: у трубы и в конце углубления
  const zi0=Math.min(old[0],old[0]-d.ditchI/100*(d.linL-rnd(d.head+XL,2)));
  return{K,zi0,lr,s,half,ed,br,bz,m,old,GR,gr,ZR,i0,up,slL,slR,XR,XL,LEN,ZL,I,inv,LB,ax,P,low,XBL,XBR,cm};
}
/* что мешает трубе работать: null, если всё в порядке */
const bad=g=>g.error?g.error:g.ZR>g.old[1]+.0005?[`Выход трубы ${g.ZR.toFixed(3)} выше дна кювета ${g.old[1].toFixed(3)}.`,`Borunun çıxışı ${g.ZR.toFixed(3)} kanalın dibindən ${g.old[1].toFixed(3)} yuxarıdır.`,`The pipe outlet ${g.ZR.toFixed(3)} is above the ditch bottom ${g.old[1].toFixed(3)}.`]
  :g.ZL>g.zi0+.0005?[`Вода в трубу не пойдёт: вход получается на ${g.ZL.toFixed(3)}, а дно кювета на входе ${g.zi0.toFixed(3)}.`,`Su boruya girməyəcək: giriş ${g.ZL.toFixed(3)} alınır, girişdə kanalın dibi isə ${g.zi0.toFixed(3)}.`,`Water will not enter the pipe: the inlet comes out at ${g.ZL.toFixed(3)}, but the inlet ditch bottom is at ${g.zi0.toFixed(3)}.`]
  :g.cm<-.0005?[`Кожух заходит в дорожную одежду на ${Math.ceil(-g.cm*100)} см.`,`Köynək yol geyiminə ${Math.ceil(-g.cm*100)} sm daxil olur.`,`The casing enters the pavement by ${Math.ceil(-g.cm*100)} cm.`]:null;
const ok=(d,x)=>!bad(geom({...d,...x}));
/* самая высокая рабочая отметка выхода, вниз до сантиметра; null, если такой нет */
function maxOut(d){const o=d['ditch'+(d.dir==='LR'?'R':'L')];if(ok(d,{zOut:o}))return o;let a=o-6,b=o;if(!ok(d,{zOut:a}))return null;for(let i=0;i<30;i++){const m=(a+b)/2;ok(d,{zOut:m})?a=m:b=m}return Math.floor(a*100+1e-6)/100}
/* самый большой рабочий уклон, %, вниз до десятой */
function maxSlope(d){let k=null;for(let i=1;i<=100;i++)if(ok(d,{slope:i/10}))k=i/10;else break;return k}

function calc(d){
  const g=geom(d), no=bad(g), warn=[];if(no)return{error:no};
  const{lr,s,half,ed,br,bz,m,old,GR,gr,ZR,i0,up,slL,slR,XR,XL,LEN,ZL,I,inv,LB,ax,P,low,XBL,XBR,K}=g, {DN,RO,J,GB,GW,WP,HP,HB,TP,GP,GO,JB,GT}=K;
  // кювет на входе
  const b=d.ditchW, b2=b/2, OH=rnd(d.head+XL,2), DL=d.linL, LIN=d.lining;
  const MK=LIN?d.linM:1.5, TC=LIN?d.linC:0, TG=LIN?d.linG:0;
  const zold=q=>old[0]-d.ditchI/100*(q-OH);
  const edge0=OH>0?d.headZ-(d.headZ-bz[0])*OH/Math.max(.01,d.head-br[0]):d.headZ;
  const edge=q=>OH>0&&q<OH?edge0+(d.headZ-edge0)*q/OH:d.headZ-d.ditchI/100*(q-OH);
  const ZE=zold(DL), DI=(ZE-ZL)/DL;
  // откос траншеи по глубине
  let depth=0;for(let x=XL+TP;x<=XR-TP;x+=.1)depth=Math.max(depth,gr(x)-inv(x)+GT);
  for(const[x0,z]of[[XL,ZL],[XR,ZR]])for(let x=x0-.6;x<=x0+.6;x+=.1)depth=Math.max(depth,gr(x)-z+HB+GP);
  const row=SOIL[d.soil], mt=row?row[depth<=1.5?0:depth<=3?1:2]:d.soilM, S=mt>0?1/mt:1e9, ws=d.work;
  // объёмы по сетке 2 см, половина симметричной траншеи
  const hw=J/2+ws, hp=WP/2+ws, xi0=XL+TP, xi1=XR-TP, toe1=br[1]+m[1]*(bz[1]-old[1]), m0=[d['m0'+(lr?'L':'R')]||0,d['m0'+(lr?'R':'L')]||0], toe=m0[1]?br[1]+m0[1]*(bz[1]-old[1]):toe1, chan=m0[1]>m[1]&&toe>XR;
  const h=.02, reach=.6+mt*depth+.6, x0=XL-reach, nx=Math.ceil(((chan?Math.max(XR+reach,toe):XR+reach)-XL+reach)/h), ny=Math.ceil((Math.max(WP,J)/2+ws+mt*depth+.3+(chan?1.5*Math.max(0,bz[1]-ZR)/2:0))/h);
  let ex=0,ext=0,fb=0,fill=0,str=0;
  const pit=(x,y,c,z)=>{const e=Math.hypot(Math.max(0,Math.abs(x-c)-.6),Math.max(0,y-hp));return e>0?z+S*e:z};
  for(let i=0;i<nx;i++){
    const x=x0+(i+.5)*h, G=gr(x), iv=inv(x), inT=x>=xi0&&x<=xi1, zi=iv-GT;
    const road=x>=XBL&&x<=XBR?low(x):1e9;
    let rs=1e9;if(x>br[1])rs=x<toe1?slR(x):x<toe?1e9:ZR;if(x>=-br[0]-50&&x<-br[0]&&x>=XL)rs=slL(x);
    for(let k=0;k<ny;k++){
      const y=(k+.5)*h, ty=Math.max(0,y-hw), zt=inT?(ty>0?zi+S*ty:zi):1e9;
      const zb=Math.min(chan&&x>XR&&x<toe?ZR+Math.max(0,(y-b2)/1.5):1e9,zt,pit(x,y,XL,ZL-HB-GP),pit(x,y,XR,ZR-HB-GP)), bt=Math.min(G,zb), tb=Math.min(G,zt);
      ex+=G-bt;ext+=G-tb;
      let F=Math.min(G,rs,road);
      if(x>XR)F=Math.min(F,ZR+Math.max(0,(y-b2)/1.5));
      if(x<XL)F=Math.min(G,ZL+DI*(XL-x)+Math.max(0,(y-b2)/MK));
      const ly=(lo,hi)=>Math.max(0,Math.min(hi,F)-Math.max(lo,bt));
      const fl=Math.max(0,F-bt);fill+=fl;
      if(inT){fb+=Math.max(0,F-tb);
        let q=0;if(y<=J/2)q+=ly(iv-JB,iv-JB+J);if(y<=GW/2-.0001)q+=ly(zi,iv-JB);fb-=q;str+=q}
      for(const[a,z]of[[XL,ZL],[XR-TP,ZR]]){
        if(x>=a&&x<=a+TP&&y<=WP/2)str+=ly(z-HB,z+HP);
        if(x>=a-GO&&x<=a+TP+GO&&y<=WP/2+GO)str+=ly(z-HB-GP,z-HB)}
    }}
  const c=2*h*h;ex*=c;ext*=c;fb*=c;fill=(fill-str)*c;
  // укрепление кювета
  const r=Math.hypot(1,MK), sec=(H,t)=>{H=Math.max(0,H)+t;return(b+2*t*(r-MK))*H+MK*H*H};
  let kb=0,kg=0,kq=0;const N=1000, ho=d.headZ-old[0];
  for(let i=0;i<N;i++){const q=DL*(i+.5)/N, z=ZL+DI*q, H=edge(q)-z;
    kb+=sec(H,TC)-sec(H,0);kg+=sec(H,TC+TG)-sec(H,TC);
    kq+=q<OH?sec(gr(XL-q)-z,TC+TG):Math.max(0,sec(H,TC+TG)-(b*ho+1.5*ho*ho))}
  kb*=DL/N;kg*=DL/N;kq*=DL/N;
  const area=J*J-Math.PI*RO*RO, n1=Math.round((LB-.1)/.2)+1;
  const V={excH:ex-ext,conH:2*(WP*(HP+HB)-Math.PI*RO*RO)*TP,stH:2*K.STEEL,grH:2*(WP+2*GO)*(TP+2*GO)*GP,
    izH:2*((WP*(HP+HB)-J*J)+2*TP*(HP+HB)+WP*HB),fillH:fill-fb,
    len:LEN,izB:3*J*LB,excB:ext,conB:area*LB,stB:rnd(n1*rnd(K.ST*KG8,2)+K.NL*rnd((LB-.1+.272)*KG8,2),2),grB:GW*GB*LB,fillB:fb,kb,kg,kq};
  // проверки
  const f=(v,n=2)=>v.toFixed(n), W=(...t)=>warn.push(t);
  {const t=[...new Set(m0.filter(Boolean))].map(v=>'1:'+String(v).replace('.',',')).join(', '), n=[...new Set(m)].map(v=>'1:'+String(v).replace('.',',')).join(', ');if(t)W(`Откос из файла (${t}) у трубы заменён на ${n}. Прежний показан на чертеже штрихами.`,`Fayldakı yamac (${t}) boru yanında ${n} ilə əvəz edilib. Əvvəlki yamac çertyojda qırıq xətlə göstərilib.`,`The slope from the file (${t}) is replaced with ${n} at the pipe. The previous one is shown on the drawing with dashes.`)}
  if(ZR<old[1]-.0005)W(`Кювет на выходе у трубы углубить на ${f(old[1]-ZR,3)} м.`,`Çıxışda kanalı boru yanında ${f(old[1]-ZR,3)} m dərinləşdirmək lazımdır.`,`Deepen the outlet ditch at the pipe by ${f(old[1]-ZR,3)} m.`);
  if(ZR<old[1]-.3)W('Кювет на выходе углубляется больше чем на 30 см. Проверьте, что дальше по кювету воде есть куда уйти. Эта выемка в объёмы не входит.','Çıxışda kanal 30 sm-dən çox dərinləşir. Suyun kanal boyu axıb getdiyini yoxlayın. Bu qazma həcmlərə daxil deyil.','The outlet ditch is deepened by more than 30 cm. Check that water has somewhere to drain further along the ditch. This excavation is not included in the quantities.');
  if(ZL<old[0]-.0005)W(`Кювет на входе углубить: дно у трубы ${f(ZL,3)}, дальше подъём ${f(DI*100,1)}% на ${f(DL,1)} м.`,`Girişdə kanalı dərinləşdirmək lazımdır: boru yanında dib ${f(ZL,3)}, sonra ${f(DL,1)} m-də ${f(DI*100,1)}% qalxma.`,`Deepen the inlet ditch: bottom at the pipe ${f(ZL,3)}, then a rise of ${f(DI*100,1)}% over ${f(DL,1)} m.`);
  if(depth>5)W('Траншея глубже 5 м: откос по таблице нормы брать нельзя, нужен отдельный расчёт.','Xəndək 5 m-dən dərindir: yamac ayrıca hesablanmalıdır.','The trench is deeper than 5 m: the slope cannot be taken from the standard table and needs a separate calculation.');
  if(GR[0][0]>x0||GR[GR.length-1][0]<XR+reach)W('Линия земли короче зоны работ, за краем взята последняя отметка.','Torpaq xətti iş zonasından qısadır, kənarda son yüksəklik götürülüb.','The ground line is shorter than the work zone, so the last level is used beyond its end.');
  if(OH>DL&&LIN)W('Укрепление кончается раньше начала старого кювета.','Üzlük köhnə kanalın başlanğıcından əvvəl bitir.','The lining ends before the old ditch starts.');
  return{K,V,warn,s,edge,XL,XR,ZL,ZR,LEN,LB,I,inv,gr,GR,slL,slR,low,XBL,XBR,half,ed,br,bz,m,ax,toe,m0,DL,DI,ZE,zold,OH,LIN,TC,TG,depth,mt,ws,cover0:ax-(inv(0)+up),pav:P};
}
window.RASCHET1={calc,geom,bad,maxOut,maxSlope,size,PIPES};
}

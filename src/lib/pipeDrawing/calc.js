/* Pipe length, levels, trench and volumes. x runs along the pipe: 0 = road axis, inlet is negative.
   Texts are [Russian, Azerbaijani, English].
   Taken from the original "yol" package with the math and drawing unchanged. */
const DN=.5, RO=.28, J=.96, GB=.30, GW=1.16;            // труба, кожух, щебень под кожухом
const WP=1.5, HP=1.13, HB=1.03, TP=.30, GP=.10, GO=.30; // портал и щебень под ним
const STEEL_PORTAL=35.76, KG8=.3946;
// СНиП 12-04-2002, п. 5.2.6: заложение при глубине до 1,5 / 3 / 5 м
const SOIL={fill:[.67,1,1.25],sand:[.5,1,1],sandy:[.25,.67,.85],loam:[0,.5,.75],clay:[0,.25,.5],loess:[0,.5,.5]};
const rnd=(v,n)=>Math.round((v+Number.EPSILON)*10**n)/10**n;
const interp=(P,x)=>{
  if(x<=P[0][0])return P[0][1];
  for(let i=1;i<P.length;i++){const[a,za]=P[i-1],[b,zb]=P[i];if(x<=b)return b>a?za+(zb-za)*(x-a)/(b-a):zb}
  return P[P.length-1][1]};
const root=(f,a,b)=>{const s=Math.sign(f(a));if(s===Math.sign(f(b)))return b;for(let i=0;i<60;i++){const m=(a+b)/2;Math.sign(f(m))===s?a=m:b=m}return(a+b)/2};

function calc(d){
  const lr=d.dir==='LR', s=lr?1:-1, A=lr?'L':'R', B=lr?'R':'L', warn=[];
  const half=[d['half'+A],d['half'+B]], ed=[d['edge'+A],d['edge'+B]], br=[d['brow'+A],d['brow'+B]],
        bz=[d['browZ'+A],d['browZ'+B]], m=[d['m'+A],d['m'+B]], old=[d['ditch'+A],d['ditch'+B]];
  const GR=d.ground.map(p=>[s*p.x,p.z]).sort((a,b)=>a[0]-b[0]), gr=x=>interp(GR,x);
  if(br[0]<half[0]||br[1]<half[1])return{error:['Бровка должна быть не ближе к оси, чем край дороги.','Qaş yolun kənarından oxa yaxın ola bilməz.','The shoulder must not be closer to the axis than the road edge.']};
  const ZR=d.zOut, i0=d.slope/100, up=DN+.03+.2;         // верх кожуха над лотком 0,73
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
  // кювет на входе
  const b=d.ditchW, b2=b/2, OH=rnd(d.head+XL,2), DL=d.linL, LIN=d.lining;
  const MK=LIN?d.linM:1.5, TC=LIN?d.linC:0, TG=LIN?d.linG:0;
  const zold=q=>old[0]-d.ditchI/100*(q-OH);
  const edge0=OH>0?d.headZ-(d.headZ-bz[0])*OH/Math.max(.01,d.head-br[0]):d.headZ;
  const edge=q=>OH>0&&q<OH?edge0+(d.headZ-edge0)*q/OH:d.headZ-d.ditchI/100*(q-OH);
  const ZE=zold(DL), DI=(ZE-ZL)/DL;
  // откос траншеи по глубине
  let depth=0;for(let x=XL+TP;x<=XR-TP;x+=.1)depth=Math.max(depth,gr(x)-inv(x)+.53);
  for(const[x0,z]of[[XL,ZL],[XR,ZR]])for(let x=x0-.6;x<=x0+.6;x+=.1)depth=Math.max(depth,gr(x)-z+HB+GP);
  const row=SOIL[d.soil], mt=row?row[depth<=1.5?0:depth<=3?1:2]:d.soilM, S=mt>0?1/mt:1e9, ws=d.work;
  // объёмы по сетке 2 см, половина симметричной траншеи
  const h=.02, reach=.6+mt*depth+.6, x0=XL-reach, nx=Math.ceil((XR-XL+2*reach)/h), ny=Math.ceil((Math.max(WP,J)/2+ws+mt*depth+.3)/h);
  const hw=J/2+ws, hp=WP/2+ws, xi0=XL+TP, xi1=XR-TP, toe=br[1]+m[1]*(bz[1]-old[1]);
  let ex=0,ext=0,fb=0,fill=0,str=0;
  const pit=(x,y,c,z)=>{const e=Math.hypot(Math.max(0,Math.abs(x-c)-.6),Math.max(0,y-hp));return e>0?z+S*e:z};
  for(let i=0;i<nx;i++){
    const x=x0+(i+.5)*h, G=gr(x), iv=inv(x), inT=x>=xi0&&x<=xi1, zi=iv-.53;
    const road=x>=XBL&&x<=XBR?low(x):1e9;
    let rs=1e9;if(x>br[1])rs=x<toe?slR(x):ZR;if(x>=-br[0]-50&&x<-br[0]&&x>=XL)rs=slL(x);
    for(let k=0;k<ny;k++){
      const y=(k+.5)*h, ty=Math.max(0,y-hw), zt=inT?(ty>0?zi+S*ty:zi):1e9;
      const zb=Math.min(zt,pit(x,y,XL,ZL-HB-GP),pit(x,y,XR,ZR-HB-GP)), bt=Math.min(G,zb), tb=Math.min(G,zt);
      ex+=G-bt;ext+=G-tb;
      let F=Math.min(G,rs,road);
      if(x>XR)F=Math.min(F,ZR+Math.max(0,(y-b2)/1.5));
      if(x<XL)F=Math.min(G,ZL+DI*(XL-x)+Math.max(0,(y-b2)/MK));
      const ly=(lo,hi)=>Math.max(0,Math.min(hi,F)-Math.max(lo,bt));
      const fl=Math.max(0,F-bt);fill+=fl;
      if(inT){fb+=Math.max(0,F-tb);
        let q=0;if(y<=J/2)q+=ly(iv-.23,iv-.23+J);if(y<=GW/2-.0001)q+=ly(zi,iv-.23);fb-=q;str+=q}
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
  const V={excH:ex-ext,conH:2*(WP*(HP+HB)-Math.PI*RO*RO)*TP,stH:2*STEEL_PORTAL,grH:2*(WP+2*GO)*(TP+2*GO)*GP,
    izH:2*((WP*(HP+HB)-J*J)+2*TP*(HP+HB)+WP*HB),fillH:fill-fb,
    len:LEN,izB:3*J*LB,excB:ext,conB:area*LB,stB:rnd(n1*rnd(2.252*KG8,2)+11*rnd((LB-.1+.272)*KG8,2),2),grB:GW*GB*LB,fillB:fb,kb,kg,kq};
  // проверки
  const f=(v,n=2)=>v.toFixed(n), W=(...t)=>warn.push(t);
  const cover=x=>low(x)-(inv(x)+up), cm=Math.min(cover(XBL>XL?-half[0]:XL),cover(0),cover(half[1]));
  if(cm<0)W(`Кожух заходит в дорожную одежду на ${f(-cm*100,0)} см. Опустите трубу.`,`Köynək yol geyiminə ${f(-cm*100,0)} sm daxil olur. Borunu aşağı salın.`,`The casing goes ${f(-cm*100,0)} cm into the pavement. Lower the pipe.`);
  if(ZR<old[1]-.0005)W(`Кювет на выходе у трубы углубить на ${f(old[1]-ZR,3)} м.`,`Çıxışda kanalı boru yanında ${f(old[1]-ZR,3)} m dərinləşdirmək lazımdır.`,`Deepen the ditch at the pipe outlet by ${f(old[1]-ZR,3)} m.`);
  if(ZR>old[1]+.0005)W(`Выход трубы выше дна кювета на ${f(ZR-old[1],3)} м, возможен размыв.`,`Borunun çıxışı kanalın dibindən ${f(ZR-old[1],3)} m yuxarıdır, yuyulma mümkündür.`,`The pipe outlet is ${f(ZR-old[1],3)} m above the ditch bottom, erosion is possible.`);
  if(ZL<old[0]-.0005)W(`Кювет на входе углубить: дно у трубы ${f(ZL,3)}, дальше подъём ${f(DI*100,1)}% на ${f(DL,1)} м.`,`Girişdə kanalı dərinləşdirmək lazımdır: boru yanında dib ${f(ZL,3)}, sonra ${f(DL,1)} m-də ${f(DI*100,1)}% qalxma.`,`Deepen the ditch at the inlet: bottom at the pipe ${f(ZL,3)}, then it rises ${f(DI*100,1)}% over ${f(DL,1)} m.`);
  if(ZL>old[0]+.0005)W(`Вход трубы выше дна кювета на ${f(ZL-old[0],3)} м, вода в трубу не пойдёт.`,`Borunun girişi kanalın dibindən ${f(ZL-old[0],3)} m yuxarıdır, su boruya girməyəcək.`,`The pipe inlet is ${f(ZL-old[0],3)} m above the ditch bottom, so water will not enter the pipe.`);
  if(depth>5)W('Траншея глубже 5 м: откос по таблице нормы брать нельзя, нужен отдельный расчёт.','Xəndək 5 m-dən dərindir: yamac ayrıca hesablanmalıdır.','The trench is deeper than 5 m: the slope cannot be taken from the standard table and needs a separate calculation.');
  if(GR[0][0]>x0||GR[GR.length-1][0]<XR+reach)W('Линия земли короче зоны работ, за краем взята последняя отметка.','Torpaq xətti iş zonasından qısadır, kənarda son yüksəklik götürülüb.','The ground line is shorter than the work zone, so the last level is used beyond its end.');
  if(OH>DL&&LIN)W('Укрепление кончается раньше начала старого кювета.','Üzlük köhnə kanalın başlanğıcından əvvəl bitir.','The lining ends before the old ditch starts.');
  return{V,warn,s,edge,XL,XR,ZL,ZR,LEN,LB,I,inv,gr,GR,slL,slR,low,XBL,XBR,half,ed,br,bz,ax,toe,DL,DI,ZE,zold,OH,LIN,TC,TG,depth,mt,ws,cover0:ax-(inv(0)+up),pav:P};
}
export{calc,DN,RO,J,GB,GW,WP,HP,HB,TP,GP,GO};

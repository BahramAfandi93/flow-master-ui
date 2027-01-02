/* Работа 1: комплект из 8 листов в DXF. Размеры берёт из расчёта.
   1 единица чертежа = 1 м на плане, листы 1:100 в натуральную величину. Ось x вдоль трубы, вход в минусе. */
{
const PI=Math.PI, R8=.3946, D2=PI/180;
const fx=(v,n=2)=>(+v).toFixed(n), c2=v=>fx(v).replace('.',',');
const LF={M100_sm:100,M25_mm:250,M50_sm:50};
class Sheet{
  constructor(w,n,title,ox,oy,name,W=42,H=29.7){Object.assign(this,{w,n,title,ox,oy,name,W,H});this.frame()}
  p(x,y){return[this.ox+x,this.oy+y]}
  line(a,b,l='NAZIK',lt){this.w.line(this.p(...a),this.p(...b),l,lt)}
  poly(P,l='KONTUR',close=false,lt){this.w.poly(P.map(q=>this.p(...q)),l,close,lt)}
  rect(x0,y0,x1,y1,l='KONTUR',lt){this.poly([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],l,true,lt)}
  box(a,b,l,lt){this.rect(a[0],a[1],b[0],b[1],l,lt)}
  grav(P,sc){this.w.hatch([P.map(q=>this.p(...q))],'AR-CONC',sc,'CINQIL')}
  gbox(a,b,sc){this.grav([a,[b[0],a[1]],b,[a[0],b[1]]],sc)}
  circ(c,r,l='BORU',lt){this.w.circle(this.p(...c),r,l,lt)}
  text(t,x,y,h=.25,al='BOTTOM_CENTER',rot=0,style='YAZI_I',w=1){this.w.text(t,this.ox+x,this.oy+y,{h,al,rot,style,w})}
  ya(t,q,h=.25,al='BOTTOM_CENTER',rot=0){this.text(t,q[0],q[1],h,al,rot,'YAZI')}
  title_(t,x,y,h=.35){this.text(t,x,y,h);const w=t.length*h*.27;this.line([x-w,y-.12],[x+w,y-.12],'YAZI')}
  notes(L,x,y,w,h=.25){this.w.mtext(L.join('\\P'),this.ox+x,this.oy+y,h,w)}
  dim(a,b,base,ang=0,st='M100_sm',t='<>'){this.w.dim(this.p(...a),this.p(...b),this.p(...base),ang,st,LF[st],t)}
  lead(P,t,o={}){const{al='BOTTOM_LEFT',h=.25}=o,L=o.L||t.length*h*.5+.3,[x,y]=P[P.length-1],r=al.endsWith('LEFT');this.poly([...P,[r?x+L:x-L,y]],'NAZIK');this.text(t,r?x+.12:x-.12,y+.07,h,al)}
  secmark(x,y,t,d='R'){const k=d==='R'?1:-1;this.line([x,y-.35],[x,y+.35],'KONTUR');this.line([x-k*1.1,y],[x-k*.4,y]);this.poly([[x,y],[x-k*.42,y+.13],[x-k*.42,y-.13]],'NAZIK',true);this.text(t,x-k*.8,y+.12,.32)}
  arrow(x,y,L=1.2){this.line([x,y],[x+L-.3,y],'SU');this.poly([[x+L,y],[x+L-.3,y+.09],[x+L-.3,y-.09]],'SU',true)}
  frame(){const{W,H}=this,N='CERCIVE_NAZIK',F='CERCIVE',s=this;
    s.rect(0,0,W,H,N);s.rect(2,.5,W-.5,H-.5,F);if(!s.n)return;const x0=W-19,y0=.5;s.tb=[x0,y0,W-.5,y0+5.5];
    const L=(a,b,c,d)=>s.line([x0+a,y0+b],[x0+c,y0+d],N);s.rect(x0,y0,W-.5,y0+5.5,F);
    for(const x of[2,4,5.5,6.5])L(x,0,x,5.5);L(.89,3,.89,3.5);L(2.89,3,2.89,3.5);
    for(const y of[.5,1,2,2.5,3.5,4,5])L(0,y,6.5,y);for(const y of[1.5,3])L(0,y,18.5,y);
    L(6.5,4.5,18.5,4.5);L(0,4.5,6.5,4.5);L(13.5,0,13.5,3);L(15,1.5,15,3);L(16.5,1.5,16.5,3);L(13.5,2.5,18.5,2.5);
    const T=(t,x,y,h=.22,al='MIDDLE_CENTER',w=1)=>s.text(t,x0+x,y0+y,h,al,0,'YAZI_I',w);
    for(const[t,x,w]of[['Dəyiş.',.445,.8],['Sah.sayı',1.445,.75],['Vərəq',2.445,.85],['Sənəd №',3.445,.72],['İmza',4.75,1],['Tarix',6,.9]])T(t,x,3.25,.2,'MIDDLE_CENTER',w);
    for(const[t,y]of[['LBM',2.75],['Hazırladı',2.25],['Yoxladı',1.75]])T(t,.08,y,.25,'MIDDLE_LEFT');
    T('TƏDRİS ÇERTYOJU, TİKİNTİ ÜÇÜN DEYİL',12.5,5,.32);T('Süni qurğular',10,2.25,.3);T(s.name,10,1.05,.3,'MIDDLE_CENTER',s.name.length>32?30/s.name.length:1);T(s.title,10,.45,.3);
    for(const[t,x]of[['mərhələ',14.25],['vərəq',15.75],['vərəqlər',17.5]])T(t,x,2.75,.25);for(const[t,x]of[['İL',14.25],[String(s.n),15.75],[Sheet.N||'8',17.5]])T(t,x,2,.3);
    for(const x of[0,.5,1,1.5])s.line([x,8.99],[x,15.5],N);for(const y of[8.99,11,13,14.5,15.5])s.line([[11,13,14.5].includes(y)?.5:0,y],[2,y],N);
    for(const x of[.8,1.3])s.line([x,.5],[x,8.99],N);for(const y of[.5,3,6.5])s.line([.8,y],[2,y],N);
    const R=(t,x,y,h=.27,w=1)=>s.text(t,x,y,h,'MIDDLE_CENTER',90,'YAZI_I',w);R('Razılaşdı',.25,10);R('Inv. №-nin əvəzinə',1.05,7.75,.2,.9);R('Imza və tarix',1.05,4.75);R('Əslin inv. №-si',1.05,1.75,.25,.85)}
}
window.SHEET=Sheet;                                  // лист нужен и работе 2
const NOTES=['Qeydlər:','1. Ölçülər "sm" və "mm" ilə, yüksəkliklər "m" ilə verilir.','2. Dəmir-beton konstruksiyalar СНиП 2.03.01-84 və СНиП 2.05.03-84-ə əsasən yerinə yetirilmişdir.',
 '3. СНиП 2.03.11-85-ə əsasən konstruksiyaların torpaqla təmasda olan səthlərinə 2 qat sürtmə hidroizolyasiya nəzərdə tutulur, beton sulfata davamlı sementlə hazırlanmalıdır.','4. ГОСТ 5781-82-yə əsasən AI (A240) və AIII (A400) sinifli armaturdan istifadə olunmalıdır.'];
const GN=['2. Dəmir-beton konstruksiyalar СНиП 2.03.01-84 və СНиП 2.05.03-84-ə əsasən yerinə yetirilmişdir.','3. Betonun şaxtayadavamlıq markası F200, sukeçirməzlik markası W6 olmalıdır.','4. Betonun strukturunu yaxşılaşdırmaq üçün ГОСТ 26633-91-ə əsasən xüsusi əlavələrin qatılması məqsədəuyğundur.','5. ГОСТ 5781-82-yə əsasən AI (A240) və AIII (A400) sinifli armaturdan istifadə olunmalıdır.','6. İşçi armaturun mühafizə qatı 5 sm-dən az olmamalıdır.','7. Qəliblər beton 70% möhkəmliyini aldıqdan sonra sökülür, elementlər 100% möhkəmlikdən sonra yüklənir (СНиП 3.03.01-87).'];
const SOILAZ={clay:'gildir',loam:'gillicədir',sandy:'qumlucadır',sand:'qum və çınqıldır',loess:'lösdür',fill:'təzə tökmədir',own:'layihə üzrədir'}, SOILG={clay:'gil',loam:'gillicə',sandy:'qumluca',sand:'qum',loess:'lös',fill:'təzə tökmə qrunt'};

/* d: исходные данные, r: расчёт, ex и plan: из чтения DXF (или null), E: объекты исходного DXF */
function build(d,r,ex,plan,E,tpl){
  ex=ex||{};const K=r.K,{DN,RI,RO,WT,J,HJ,GB,HG,JB,JT,GT,WP,HW,HP,HB,TP}=K, HWG=HW+.3, NR=K.dn===500?[]:['8. Armatur 500 mm boru üçün nümunə üzrə, hesabsız qəbul edilib.'], OT=JT-.2, DTX=`d=${fx(DN)}m`, mm=v=>String(Math.round(v*1000)), kr=RO/.28;
  const w=new window.DXF.Writer(tpl), sg0=r.s, NAME=`Plastik SN8 borusu ${DTX}, ${d.station} m`;
  const inK=sg0>0?'L':'R', outK=sg0>0?'R':'L', Kin=sg0>0?'Sol':'Sağ', Kout=sg0>0?'Sağ':'Sol', kin=Kin.toLowerCase();
  const{XL,XR,ZL,ZR,LEN,LB,I,inv,gr,GR,slL,slR,low,XBL,XBR,DL,DI,OH,LIN,V,mt}=r, toe=Math.max(r.toe,r.XR+.3), [brL,brR]=r.br,[bzL,bzR]=r.bz,[hL,hR]=r.half,[eL,eR]=r.ed, ax0=d.axis, PAV=d.pav;
  const TC=LIN?d.linC:0,TG=LIN?d.linG:0,MK=LIN?d.linM:1.5,mO=d['m'+outK], oldI=d['ditch'+inK], oldO=d['ditch'+outK], dw=d.ditchW,b2=dw/2, zold=r.zold, zbot=s=>s<=DL?ZL+DI*s:zold(s), edge=r.edge, curb=ex.curb||0;
  const midL=(ex['mid'+inK]||[]).map(p=>[-p[0],p[1]]).reverse(), midR=ex['mid'+outK]||[];
  const interp=(P,x)=>{for(let i=1;i<P.length;i++){const[a,za]=P[i-1],[b,zb]=P[i];if(a<=x&&x<=b)return b>a?za+(zb-za)*(x-a)/(b-a):za}return x<P[0][0]?P[0][1]:P[P.length-1][1]};
  const ROAD=[[-hL,eL],[0,ax0],[hR,eR]], BERM=[[XL+.3,slL(XL+.3)],[-brL,bzL],...midL,[-hL,eL+curb]], RS=[[hR,eR+curb],...midR,[brR,bzR],[toe,oldO]], BOT=[[XBL,low(XBL)],[-hL,low(-hL)],[0,low(0)],[hR,low(hR)],[XBR,low(XBR)]];
  // внешняя бровка кювета на выходе и кювет, который на выходе идёт не вдоль дороги, а от неё
  const zoR=ex['out'+outK]??Math.min(bzR,Math.max(oldO+.3,gr(toe+dw+1.5))), eO=plan&&plan['end'+outK], offO=plan?plan['off'+outK]:0, lonO=!!eO&&Math.abs(eO.u[0]*plan.t[0]+eO.u[1]*plan.t[1])<=.9;
  const zcR=Math.max(slR(XR),oldO), below=(P,zm)=>{const o=[];let c=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[i+1];if(a[1]<=zm)c.push(a);if(b&&(a[1]<=zm)!==(b[1]<=zm)){const k=(zm-a[1])/(b[1]-a[1]);c.push([a[0]+(b[0]-a[0])*k,zm])}if(c.length&&(!b||b[1]>zm)){if(c.length>1)o.push(c);c=[]}}return o};
  const WR=b2+1.5*(zcR-ZR), XO=-d.head, IT=`i=${fx(DI,3)}`, toe2=toe+dw, xo1=toe2+mO*(zoR-ZR), xo0=toe2+mO*(zoR-oldO), xi0=XL+TP,xi1=XR-TP;
  const q=x=>fx(sg0*x+0);                                // расстояние от оси дороги со знаком, слева минус
  const S=1/mt||0, hasP=!!plan;
  // положение листов: лист 1 (генплан) в координатах плана, остальные правее
  let C0,C1,PU,off;
  if(hasP){const k=sg0;PU=[plan.dir[0]*k,plan.dir[1]*k];C0=[plan.c[0]+PU[0]*XL,plan.c[1]+PU[1]*XL];C1=[plan.c[0]+PU[0]*XR,plan.c[1]+PU[1]*XR]}
  else{PU=[0,-1];C0=[28,28];C1=[28,28-LEN]}
  const OX=hasP?Math.round((C0[0]+C1[0])/2-28.1):0, OY=hasP?Math.round(((C0[1]+C1[1])/2-22.4)*2)/2:0, pl=i=>[OX+70+[0,50,100,150,218,268,318][i]+(i?W1-42:0),OY];
  const wMax=Math.max(b2+MK*(edge(0)-ZL),b2+1.5*(d.headZ-oldI),lonO?b2+1.5*(zoR-ZR):0)+.15;
  const fitS=(W,H,h)=>XR<=W/2-11&&-XL<=W/2-12&&18.1+2*h+(Math.max(ax0,bzL-.3,bzR-.3)-ZR-.05)+2.52<=H-1.65;
  const [W1,H1]=fitS(42,29.7,2.55)?[42,29.7]:fitS(59.4,42,2.55)?[59.4,42]:[84.1,59.4], hw=W1===42?2.55:Math.min(6,Math.max(2.55,wMax));
  const Sh=(n,t,i,...z)=>new Sheet(w,n,t,...(i<0?[OX,OY]:pl(i)),NAME,...z);
  let d_;

  /* ===== лист 2, общий вид ===== */
  const s1=Sh(2,'Ümumi görünüş',0,W1,H1), X0=W1/2+.2, spare=W1===42?0:H1-1.65-(18.1+2*hw+Math.max(ax0,bzL-.3,bzR-.3)-ZR-.05+2.52), yc=6.8+hw+spare*.15, yT1=yc+hw+.55, tY=yT1+5.9+spare*.1, Y0=tY+4.85+spare*.35,base=ZR+.05, up=z=>ax0+z, dn=z=>ZR+z, P=(x,z)=>[X0+x,Y0+(z-base)], PP=a=>a.map(p=>P(...p));
  s1.title_('Borunun oxu boyu C-C kəsiyi M1:100',X0,H1-1.5);
  const xb=W1/2-3.5,xa=-xb;
  s1.poly(PP([[xa,gr(xa)],...GR.filter(g=>xa<g[0]&&g[0]<xb),[xb,gr(xb)]]),'TORPAQ');
  s1.poly(PP([[XL-DL,zbot(DL)],[XL,ZL]]),'KUVET_YENI');
  if(LIN){for(const[t,l]of[[TC,'BETON'],[TC+TG,'CINQIL']])s1.poly(PP([[XL-DL,zbot(DL)],[XL-DL,zbot(DL)-t],[XL,ZL-t]]),l);
    s1.grav(PP([[XL-DL,zbot(DL)-TC],[XL,ZL-TC],[XL,ZL-TC-TG],[XL-DL,zbot(DL)-TC-TG]]),.0008)}
  const xh=Math.min(XL-.02,XO);if(xh>xa){s1.poly(PP([[xa,zold(XL-xa)],[xh,zold(XL-xh)]]),'NAZIK',false,'DASHED');s1.poly(PP([[xa,edge(XL-xa)],...(XO<XL-.2?[[XO,edge(XL-XO)]]:[]),[XL-.1,edge(.1)]]),'YAMAC')}
  for(let k=0;k<=Math.trunc((XL-.6-xa)/.4);k++){const x=xa+.2+k*.4;if(x<XL-.5)s1.line(P(x,edge(XL-x)),P(x,k%2?zbot(XL-x):(edge(XL-x)+zold(XL-x))/2-.05),'YAMAC')}
  s1.poly(PP([...BERM,...ROAD,...RS.slice(0,-1)]),'YOL');
  s1.poly(PP([[brR,bzR],[xi1,slR(xi1)]]),'YOL');if(toe>XR&&!r.m0[1])s1.poly(PP([[XR,slR(XR)],[toe,oldO],[toe,ZR]]),'YAMAC',false,'DASHED');
  for(const g of[0,1])if(r.m0[g]){const q=g?1:-1,A=P(g?brR:-brL,g?bzR:bzL),x1=(g?brR:brL)+r.m0[g]*((g?bzR:bzL)-(g?oldO:oldI)),B=P(q*x1,g?oldO:oldI),L=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L];   // прежний откос из файла
    for(let t=0;t<L;t+=.22)s1.line([A[0]+u[0]*t,A[1]+u[1]*t],[A[0]+u[0]*Math.min(L,t+.13),A[1]+u[1]*Math.min(L,t+.13)],'NAZIK');
    if(!g||r.m0[0]!==r.m0[1]){const v=Math.min(.6*L,1.3);s1.lead([[A[0]+u[0]*v,A[1]+u[1]*v],[A[0]+q*(Math.abs(u[0])*v+.3),A[1]+.03]],`Fayldakı yamac 1:${r.m0[g]}`,q>0?{L:3.5}:{al:'BOTTOM_RIGHT',L:3.5})}}
  s1.poly(PP([[XR,ZR],[xb,ZR]]),'KUVET_YENI');if(!lonO)s1.poly(PP([[toe2,ZR],[xo1,zoR]]),'NAZIK',false,'DASHED');
  s1.poly(PP([...ROAD,...ROAD.map(([x,z])=>[x,z-PAV]).reverse()]),'YOL',true);s1.poly(PP(BOT),'YOL_ALTI');
  s1.lead([P(hR-.4,interp(ROAD,hR-.4)-PAV),P(Math.max(10.3,XR+3.2),up(0.818))],`Yol geyiminin altı ${fx(low(0),3)} (oxda)`,{L:5.9});
  let acc=0;for(const t of[.04,.06,.20]){acc+=t;s1.poly(PP(ROAD.map(([x,z])=>[x,z-acc])),'NAZIK')}
  const strip=(a,b,l,lt,x0=xi0,x1=xi1)=>s1.poly(PP([[x0,inv(x0)+a],[x1,inv(x1)+a],[x1,inv(x1)+b],[x0,inv(x0)+b]]),l,true,lt);
  strip(-JB,JT,'BETON');strip(-GT,-JB,'CINQIL');s1.grav(PP([[xi0,inv(xi0)-GT],[xi1,inv(xi1)-GT],[xi1,inv(xi1)-JB],[xi0,inv(xi0)-JB]]),.0015);strip(0,DN,'BORU','',XL,XR);strip(-WT,OT,'BORU','',XL,XR);
  s1.line(P(XL-.5,inv(XL-.5)+RI),P(XR+.5,inv(XR+.5)+RI),'BORU_OX','DASHDOT');
  for(const[x0,z]of[[XL,ZL],[xi1,ZR]]){s1.box(P(x0,z-HB),P(x0+TP,z+HP),'BETON');const a=P(x0-.3,z-HB-.1),b=P(x0+TP+.3,z-HB);s1.box(a,b,'CINQIL');s1.gbox(a,b,.0008)}
  s1.line(P(0,dn(-2.35)),P(0,up(1.068)),'BORU_OX','DASHDOT');
  for(const[x,z]of ROAD)s1.ya(fx(z,3),[P(x,0)[0],P(0,up(0.199))[1]+.1],.24);
  const tag=(x,z,t,tx,tz,rr=true)=>{const a=P(x,z),b=P(tx,tz),k=rr?1:-1;s1.poly([a,b,[b[0]+1.4*k,b[1]]],'NAZIK');s1.ya(t,[b[0]+.7*k,b[1]+.05],.24)};
  tag(XL,ZL,fx(ZL,3),XL-.35,ZL-.66,false);tag(XR,ZR,fx(ZR,3),XR+.9,dn(-.6));tag(0,inv(0),fx(inv(0),3),.35,dn(-.9));
  s1.ya(`i=${fx(I,3)}`,[X0-3.2,Y0-1.1]);s1.poly([[X0-2.5,Y0-1],[X0-1.2,Y0-1.04]],'SU');s1.poly([[X0-1.2,Y0-1.04],[X0-1.5,Y0-.93],[X0-1.5,Y0-1.13]],'SU',true);
  s1.ya(IT+(LIN?', beton üzlük':''),[X0+Math.min(-15.9+17.5+xa,XL-DL-1.6),P(0,Math.min(ZL,oldI-.32))[1]-.16],.22);s1.ya(`mövcud dib ${fx(oldI,3)}`,[X0+xa+1.5,P(0,oldI)[1]+.123],.22);
  const iO=plan&&plan['end'+outK]?Math.abs(plan['end'+outK].i)/100:null;if(iO)s1.ya(`i=${fx(iO,3)}`,[X0+xb-3.9,Y0+.08],.22);
  for(let z=Math.ceil(ZR-1);z<=ax0+.6;z++){const y=P(0,z)[1];s1.line([3,y],[3.3,y]);s1.ya(String(z),[2.15,y+.06],.25,'BOTTOM_LEFT')}
  d_=(...a)=>s1.dim(...a);
  d_(P(-brL,bzL),P(brR,bzR),P(0,up(1.618)));d_(P(-hL,eL),P(hR,eR),P(0,up(1.018)));
  const yb=P(0,dn(-2))[1],yL=ZL-HB,yR=ZR-HB;
  d_(P(XL,yL),P(xi0,yL),[0,yb]);d_(P(xi0,yL),P(xi1,yR),[0,yb]);d_(P(xi1,yR),P(XR,yR),[0,yb]);
  d_(P(XL,yL),P(0,dn(-1.05)),[0,yb-.6]);d_(P(0,dn(-1.05)),P(XR,yR),[0,yb-.6]);d_(P(XL,yL),P(XR,yR),[0,yb-1.2]);
  for(const[x,z,k]of[[XL,ZL,-1],[XR,ZR,1]]){const b=X0+x+3.1*k;d_(P(x,z),P(x,z+HP),[b,0],90);d_(P(x,z-HB),P(x,z),[b,0],90);d_(P(x,z-HB),P(x,z+HP),[b+.65*k,0],90)}
  d_(P(-hL,inv(-hL)+JT),P(-hL,eL),[X0-hL-.6,0],90);d_(P(hR,inv(hR)+JT),P(hR,eR),[X0+hR+.7,0],90);
  for(const[x,t,k]of[[XL-1.6,'B','R'],[XR+1.6,'A','L']]){s1.secmark(X0+x,P(0,up(1.018))[1],t,k);s1.secmark(X0+x,yb-1.2,t,k)}
  s1.secmark(X0+1.9,P(0,up(1.618))[1]+.45,'D','L');s1.secmark(X0+1.9,yb-1.85,'D','L');
  const xc=Math.min(4.6,XR-1.2),xs_=X0+Math.max(11,XR+3.9);for(const z of[RI,.1-JB,.13-GT])s1.circ(P(xc,inv(xc)+z),.05,'NAZIK');
  s1.poly([P(xc,inv(xc)+RI),P(xc,dn(-1.23)),[xs_,P(0,dn(-1.23))[1]],[xs_,P(0,dn(-2.45))[1]]],'NAZIK');
  for(const[t,z]of[[`Plastik SN8 borusu ${DTX}`,-1.23],['Beton köynək, h=20sm, B20',-1.85],['Çınqıl yaxud qırmadaş hazırlığı, h=30sm',-2.45]]){const y=P(0,dn(z))[1];s1.line([xs_,y],[xs_+5.7,y]);s1.text(t,xs_+.1,y+.07,.25,'BOTTOM_LEFT')}
  s1.lead([P(XL+.15,yL-.05),[X0+Math.max(XL-4.48,8.9-X0),P(0,dn(-1.6))[1]]],'Çınqıl yaxud qırmadaş hazırlığı, h=10sm',{al:'BOTTOM_RIGHT',L:5.6});
  const tx0=3,tx1=W1-1.4,ty=[0,1,2,3,4].map(i=>tY-i*1.3),hx=7.2;s1.rect(tx0,ty[4],tx1,ty[0]);for(const i of[1,2,3])s1.line([tx0,ty[i]],[tx1,ty[i]]);s1.line([hx,ty[4]],[hx,ty[0]]);
  ['LAYİHƏ YÜKSƏKLİYİ','MƏSAFƏ','MÖVCUD YÜKSƏKLİK','MƏSAFƏ'].forEach((t,i)=>s1.text(t,(tx0+hx)/2,(ty[i]+ty[i+1])/2,.25,'MIDDLE_CENTER',0,'YAZI_I',.95));
  const row=(x,i,t)=>s1.ya(t,[X0+x,(ty[i]+ty[i+1])/2],.22,'MIDDLE_CENTER',90);let lx=-99;
  for(const[x,z]of[[XL,ZL],BOT[0],[-brL,bzL],[-hL,eL],[0,ax0],[hR,eR],[brR,bzR],BOT[4],[XR,ZR],[Math.max(toe,XR+.4),ZR]].sort((a,b)=>a[0]-b[0])){if(x-lx<.3)continue;lx=x;row(x,0,fx(z,3));row(x,1,q(x))}
  lx=-99;for(const[x,z]of GR)if(x>hx+.5-X0&&x<xb+1.5&&x-lx>.34){lx=x;row(x,2,fx(z));row(x,3,q(x))}
  s1.title_('Plan M1:100',X0,yT1);
  const h0=s=>edge(s)-zbot(s),Q=(x,y)=>[X0+x,yc+y];
  // план показан в пределах полосы ±hw: что шире, обрезаем по её краю
  const cw=v=>Math.min(v,hw),QL=(a,b,l)=>{let[x0,y0]=a,[x1,y1]=b;const g=Math.sign(y0||y1);y0*=g;y1*=g;if(y0>hw&&y1>hw)return;if(y0>hw){x0=x1+(x0-x1)*(hw-y1)/(y0-y1);y0=hw}else if(y1>hw){x1=x0+(x1-x0)*(hw-y0)/(y1-y0);y1=hw}s1.line(Q(x0,g*y0),Q(x1,g*y1),l)};
  s1.box(Q(xa,-hw),Q(xb,hw),'NAZIK');for(const x of[-brL,brR])s1.line(Q(x,-hw),Q(x,hw),'YOL');for(const x of[-hL,hR])s1.line(Q(x,-hw),Q(x,hw),'KONTUR');s1.line(Q(0,-hw),Q(0,hw),'BORU_OX','DASHDOT');
  for(const g of[1,-1]){s1.line(Q(xa,g*b2),Q(XL,g*b2),'KUVET_YENI');let k=0;
    for(let x=xa+.3;x<XL-.2;x+=.4,k++){const ww=cw(XL-x<=DL?b2+MK*h0(XL-x):b2+1.5*(d.headZ-oldI)-.012);s1.line(Q(x,g*ww),Q(x,g*(k%2===0?b2:ww/2+.1)),'YAMAC')}
    const wo=b2+1.5*(d.headZ-oldI)-.012;QL([xa,g*wo],[XL-DL,g*wo],'YAMAC');s1.line(Q(XL-DL,g*cw(wo)),Q(XL-DL,g*b2),'YAMAC');QL([XL-DL,g*(b2+MK*h0(DL))],[XL,g*(b2+MK*h0(0))],LIN?'BETON':'YAMAC');QL([XL,g*(b2+MK*h0(0))],[xi0,g*HW],'YAMAC');
    if(lonO){const wr=b2+1.5*(zoR-ZR);s1.line(Q(XR,g*b2),Q(xb,g*b2),'KUVET_YENI');QL([xi1,g*HW],[XR,g*wr],'YAMAC');QL([XR,g*wr],[xb,g*wr],'YAMAC');let j=0;for(let x=XR+.3;x<xb;x+=.4,j++)s1.line(Q(x,g*cw(wr)),Q(x,g*(j%2?cw(wr)/2+.1:b2)),'YAMAC');continue}
    s1.line(Q(XR,g*b2),Q(toe,g*b2),'KUVET_YENI');s1.poly([Q(xi1,g*HW),Q(XR,g*WR),Q(toe,g*b2)],'YAMAC');s1.line(Q(toe,g*b2),Q(toe,g*hw),'KUVET_YENI')}
  if(!lonO){s1.line(Q(toe2,-hw),Q(toe2,hw),'KUVET_YENI');s1.line(Q(xo0,-hw),Q(xo0,hw),'YAMAC')}
  if(!lonO)for(let y=-hw+.15,k=0;y<hw;y+=.4,k++){s1.line(Q(xo0,y),Q(k%2===0?toe2:(xo0+toe2)/2-.025,y),'YAMAC');if(Math.abs(y)>2)s1.line(Q(brR,y),Q(k%2===0?toe:(brR+toe)/2-.075,y),'YAMAC')}
  for(const y of[RI,-RI,RO,-RO])s1.line(Q(XL,y),Q(XR,y),'BORU','DASHED');for(const y of[HJ,-HJ])s1.line(Q(xi0,y),Q(xi1,y),'BETON','DASHED');s1.line(Q(XL-.6,0),Q(XR+.6,0),'BORU_OX','DASHDOT');
  s1.box(Q(XL,-HW),Q(xi0,HW),'BETON');s1.box(Q(xi1,-HW),Q(XR,HW),'BETON');
  d_(Q(XL,HW),Q(xi0,HW),Q(0,HW+.6));d_(Q(xi0,HW),Q(xi1,HW),Q(0,HW+.6));d_(Q(xi1,HW),Q(XR,HW),Q(0,HW+.6));d_(Q(XL,-HW),Q(XR,-HW),Q(0,-HW-.8));
  d_(Q(XL,-HW),Q(XL,HW),Q(XL+1.2,0),90);d_(Q(XR,-HW),Q(XR,HW),Q(XR-.9,0),90);if(!lonO)d_(Q(toe2,-1),Q(toe,-1),Q(0,-1.25));{const x=Math.min(-12.6,XL-3);d_(Q(x,-b2),Q(x,b2),Q(x-.3,0),90)}d_(Q(2,-HJ),Q(2,HJ),Q(2.2,0),90);
  s1.ya(`i=${fx(I,3)}`,Q(-1.6,HJ+.14));s1.arrow(X0-1,yc+HJ+.24);s1.arrow(X0+Math.min(-14.5,XL-4.9),yc);s1.text('Yolun oxu',X0+.12,yc+hw-.45,.25,'BOTTOM_LEFT');
  s1.lead([Q(XL+.32,-.27),Q(XL+1.72,-HW-1.35)],`Plastik SN8 borusu ${DTX}`,{L:4.6});s1.lead([Q(XL+2.02,HJ),Q(XL+1.52,HW+1)],'Beton köynək, h=20sm, B20',{L:4.15});
  const coord=(s,tg,x,y,c,z,sd)=>{s.rect(x,y,x+3.1,y+1.35,'NAZIK');[`X=${fx(c[0],4)}`,`Y=${fx(c[1],4)}`,`Z=${fx(z,3)}`].forEach((t,i)=>s.text(t,x+.1,y+1-i*.42,.25,'BOTTOM_LEFT',0,'YAZI',.9));s.line(tg,[x+(sd==='L'?3.1:0),y+.675])};
  if(hasP){coord(s1,Q(XL,0),...Q(xa+.15,-hw+.1),C0,ZL,'L');coord(s1,Q(XR,0),...Q(xb-4.9,-hw+.35),C1,ZR,'R')}for(const x of[XL,XR])s1.circ(Q(x,0),.13,'BORU');
  s1.ya(`1:${MK}`,Q(XL-.6,1),.24,'BOTTOM_CENTER',90);s1.ya(`1:${lonO?1.5:mO}`,lonO?Q(XR+1.5,1.4):Q(toe2+1.05,1.4),.24);
  const n6=[];if(ZL<oldI)n6.push(`${Kin} kanalın dibi borunun girişində ${fx(oldI,3)}-dən ${fx(ZL,3)}-ə qədər kəskin dərinləşdirilir: ${+DL.toFixed(2)} m məsafədə boruya doğru ${IT} (tərs maillik)${LIN?', betonla üzlənir':''} (bax vərəq 7).`);
  if(r.m0.some(Boolean))n6.push(`Boru yanında yamac ${[...new Set(r.m)].map(v=>'1:'+v).join(', ')} qəbul edilib. Fayldakı yamac (${[...new Set(r.m0.filter(Boolean))].map(v=>'1:'+v).join(', ')}) qırıq xətlə göstərilib.`);
  if(ZR<oldO)n6.push(`${Kout} kanalın dibi borunun çıxışında ${fx(oldO,3)}-dan ${fx(ZR,3)}-ə qədər dərinləşdirilir.`);
  s1.notes([...NOTES,...n6.map((t,i)=>`${5+i}. ${t}`)],2.5,6.35,18.6,.24);

  /* ===== лист 3, фасады и сечения ===== */
  const s2=Sh(3,'Fasad və kəsiklər',1),M='M25_mm';let cx=9.6,cy=20,D=(x,z)=>[cx+x*4,cy+z*4];d_=(...a)=>s2.dim(...a);
  s2.title_('KƏSİK D-D  M 1:25',cx,25.3);
  const HT=HJ+GB;s2.box(D(-HJ,-HJ),D(HJ,HJ),'BETON');s2.box(D(-HG,-HT),D(HG,-HJ),'CINQIL');s2.gbox(D(-HG,-HT),D(HG,-HJ),.003);s2.circ([cx,cy],RI*4);s2.circ([cx,cy],RO*4);
  s2.line(D(-RO-.08,0),D(RO+.08,0),'BORU_OX','DASHDOT');s2.line(D(0,-RO-.08),D(0,RO+.08),'BORU_OX','DASHDOT');
  const zp1=interp(ROAD,1.9)-PAV,hp=zp1-inv(1.9)-RI;if(hp<1.15&&hp>HJ){s2.line(D(-HJ-.27,hp),D(HJ+.27,hp),'YOL_ALTI');s2.ya(`Yol geyiminin altı ${fx(zp1,3)}`,D(0,hp+.03))}
  d_(D(-HJ,HJ),D(HJ,HJ),D(0,hp<HJ+.26&&hp>HJ?hp+.24:HJ+.08),0,M);d_(D(-HG,-HT),D(HG,-HT),D(0,-HT-.17),0,M);
  for(const[a,b]of[[-HT,-HJ],[-HJ,-RO],[RO,HJ]])d_(D(a<-HJ-.01?-HG:-HJ,a),D(-HJ,b),D(-HJ-.27,0),90,M);
  d_(D(0,-RO),D(0,RO),D(-HJ-.27,0),90,M);d_(D(HJ,-HJ),D(HJ,HJ),D(HJ+.27,0),90,M);d_(D(-RI*.7071,-RI*.7071),D(RI*.7071,RI*.7071),D(0,0),45,M);
  s2.lead([D(HJ,.2),[cx+4,cy+2.3]],'Sürtmə hidroizolyasiya',{L:3.6});s2.lead([D(.2*kr,-.196*kr),[cx+4.3,cy-1.6]],`Plastik SN8 borusu ${DTX}`,{L:4.2});
  for(const z of[-.2,-(RO+HJ)/2,-HJ-.15])s2.circ([cx-1,cy+z*4],.06,'NAZIK');s2.line([cx-1,cy-.8],[cx-1,13]);
  for(const[t,y]of[[`Plastik SN8 borusu ${DTX}`,14.4],['Beton köynək, h=20sm, B20',13.7],['Çınqıl yaxud qırmadaş hazırlığı, h=30sm',13]]){s2.line([cx-1,y],[cx+5.2,y]);s2.text(t,cx-.9,y+.08,.25,'BOTTOM_LEFT')}
  const fx_=28.6,fy=14.3;let F=(x,z)=>[fx_+x*4,fy+z*4];s2.title_('GÖRÜNÜŞ A-A (çıxış)  M 1:25',fx_,26.6);
  const ztop=bzR-ZR,top=Math.min(ztop,2.7),he=2.85,zc=zcR-ZR,zi_=Math.max(zc,slR(xi1)-ZR),z0_=Math.max(0,oldO-ZR);
  for(const g of[-1,1])s2.poly([F(g*he,z0_),F(g*(b2+1.5*z0_),z0_),F(g*WR,zc),F(g*HW,zi_)],'YAMAC');
  s2.line(F(-he,0),F(he,0),'KUVET_YENI');if(ztop<=top)s2.line(F(-he,top),F(he,top),'YOL');const zb_=BOT[4][1]-ZR,zbv=zb_<top;if(zbv){for(const g of[-1,1])s2.line(F(g*(zb_<HP?HW:0),zb_),F(g*he,zb_),'YOL_ALTI');s2.ya(`Yol geyiminin altı ${fx(BOT[4][1],3)}`,F(1.9,zb_+.03))}
  for(let x=-he+.07,n=0;x<he;x+=.125,n++){const a=Math.abs(x);let lo=a>WR?z0_:a<HW?HP:zi_+(zc-zi_)*(a-HW)/(WR-HW);if(n%2)lo=Math.max(lo,top-.4);if(x>1.4)lo=Math.max(lo,Math.min(.72,top));if(lo<top){if(zbv&&x>1.3&&x<2.5&&lo<zb_+.12){s2.line(F(x,top),F(x,Math.min(top,zb_+.12)),'YAMAC');if(lo<zb_)s2.line(F(x,zb_),F(x,lo),'YAMAC')}else s2.line(F(x,top),F(x,lo),'YAMAC')}}
  s2.box(F(-HW,-HB),F(HW,HP),'BETON');s2.box(F(-HWG,-HB-.1),F(HWG,-HB),'CINQIL');s2.gbox(F(-HWG,-HB-.1),F(HWG,-HB),.002);
  const axes=(s,c,g=RO*4+.28)=>{s.circ(c,RI*4);s.circ(c,RO*4);s.line([c[0]-g,c[1]],[c[0]+g,c[1]],'BORU_OX','DASHDOT');s.line([c[0],c[1]-g],[c[0],c[1]+g],'BORU_OX','DASHDOT')}, dq=RI*4*.7071,dia=(s,c)=>s.dim([c[0]-dq,c[1]-dq],[c[0]+dq,c[1]+dq],c,45,M);
  let c=F(0,RI);axes(s2,c);
  d_(F(-HW,HP),F(HW,HP),F(0,HP+.15),0,M);d_(F(-b2,0),F(b2,0),F(0,-.45),0,M);d_(F(-HWG,-HB-.1),F(HWG,-HB-.1),F(0,-HB-.39),0,M);d_(F(-HWG,-HB-.1),F(-HW,-HB-.1),F(0,-HB-.24),0,M);d_(F(HW,-HB-.1),F(HWG,-HB-.1),F(0,-HB-.24),0,M);
  for(const[a,b]of[[-HB-.1,-HB],[-HB,0],[0,HP]])d_(F(a<-HB?-HWG:-HW,a),F(-HW,b),F(-HW-.6,0),90,M);d_(F(-HW,-HB),F(-HW,HP),F(-HW-.83,0),90,M);dia(s2,c);
  s2.lead([[c[0]+.9*kr,c[1]+.66*kr],F(1.55,.45)],`Plastik SN8 borusu ${DTX}`,{L:4.2});s2.lead([F(.9,-HB-.05),F(1.25,-.75)],'Çınqıl yaxud qırmadaş hazırlığı, h=10sm',{L:5.9});
  {const lo=z0_>.12&&z0_<.5;for(const g of[-1,1])s2.ya('1:1.5',F(g,lo?-.16:.22),.28,'MIDDLE_CENTER',lo?0:g*33.7)}
  s2.notes([...NOTES,`5. A-A (çıxış) və B-B (giriş) portalları eynidir. Çıxışda kanal dibi ${fx(ZR,3)}, girişdə ${fx(ZL,3)}. B-B görünüşü vərəq 7-dədir.`,...(K.dn===500?[]:[`6. Borunun xarici diametri ${mm(2*RO)} mm qəbul edilib, istehsalçının kataloqu üzrə dəqiqləşdirilməlidir.`])],3.2,10.2,17,.24);

  /* ===== лист 1, генплан ===== */
  const s3=new Sheet(w,1,'Gen plan',OX,OY,NAME,59.4,42),box=[OX+2,OY+.5,OX+58.9,OY+41.5],tb=[OX+s3.tb[0],OY+s3.tb[1],OX+s3.tb[2],OY+s3.tb[3]];
  const lb=(a,b,B)=>{let t0=0,t1=1;const dx=b[0]-a[0],dy=b[1]-a[1];for(const[p,e]of[[-dx,a[0]-B[0]],[dx,B[2]-a[0]],[-dy,a[1]-B[1]],[dy,B[3]-a[1]]]){if(Math.abs(p)<1e-12){if(e<0)return null}else{const k=e/p;p<0?t0=Math.max(t0,k):t1=Math.min(t1,k)}}return t0<t1?[t0,t1]:null};
  const add=(pts,l,lt)=>{let cur=[];const out=[];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],g=lb(a,b,box);let sg=[];if(g){const t=lb(a,b,tb);sg=t?[[g[0],t[0]],[t[1],g[1]]].filter(z=>z[1]-z[0]>1e-9):[g]}
      for(const[u,v]of sg){const A=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],B=[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v],z=cur[cur.length-1];if(z&&Math.hypot(z[0]-A[0],z[1]-A[1])<1e-6)cur.push(B);else{if(cur.length>1)out.push(cur);cur=[A,B]}}}
    if(cur.length>1)out.push(cur);for(const o of out)w.poly(o,l,false,lt)};
  const inBox=(x,y)=>x>box[0]&&x<box[2]&&y>box[1]&&y<box[3]&&!(tb[0]-1<x&&y<tb[3]+.3);
  const occ=[],free=(x0,y0,x1,y1)=>inBox(x0-.3,y0-.3)&&inBox(x1+.3,y1+.3)&&!occ.some(o=>o[0]>x0-.8&&o[0]<x1+.8&&o[1]>y0-.8&&o[1]<y1+.8);
  // свободное место для подписи: сначала обычное, потом по кругу дальше
  const spot=(c,dx,dy,w,h)=>{for(let k=0;k<60;k++){const n=Math.ceil(k/2)*.9,o=[dx+(k%2?1:-1)*(k>24?n/3:0),dy+(k>24?(dy<0?-1:1)*(k-24)*.3:(dy<0?-1:1)*k*.35)];if(free(c[0]+o[0],c[1]+o[1],c[0]+o[0]+w,c[1]+o[1]+h))return o}return[dx,dy]};
  const T=(t,x,y,h=.25,rot=0,layer='YAZI',al='MIDDLE_CENTER')=>{occ.push([x,y]);if(inBox(x,y)&&y<box[3]-.35)w.text(t,x,y,{h,rot,layer,al,style:'YAZI'})};
  const ang=v=>{let a=Math.atan2(v[1],v[0])/D2;return a>90.01?a-180:a<=-90.01?a+180:a};
  const UP=[-PU[0],-PU[1]],e0=plan&&plan['end'+inK],U=e0?e0.u:UP,NP=[UP[1],-UP[0]],Nn=[U[1],-U[0]],dt=NP[0]*Nn[0]+NP[1]*Nn[1],oh=Math.max(0,OH),S0=[C0[0]+UP[0]*oh,C0[1]+UP[1]*oh];
  const along0=e0&&Math.abs(dt)<=.3, bent=dt>.3, nm=[NP[0]+Nn[0],NP[1]+Nn[1]],qn=nm[0]*Nn[0]+nm[1]*Nn[1],NM=[nm[0]/qn,nm[1]/qn],TK=bent?Math.sqrt((1-dt)/(1+dt)):0;
  const ed=(s,o)=>{let b,n;if(s<oh||!bent){b=[C0[0]+UP[0]*s,C0[1]+UP[1]*s];n=NP}else{b=[S0[0]+U[0]*(s-oh),S0[1]+U[1]*(s-oh)];n=Nn}if(bent&&Math.abs(s-oh)<=Math.abs(o)*TK+1e-6){b=S0;n=NM}return[b[0]+n[0]*o,b[1]+n[1]*o]};
  const lat=p=>{const g=bent?[S0,U]:[C0,UP],x=p[0]-g[0][0],y=p[1]-g[0][1];return[x*g[1][0]+y*g[1][1],Math.abs(x*g[1][1]-y*g[1][0])]}, onNew=(p,m)=>{const[a,b]=lat(p);return a>-1.2&&b<m};
  if(hasP)for(const e of E){                             // переносим план, старый кювет на входе заменяем новым
    if(!e.pts||!['_0','Line','Plan_Layihe_Xetti'].includes(e.layer)&&!/^(Yol_|Plan_Layihe)/.test(e.layer))continue;
    if(!e.pts.some(p=>p[0]>box[0]&&p[0]<box[2]&&p[1]>box[1]&&p[1]<box[3])&&e.pts.length<3)continue;
    if(e.layer==='Line'&&e0&&!along0&&onNew(e.pts[0],2.9)&&onNew(e.pts[e.pts.length-1],2.9))continue;
    if(e0&&!along0&&e.t==='LWPOLYLINE'&&e.layer==='_0'&&Math.hypot(e.pts[0][0]-S0[0],e.pts[0][1]-S0[1])<1.95)continue;
    add(e.pts,{Line:'YAMAC',Plan_Layihe_Xetti:'BORU_OX'}[e.layer]||'SAHE_PLAN',e.layer==='Plan_Layihe_Xetti'?'DASHDOT':'')}
  const zb=s=>zbot(Math.max(0,s)),bt=(s,g)=>(b2+(s<=DL+1e-6?MK:1.5)*(edge(s)-g*.008-zb(s)))*g;
  if(!along0)for(const g of[1,-1]){add([0,oh,20].map(s=>ed(s,b2*g)),'KUVET_YENI');add([0,...(oh>0&&oh<DL?[oh]:[]),DL].map(s=>ed(s,bt(s,g))),LIN?'BETON':'YAMAC');add([ed(DL,b2*g),...[DL+.001,20].map(s=>ed(s,bt(s,g)))],'YAMAC');
    for(let i=1;i<40;i++){const s=i*.5;if(Math.abs(s-oh)<.3)continue;add([ed(s,bt(s,g)),i%2?ed(s,(bt(s,g)+b2*g)/2):ed(s,b2*g)],'YAMAC')}}
  const aU=Math.atan2(U[1],U[0])/D2,rt=ang([Math.cos((aU-90)*D2),Math.sin((aU-90)*D2)]);
  // дно кювета на выходе: у трубы новая отметка, дальше плавно до первой старой отметки ниже неё
  const eo=plan&&plan['end'+outK],ou=eo&&(eo.i<0?[-eo.u[0],-eo.u[1]]:eo.u),along=e=>{const x=e.x-C1[0],y=e.y-C1[1];return[x*ou[0]+y*ou[1],Math.abs(x*ou[1]-y*ou[0])]},DT=ou?E.filter(e=>e.text&&e.layer==='Yol_Ox_Text'&&/^\d+\.\d{3}$/.test(e.text)).map(e=>({e,a:along(e),v:+e.text})).filter(q=>q.a[1]<2&&q.a[0]>-.6&&q.a[0]<25).sort((a,b)=>a.a[0]-b.a[0]):[],
    s0=(DT.find(q=>Math.abs(q.v-oldO)<.0006)||{a:[0]}).a[0],dn0=DT.find(q=>q.a[0]>s0&&q.v<ZR),
    outT=e=>{const q=DT.find(q=>q.e===e);if(!q||q.v<=ZR||q.v>oldO+.0006||ZR>=oldO)return null;return fx(dn0?ZR-(ZR-dn0.v)*(q.a[0]-s0)/(dn0.a[0]-s0):ZR,3)};
  if(hasP)for(const e of E)if(e.text&&e.layer==='Yol_Ox_Text'){if(e0&&!along0&&onNew([e.x,e.y],3))continue;{const u=e.x-C0[0],v=e.y-C0[1];if(u*PU[0]+v*PU[1]>-.6&&u*PU[0]+v*PU[1]<LEN+.6&&Math.abs(u*PU[1]-v*PU[0])<.95)continue}const g=outT(e);T(g||e.text,e.x,e.y,.17,e.rot,g?'KUVET_YENI':'YAZI','MIDDLE_LEFT')}
  if(!along0)for(let i=0;i<16;i++){const s=.5+i;let p=ed(s,0);T(fx(zb(s),3),...p,.17,rt,s<=DL?'KUVET_YENI':'YAZI');for(const g of[1,-1]){p=ed(s,bt(s,g)+(g>0?.05:-.72));T(fx(edge(s)-g*.008,3),...p,.17,rt,'YAZI','MIDDLE_LEFT')}}
  if(hasP&&e0&&!along0){                                          // расстояние от кювета до покрытия соседней дороги
    const s=oh+.3;let best=null;for(const g of[1,-1]){const a=ed(s,bt(s,g)),b=ed(s,bt(s,g)+g*8);for(const e of E)if(e.pts&&e.layer==='_0'&&e.t!=='ARC'&&!(e.t==='LWPOLYLINE'&&Math.hypot(e.pts[0][0]-S0[0],e.pts[0][1]-S0[1])<4))for(let i=1;i<e.pts.length;i++){const t=hit(a,b,e.pts[i-1],e.pts[i]);if(t&&t>.5/8&&(!best||t<best.t))best={t,a,b}}}
    if(best){const a=best.a,b=[a[0]+(best.b[0]-a[0])*best.t,a[1]+(best.b[1]-a[1])*best.t];w.dim(b,a,a,ang([a[0]-b[0],a[1]-b[1]]),'M100_sm',100)}}
  if(!along0)add([ed(DL,bt(DL,1)),ed(DL,bt(DL,-1))],LIN?'BETON':'YAMAC');
  const t=hasP?plan.t:[1,0],tn=[-t[1],t[0]],ct=hasP?plan.c:[C0[0]-PU[0]*XL,C0[1]-PU[1]*XL],st=d.station,ax=(s,o)=>[ct[0]+t[0]*(s-st)+tn[0]*o,ct[1]+t[1]*(s-st)+tn[1]*o],ta=Math.atan2(t[1],t[0])/D2;
  if(!hasP){add([ax(st-25,0),ax(st+25,0)],'BORU_OX','DASHDOT');for(const[o,l]of[[sg0*hL,'KONTUR'],[-sg0*hR,'KONTUR'],[sg0*brL,'YOL'],[-sg0*brR,'YOL'],[-sg0*toe,'KUVET_YENI'],[-sg0*toe2,'KUVET_YENI']])add([ax(st-25,o),ax(st+25,o)],l)}
  for(let s=Math.max(0,Math.floor(st/10)*10-20);s<=st+30;s+=10)if(hasP){add([ax(s,1.5),ax(s,-1.5)],'PIKET');T(String(s),...ax(s+.25,1),.7,ta-90)}
  const pn=[-PU[1],PU[0]],pp=(a,o)=>[C0[0]+PU[0]*a+pn[0]*o,C0[1]+PU[1]*a+pn[1]*o],L_=LEN,tx=toe-XR;
  add([pp(-.8,0),pp(L_+.8,0)],'BORU_OX','DASHDOT');for(const o of[RI,-RI,RO,-RO])add([pp(0,o),pp(L_,o)],'BORU','DASHED');for(const o of[HJ,-HJ])add([pp(.3,o),pp(L_-.3,o)],'BETON','DASHED');
  for(const a of[0,L_-.3])add([pp(a,-HW),pp(a+.3,-HW),pp(a+.3,HW),pp(a,HW),pp(a,-HW)],'BETON');
  for(const o of[1,-1]){if(lonO&&offO>XR+.3){const f=offO-XR,q=b2+1.5*(zoR-ZR);add([pp(L_,b2*o),pp(L_+f,b2*o)],'KUVET_YENI');add([pp(L_-.3,HW*o),pp(L_,q*o),pp(L_+f,q*o)],'YAMAC');for(let s=.5,i=0;s<f;s+=.5,i++)add([pp(L_+s,q*o),pp(L_+s,(i%2?b2:(q+b2)/2)*o)],'YAMAC');continue}
    add([pp(L_-.3,HW*o),pp(L_,WR*o),pp(L_+tx,b2*o)],'YAMAC');add([pp(L_,b2*o),pp(L_+tx,b2*o)],'KUVET_YENI')}
  if(along0){const sh=(brL+(d['m0'+inK]??d['m'+inK])*(bzL-oldI))+XL;for(const o of[1,-1]){add([pp(.3,HW*o),pp(0,WR*o),pp(-sh,b2*o)],'YAMAC');add([pp(0,b2*o),pp(-sh,b2*o)],'KUVET_YENI')}}
  else for(const g of[1,-1]){const e=ed(0,bt(0,g)),a=pp(.3,HW),b=pp(.3,-HW);add([e,Math.hypot(a[0]-e[0],a[1]-e[1])<Math.hypot(b[0]-e[0],b[1]-e[1])?a:b],'YAMAC')}
  w.circle(C0,.13,'BORU');w.circle(C1,.13,'BORU');const rel=p=>[p[0]-OX,p[1]-OY];
  if(hasP){const a=rel(C0),b=rel(C1);const pos=(c,z,north)=>{const q=c===C0?a:b,o=spot(c,north?-10.15:12.45,north?3.75:-5.53,3.1,1.35);occ.push([c[0]+o[0]+1,c[1]+o[1]+.7],[c[0]+o[0]+2.2,c[1]+o[1]+.7]);coord(s3,q,q[0]+o[0],q[1]+o[1],c,z,north?'L':'R')};pos(C0,ZL,a[1]>=b[1]);pos(C1,ZR,b[1]>a[1])}
  const sd=pn[0]>0?1:-1,mp=rel(pp(7.5,RO*sd));s3.lead([mp,[mp[0]+6.5,mp[1]+6.2]],NAME,{L:5.4});
  const fa=pp(5,-1.3),fb=pp(8,-1.3);add([fa,fb],'SU');w.poly([fb,[fb[0]-PU[0]*.5+pn[0]*.13,fb[1]-PU[1]*.5+pn[1]*.13],[fb[0]-PU[0]*.5-pn[0]*.13,fb[1]-PU[1]*.5-pn[1]*.13]],'SU',true);
  {const a=pp(6.5,-1.75);T(`i=${fx(I,3)}`,...a,.25,ang(PU))}
  {const a=rel(along0?pp(-.3,.2):ed(3,bt(3,1)));const o=along0?spot([a[0]+OX,a[1]+OY],2.5,-4.5,6.6,.4):[2.5,1.5];s3.lead([a,[a[0]+o[0],a[1]+o[1]]],`Dərinləşdirilən kanal${LIN?`, beton üzlük h=${Math.round(TC*100)}sm`:''}, ${IT}`,{L:8.4})}
  if(hasP){const nx=54.5,ny=35.5;s3.line([nx,ny],[nx,ny+3.4],'KONTUR');s3.poly([[nx,ny+3.9],[nx-.35,ny+2.7],[nx,ny+3],[nx+.35,ny+2.7]],'KONTUR',true);s3.text('Ş',nx,ny+4,.5)}
  s3.title_('Gen plan  M 1:100',45,40.3,.4);{const a=rel(ax(st+15.9,.15));s3.text('Yolun oxu',a[0],a[1],.25,'BOTTOM_CENTER',ang(t))}

  /* ===== лист 4 ===== */
  const s4=Sh(4,'Hidroizolyasiya konstruksiyası',2);s4.title_('Sürtmə hidroizolyasiyası (miqyassız)',21.5,27.4,.4);
  s4.rect(13.5,20.2,28,23.4,'BETON');for(const y of[23.6,23.8,24])s4.line([13.5,y],[28,y],y===23.6?'KONTUR':'NAZIK');for(const x of[13.5,28])s4.line([x,19.9],[x,24.4]);
  w.hatch([[[13.5,20.2],[28,20.2],[28,23.4],[13.5,23.4]].map(p=>s4.p(...p))],'ANSI31',.12,'NAZIK',8);
  for(const[a,b,n,rr]of[[[27.2,21.5],[28.8,20.4],'1',1],[[27.2,23.5],[28.8,22.4],'2',1],[[14.3,23.6],[12.9,22.6],'3',0],[[27.2,23.9],[28.8,24.9],'4',1],[[27,23.7],[28.8,24.9],'4',1]]){const k=rr?1:-1;s4.poly([a,b,[b[0]+k,b[1]]],'NAZIK');if(a[0]!==27)s4.text(n,b[0]+.5*k,b[1]+.07,.35,'BOTTOM_CENTER',0,'YAZI')}
  s4.notes(['1. Beton köynək','2. Hazırlıq qatı','3. Bitumla astarlama','4. Bitum mastikası, 2 qat, qalınlığı 3.0+0.5 mm'],3.2,25.6,9.2,.27);
  const k2=2.35,Eo=(x,z)=>[27+x*k2,11.9+z*k2];
  s4.box(Eo(-TP,-HB),Eo(0,HP),'BETON');s4.box(Eo(-TP-.3,-HB-.1),Eo(.3,-HB),'CINQIL');s4.gbox(Eo(-TP-.3,-HB-.1),Eo(.3,-HB),.0015);s4.gbox(Eo(-5.2,-GT),Eo(-TP,-JB),.0025);
  for(const[z,l]of[[-JB,'BETON'],[JT,'BETON'],[-GT,'CINQIL']])s4.poly([Eo(-5.2,z),Eo(-TP,z)],l);for(const z of[-WT,0,DN,OT])s4.line(Eo(-5.2,z),Eo(0,z),'BORU');
  s4.line(Eo(-5.2,-.8),Eo(-5.2,1.6),'NAZIK','DASHED');s4.line(Eo(-5.4,RI),Eo(.6,RI),'BORU_OX','DASHDOT');
  const xe=x=>Math.max(-5.2,x-XR),sf=[[-5.2,(XR-5.2<hR?eR:bzR)-ZR],...(hR-XR>-5.2?[[hR-XR,eR-ZR],[hR-XR,eR+curb-ZR]]:[]),[xe(brR),bzR-ZR],[-TP,slR(xi1)-ZR]];const zm4=2.3;for(const g of below(sf,zm4))s4.poly(g.map(p=>Eo(...p)),'YOL');if(hR-XR>-5.2&&eR-ZR<zm4)s4.line(Eo(hR-XR,eR-ZR),Eo(hR-XR,eR-PAV-ZR),'YOL');
  const pv4=low(XR-4.9)-ZR<zm4&&XR-4.9<XBR;if(pv4)s4.poly([-5.2,...(hR-XR>-5.2?[hR-XR]:[]),XBR-XR].map(x=>Eo(x,low(x+XR)-ZR)),'YOL_ALTI');
  if(pv4)s4.lead([Eo(-4.9,low(XR-4.9)-ZR),[13.4,16.3]],'Yol geyiminin altı',{al:'BOTTOM_RIGHT',L:3.4});s4.lead([Eo(-4.9,-(JB+GT)/2),[13.4,9.6]],'Çınqıl yaxud qırmadaş hazırlığı, h=30sm',{al:'BOTTOM_RIGHT',L:6.6});s4.line(Eo(0,0),Eo(2.6,0),'KUVET_YENI');
  const o=.05;s4.poly([Eo(-5.2,JT+o),Eo(-TP-o,JT+o),Eo(-TP-o,HP)],'YOL',false,'DASHED');s4.poly([Eo(-TP-o,-JB),Eo(-TP-o,-HB)],'YOL',false,'DASHED');s4.poly([Eo(o,-HB),Eo(o,0)],'YOL',false,'DASHED');
  s4.poly([Eo(-2.6,JT+.05),[23.2,18],[17.6,18]],'NAZIK');s4.line([23.2,18],Eo(-TP-o,JT+.22));s4.text('Sürtmə hidroizolyasiyası',20.4,18.08,.28);
  s4.notes(['Qeydlər:','1. Hidroizolyasiya beton köynəyin üstünə və yanlarına, portal divarın torpaqla təmasda olan səthlərinə 2 qat çəkilir.','2. Portal divarın yuxarı küncləri düzdür (faskasız).',`3. Hidroizolyasiyanın sahəsi: beton köynək ${fx(V.izB)} m², portal divarlar ${fx(V.izH)} m².`],3.2,6.6,18,.25);

  /* ===== лист 5, портал ===== */
  const s5=Sh(5,'Portal divar',3,59.4,42),AX=23.5,W4=HW*4,A4=W4-.2,V5=32.1-(HP-1.13)*2.5,nz=K.full.length+K.rows.length-1,tH=`${K.vx.length-1}x200=${(K.vx.length-1)*200}`,tV=`${nz}x200=${nz*200}`;d_=(...a)=>s5.dim(...a);
  const front=(x0,y0)=>{const F=(x,z)=>[x0+x*4,y0+z*4];s5.box(F(-HW,-HB),F(HW,HP),'BETON');const c=F(0,RI);axes(s5,c,RO*4+.23);return[F,c]}, sideS=(x0,y0)=>{const G=(x,z)=>[x0+x*4,y0+z*4];s5.box(G(-.15,-HB),G(.15,HP),'BETON');return G};
  s5.title_('KƏSİK A-A  M 1:25',AX,40.3);[F,c]=front(AX,V5);d_(F(-HW,HP),F(HW,HP),F(0,HP+.19),0,M);
  for(const[a,b]of[[-HB,-WT],[-WT,0],[0,DN],[DN,OT],[OT,HP]]){if(Math.abs(b-a)<.07){const z=a<0?a:b;s5.line(F(-HW-.28,z),F(0,z),'OLCU')}else d_(F(-HW,a),F(-HW,b),F(-HW-.25,0),90,M)}
  s5.ya(mm(WT),F(-HW-.37,-WT),.25,'MIDDLE_RIGHT');s5.ya(mm(WT),F(-HW-.37,OT),.25,'MIDDLE_RIGHT');
  d_(F(HW,-HB),F(HW,0),F(HW+.25,0),90,M);d_(F(HW,0),F(HW,HP),F(HW+.25,0),90,M);d_(F(HW,-HB),F(HW,HP),F(HW+.47,0),90,M);dia(s5,c);
  s5.title_('KƏSİK B-B  M 1:25',9.5,40.3);let G=sideS(9.5,V5);for(const z of[-WT,0,DN,OT])s5.line(G(-.15,z),G(.15,z),'BORU');
  d_(G(-.15,HP),G(.15,HP),G(0,HP+.19),0,M);d_(G(-.15,-HB),G(-.15,0),G(-.4,0),90,M);d_(G(-.15,0),G(-.15,HP),G(-.4,0),90,M);d_(G(-.15,-HB),G(-.15,HP),G(-.65,0),90,M);for(const[a,b]of[[-HB,-WT],[0,DN],[OT,HP]])d_(G(.15,a),G(.15,b),G(.42,0),90,M);
  const vmark=(s,x,y,t,dx,dy)=>{s.line([x-.35,y-.9],[x+.35,y-.9],'KONTUR');s.line([x,y],[x,y-.5]);s.poly([[x,y-.9],[x-.13,y-.5],[x+.13,y-.5]],'NAZIK',true);s.text(t,x+dx,y+dy,.35)};
  vmark(s5,AX-4.9,39,'C',-.45,-.3);vmark(s5,AX+5.3,39,'C',-.45,-.3);for(const y of[38.35,27.2-(HP-1.13)*2.5]){s5.secmark(AX,y,'B','L')}for(const y of[38.35,27.2-(HP-1.13)*2.5])s5.secmark(8.6,y,'A','R');
  s5.title_('KƏSİK C-C  M 1:25',AX,26.1);s5.rect(AX-W4,23.5,AX+W4,24.7,'BETON');d_([AX-W4,24.7],[AX+W4,24.7],[0,25.2],0,M);d_([AX+W4,23.5],[AX+W4,24.7],[AX+W4+.6,0],90,M);
  s5.title_('KƏSİK A-A  M 1:25 (armatur)',AX,22.1);const cy5=14.2;[F,c]=front(AX,cy5);s5.circ(c,K.RG*4,'ARM_3');
  const{vx,bz,tz}=K,hA=HW-.05;
  for(const x of vx)if(Math.abs(x)<K.cutR){s5.line(F(x,bz),F(x,bz+K.LA/1000),'ARM_1');s5.line(F(x,OT+.09),F(x,tz),'ARM_2')}else s5.line(F(x,bz),F(x,tz),'ARM_1');
  for(const x of vx)s5.line([F(x,0)[0]+.06,F(x,tz)[1]],[F(x,0)[0]+.06,F(x,tz-.5)[1]],'ARM_2');for(const z of K.full)s5.line(F(-hA,z),F(hA,z),'ARM_4');
  const zz=K.rows.map(q=>q.z).reverse();for(const z of zz){const h=Math.sqrt(Math.max(0,K.RG**2-(z-RI)**2));s5.line(F(-hA,z),F(-h,z),'ARM_4');s5.line(F(h,z),F(hA,z),'ARM_4')}for(let i=0;i<4;i++)s5.line(F(-hA,tz-.15*i),F(hA,tz-.15*i),'KONTUR');
  d_(F(-HW,HP),F(-hA,HP),F(0,HP+.07),0,M);d_(F(-hA,HP),F(hA,HP),F(0,HP+.07),0,M,tH);d_(F(hA,HP),F(HW,HP),F(0,HP+.07),0,M);d_(F(-HW,-HB),F(HW,-HB),F(0,-HB-.17),0,M);
  const bb=F(-HW-.22,0),zl=bz+.2*nz;d_(F(-HW,-HB),F(-HW,bz),bb,90,M);d_(F(-HW,bz),F(-HW,zl),bb,90,M,tV);d_(F(-HW,zl),F(-HW,tz-.45),bb,90,M);d_(F(-HW,tz-.45),F(-HW,tz),bb,90,M,'3x150');d_(F(-HW,tz),F(-HW,HP),bb,90,M);d_(F(-HW,-HB),F(-HW,HP),F(-HW-.42,0),90,M);
  const mk=(s,a,b,n,sp,rr=1)=>{s.poly([a,b,[b[0]+1.5*rr,b[1]]],'NAZIK');s.text(n,b[0]+.75*rr,b[1]+.06,.28);s.text(sp,b[0]+.75*rr,b[1]-.34,.24)};
  {const L=[[F(hA-.2,tz),'3','add.150'],[F(hA-.13,tz-.23),'2','add.200'],[F(hA,RI+.2),'1','add.200'],...K.rows.map(q=>[F(hA-.15,q.z),q.n,'add.200']),[F(vx.filter(x=>x>.05&&x<K.cutR)[0],-.55),'1a','add.200'],[F(hA-.1,bz+.2),'4','add.200']];L.forEach(([a,n,sp],i)=>mk(s5,a,[AX+W4+.9,L.length===8?[19.5,18.3,17.1,16,14.9,13.8,12.6,11.3][i]:19.5-i*8.2/(L.length-1)],n,sp))}
  mk(s5,[c[0]-.93*K.RG/.33,c[1]-.93*K.RG/.33],[AX-W4-2.6,12.9],'5','Ø'+mm(2*K.RG),-1);mk(s5,F(vx[1],bz+.4),[AX-W4-2.6,11.4],'6','add.400',-1);for(const x of vx.filter((_,i)=>i%2&&i<vx.length-1-(vx.length%2?0:1)))for(const z of[bz,bz+.4,bz+.8])s5.circ(F(x,z),.07,'ARM_2');
  s5.title_('KƏSİK B-B  M 1:25 (armatur)',9.5,22.1);G=sideS(9.5,cy5);for(const g of[-1,1])s5.poly([G(.05*g,bz),G(.1*g,bz),G(.1*g,tz),G(.05*g,tz)],'ARM_1');s5.box(G(-.09,tz-.5),G(.09,tz-.02),'ARM_2');
  for(const z of K.full.concat(zz))for(const g of[-1,1])s5.circ(G(.085*g,z+.01),.05,'ARM_4');for(let i=0;i<4;i++)for(const g of[-1,1])s5.circ(G(.075*g,tz-.15*i-.02),.05,'KONTUR');for(const z of[bz,bz+.4,bz+.8])s5.line(G(-.1,z+.03),G(.1,z+.03),'ARM_2');
  mk(s5,G(.075,tz-.02),[11.4,19.5],'3','add.150');mk(s5,G(.09,tz-.33),[11.4,17.6],'2','add.200');mk(s5,G(.1,0),[11.4,14],'1','add.200');for(const[z,n,y]of[...K.rows.map((q,i)=>[q.z,q.n,16.9-1.1*i]),[bz+.6,'4',12.4]])mk(s5,G(-.085,z),[7.4,y],n,'add.200',-1);mk(s5,G(.1,bz+.43),[11.4,11.6],'6','add.400');d_(G(-.15,-HB),G(.15,-HB),G(0,-HB-.17),0,M);
  s5.title_('KƏSİK C-C  M 1:25 (armatur)',AX,7.9);const y5=6;s5.rect(AX-W4,y5-.6,AX+W4,y5+.6,'BETON');s5.rect(AX-A4,y5-.4,AX+A4,y5+.4,'ARM_4');for(const x of vx){for(const y of[-.4,.4])s5.circ([AX+x*4,y5+y*.85],.06,'ARM_1');s5.line([AX+x*4+.08,y5-.4],[AX+x*4+.08,y5+.4],'ARM_2')}
  d_([AX-W4,y5-.6],[AX-A4,y5-.6],[0,y5-1.1],0,M);d_([AX-A4,y5-.6],[AX+A4,y5-.6],[0,y5-1.1],0,M,tH);d_([AX+A4,y5-.6],[AX+W4,y5-.6],[0,y5-1.1],0,M);d_([AX-W4,y5-.6],[AX+W4,y5-.6],[0,y5-1.75],0,M);d_([AX+W4,y5-.6],[AX+W4,y5-.4],[AX+W4+.5,0],90,M);d_([AX-W4,y5-.4],[AX-W4,y5+.4],[AX-W4-.5,0],90,M);d_([AX+W4,y5+.4],[AX+W4,y5+.6],[AX+W4+.5,0],90,M);
  const{POS}=K,SK=Object.fromEntries(Object.entries(K.SK).map(([a,b])=>[a,String(b)]));
  s5.title_('Detallar cədvəli',34.6,39.4);const t5=30.6,y9=38.9;s5.line([t5,y9],[t5+8,y9],'KONTUR');s5.text('Möv.',t5+.5,y9-.5,.26,'MIDDLE_CENTER');s5.text('Eskizlər',t5+4.5,y9-.5,.26,'MIDDLE_CENTER');s5.line([t5,y9-1],[t5+8,y9-1]);
  POS.forEach(([n],i)=>{const y=y9-1-1.9*i,x=t5+4.5,l={1:'ARM_1','1a':'ARM_1',2:'ARM_2',3:'KONTUR',5:'ARM_3',6:'ARM_2'}[n]||'ARM_4';s5.line([t5,y-1.9],[t5+8,y-1.9]);s5.text(n,t5+.5,y-.95,.28,'MIDDLE_CENTER');
    const tt=(t,dx,dy,al)=>s5.text(t,x+dx,y+dy,.25,al);
    if(SK[n]){s5.poly([[x-1.2,y-.75],[x-1.2,y-1.35],[x+1.2,y-1.35],[x+1.2,y-.75]],l);tt(SK[n],0,-1.1);tt('100',-1.3,-1.1,'MIDDLE_RIGHT');tt('100',1.3,-1.1,'MIDDLE_LEFT')}
    else if(n==='2'){s5.rect(x-1.2,y-1.35,x+1.2,y-.6,l);s5.line([x-1.2,y-1.05],[x-.9,y-1.2],l);s5.line([x-.9,y-1.35],[x-1.05,y-1.05],l);tt('500',0,-.52);tt('200',1.3,-1,'MIDDLE_LEFT');tt('200',-1.3,-1,'MIDDLE_RIGHT');tt('100+100',0,-1.72)}
    else if(n==='5'){s5.circ([x,y-.95],.62,l);tt('Ø'+mm(2*K.RG),0,-.95,'MIDDLE_CENTER');tt('üst-üstə 180',.9,-.95,'MIDDLE_LEFT')}
    else{s5.poly([[x-.8,y-.8],[x-1.2,y-.8],[x-1.2,y-1.1],[x+1.2,y-1.1],[x+1.2,y-.8],[x+.8,y-.8]],l);tt('200',0,-1.5);tt('100',-1.3,-1,'MIDDLE_RIGHT');tt('100',1.3,-1,'MIDDLE_LEFT')}});
  s5.rect(t5,y9-1-1.9*POS.length,t5+8,y9);s5.line([t5+1,y9],[t5+1,y9-1-1.9*POS.length]);
  const table=(s,x,y,cols,rows,hh,rh,head)=>{const X=[x];for(const a of cols)X.push(X[X.length-1]+a);const Y=[y,y-hh];for(const _ of rows)Y.push(Y[Y.length-1]-rh);const n=Y.length-1,m=X.length-1;s.rect(X[0],Y[n],X[m],Y[0]);for(const a of X.slice(1,-1))s.line([a,Y[0]],[a,Y[n]]);for(const a of Y.slice(1,-1))s.line([X[0],a],[X[m],a]);
    head.forEach((t,i)=>{const L=t.split('|');L.forEach((u,k)=>s.text(u,(X[i]+X[i+1])/2,(Y[0]+Y[1])/2+(L.length-1)*.2-k*.4,.25,'MIDDLE_CENTER'))});rows.forEach((g,j)=>g.forEach((t,i)=>{if(t)s.text(t,(X[i]+X[i+1])/2,(Y[j+1]+Y[j+2])/2,.25,'MIDDLE_CENTER')}))};
  const r2=v=>Math.round((v+1e-9)*100)/100;let tot=0;const rows=[['','','Portal divarın armaturlanması','','',''],['','','Detallar','','','']];for(const[n,l,k]of POS){const a=r2(l/1000*R8),b=r2(a*k);tot+=b;rows.push([n,'',`Ø8 A-III ГОСТ 5781-82   L=${l}mm`,String(k),c2(a),c2(b)])}
  rows.push(['','','Materiallar','','',''],['','','Beton B20; F200; W6','','',c2(V.conH/2)+' m³'],['','Armatur sinfi A-III','25Г2С ГОСТ 5781-82','','',c2(tot)+' kq']);
  const hd=['Mövqey','Elementin adı','Təsviri','Sayı','1 ədədin|çəkisi, kq','Ümumi|çəkisi, kq'];s5.title_('Elementlərin təsnifatı (1 portal üçün)',49.2,39.4);table(s5,40,38.9,[1.5,4.1,7.2,1.3,2,2.4],rows,1.3,.8,hd);
  const steel=(s,x,y,name,val)=>{const wd=[4.6,3.6,1.9,1.9,1.9];s.title_('Bir element üçün polad sərfi cədvəli, kq',x+6.95,y+.45);const X=[x];for(const a of wd)X.push(X[X.length-1]+a);const g=[0,1,2,3,4,5].map(i=>y-.7*i).concat(y-4.4),l=(a,b,c,e)=>s.line([X[a],g[b]],[X[c],g[e]]);
    s.rect(X[0],g[6],X[5],g[0]);l(0,5,5,5);l(1,0,1,6);l(4,0,4,6);l(1,1,4,1);for(const i of[2,3,4])l(1,i,3,i);l(3,1,3,6);l(2,4,2,6);
    const m=(t,a,b,i,j=i+1)=>s.text(t,(X[a]+X[b])/2,(g[i]+g[j])/2,.25,'MIDDLE_CENTER');m('Elementin markası',0,1,0,5);m('Armatur məmulatı',1,4,0);m('Armaturun sinfi',1,3,1);m('A-III',1,3,2);m('ГОСТ 5781-82',1,3,3);m('Ø 8',1,2,4);m('Cəmi',2,3,4);m('Cəmi',3,4,1,5);m('Ümumi',4,5,1,4);s.text('sərf',(X[4]+X[5])/2,(g[1]+g[4])/2-.4,.25,'MIDDLE_CENTER');m(name,0,1,5);for(const a of[1,2,3,4])m(val,a,a+1,5)};
  steel(s5,42.5,21.6,'Portal divar',c2(tot));s5.notes(['Qeydlər:','1. Ölçülər "mm" ilə verilir.',...GN,...NR],30.9,16.9,27.5,.25);

  /* ===== лист 6, кожух ===== */
  const s6=Sh(6,'Beton köynək',4);cx=8.2;cy=22;d_=(...a)=>s6.dim(...a);s6.title_('KƏSİK C-C  M 1:25',cx,27.6);s6.box(D(-HJ,-HJ),D(HJ,HJ),'BETON');s6.circ([cx,cy],RI*4);s6.circ([cx,cy],RO*4);s6.line(D(-RO-.08,0),D(RO+.08,0),'BORU_OX','DASHDOT');s6.line(D(0,-RO-.08),D(0,RO+.08),'BORU_OX','DASHDOT');
  const ka=K.ka,kc=ka-.015,zk=K.zs[K.zs.length-1],LX=K.even?[[-HJ,-ka],[-ka,ka,`${K.kx}x200`],[ka,HJ]]:[[-HJ,-ka],[-ka,-K.mx],[-K.mx,K.mx,`${K.kx}x200`],[K.mx,ka],[ka,HJ]];s6.poly([D(-ka,-RO),D(-ka,ka),D(ka,ka),D(ka,-RO)],'ARM_4');s6.line(D(-HJ,-RO),D(HJ,-RO),'NAZIK','DASHED');for(const x of[-kc,...K.inX,kc])s6.circ(D(x,kc),.06,'KONTUR');for(const z of K.zs)for(const g of[-1,1])s6.circ(D(kc*g,z),.06,'KONTUR');
  for(const[a,b,tt]of LX)d_(D(a,HJ),D(b,HJ),D(0,HJ+.14),0,M,tt||'<>');d_(D(-HJ,HJ),D(HJ,HJ),D(0,HJ+.31),0,M);
  d_(D(-HJ,-HJ),D(-HJ,-RO),D(-HJ-.36,0),90,M);for(const[a,b]of[[-RO,zk],[zk,ka],[ka,HJ]])d_(D(-HJ,a),D(-HJ,b),D(-HJ-.18,0),90,M,a===zk?`${K.zs.length}x200`:'<>');d_(D(-HJ,-RO),D(-HJ,HJ),D(-HJ-.36,0),90,M);d_(D(-HJ,-HJ),D(-HJ,HJ),D(-HJ-.54,0),90,M);dia(s6,[cx,cy]);
  mk(s6,D(ka,.12),[cx+2.9,22.9],'1','add.200');mk(s6,D(kc,zk),[cx+2.9,21],'2','add.200');vmark(s6,cx-4.9,26.9,'A',.35,-.35);vmark(s6,cx+3.9,26.9,'A',.35,-.35);
  s6.title_('Detallar cədvəli',18.1,26.7);s6.rect(14.2,21,22,26.3);s6.line([14.2,25.3],[22,25.3]);s6.line([15.2,21],[15.2,26.3]);s6.text('Möv.',14.7,25.8,.25,'MIDDLE_CENTER');s6.text('Eskizlər',18.6,25.8,.25,'MIDDLE_CENTER');s6.text('1',14.7,23.2,.28,'MIDDLE_CENTER');
  s6.poly([[17.3,21.6],[17.3,24.3],[17.42,24.42],[19.88,24.42],[20,24.3],[20,21.6]],'ARM_4');s6.text(mm(K.S1),18.65,24.5);s6.text(mm(K.S2),17.15,23,.25,'MIDDLE_RIGHT');s6.text(mm(K.S2),20.15,23,.25,'MIDDLE_LEFT');s6.text('50',17.1,24.55);s6.text('50',20.2,24.55);
  s6.title_('KƏSİK A-A  M 1:25',12.5,18.9);const ya=14.9,xl=5.2,xr=20,gx=12.5,a0=6.4,a1=18.8;s6.rect(xl,ya-W4,a0,ya+W4,'BETON');s6.rect(a1,ya-W4,xr,ya+W4,'BETON');
  for(const[lo,hi]of[[a0,gx-.15],[gx+.15,a1]]){for(const z of[-HJ,HJ])s6.line([lo,ya+z*4],[hi,ya+z*4],'BETON');for(const z of[-ka,...K.inX,ka])s6.line([Math.max(lo,a0+.2),ya+z*4],[Math.min(hi,a1-.2),ya+z*4],'KONTUR')}
  for(const g of[-.15,.15])s6.poly([[gx+g,ya-HJ*4-.03],[gx+g,ya-.25],[gx+g-.2,ya-.1],[gx+g+.2,ya+.1],[gx+g,ya+.25],[gx+g,ya+HJ*4+.03]],'NAZIK');
  const s_1=[...Array(7)].map((_,i)=>a0+.28+.8*i),s_2=[...Array(7)].map((_,i)=>a1-.28-.8*i);for(const x of[...s_1,...s_2])if(x<gx-.2||x>gx+.2)s6.line([x,ya-ka*4],[x,ya+ka*4],'ARM_4');
  const n1=Math.round((LB-.1)/.2)+1,rem=(LB-(n1-1)*.2)/2*1000,yd=ya-W4-.6,yk=ya-ka*4,yw=ya-W4;
  d_([xl,yw],[a0,yw],[0,yd],0,M);d_([a0,yw],[s_1[0],yk],[0,yd],0,M,String(Math.round(rem)));d_([s_1[0],yk],[s_2[0],yk],[0,yd],0,M,`${n1-1}x200=${(n1-1)*200}`);d_([s_2[0],yk],[a1,yw],[0,yd],0,M,String(Math.round(rem)));d_([a1,yw],[xr,yw],[0,yd],0,M);d_([a0,yw],[a1,yw],[0,yw-1.3],0,M,mm(LB));d_([xl,yw],[xr,yw],[0,yw-2],0,M,mm(LEN));
  for(const[a,b,tt]of LX)d_([xr,ya+a*4],[xr,ya+b*4],[xr+.7,0],90,M,tt||'<>');d_([xr,ya-HJ*4],[xr,ya+HJ*4],[xr+1.35,0],90,M);d_([xr,ya-W4],[xr,ya+W4],[xr+2,0],90,M);
  mk(s6,[s_1[3],ya+1.2],[4.4,ya+1.2],'1','add.200',-1);mk(s6,[17.4,ya+ka*4],[17.4,18.4],'2',`Ø8, ${K.NL} əd.`,W4>3.2?-1:1);s6.secmark(14.6,ya+HJ*4+.68,'C','R');s6.secmark(14.6,ya-HJ*4-.68,'C','R');
  const m1=r2(K.ST*R8),m2=r2((LB-.1+.272)*R8),ts=r2(r2(m1*n1)+r2(m2*K.NL));s6.title_('Elementlərin təsnifatı',32.3,26.7);
  table(s6,23.6,26.3,[1.4,3.5,7.2,1.1,1.8,2.4],[['','','Monolit dəmir-beton köynək','','',''],['','','Detallar','','',''],['1','',`Ø8 A-III ГОСТ 5781-82   L=${mm(K.ST)}mm`,String(n1),c2(m1),c2(r2(m1*n1))],['2','',`Ø8 A-III ГОСТ 5781-82 L=${mm(LB-.1)}+272mm`,String(K.NL),c2(m2),c2(r2(m2*K.NL))],['','','Materiallar','','',''],['','','Beton B20; F200; W6','','',c2(V.conB)+' m³'],['','Armatur sinfi A-III','25Г2С ГОСТ 5781-82','','',c2(ts)+' kq']],1.3,.8,hd);
  steel(s6,25.2,17.2,'D/beton köynək',c2(ts));s6.notes(['Qeydlər:','1. Ölçülər "mm" ilə verilir.',...GN.slice(0,5),'7. Qəliblər beton 70% möhkəmliyini aldıqdan sonra sökülür (СНиП 3.03.01-87).',...NR],2.6,8.9,19.9,.24);

  /* ===== лист 8, объёмы (последний) ===== */
  const s7=Sh(8,'Həcm cədvəli, xəndəyin kəsiyi',6);s7.title_(`Plastik SN8 borusu ${DTX} iş həcmləri cədvəli`,21.3,27.6);
  const Wc=1.95,nc=13,xq=21.3-Wc*nc/2,yt=[26.9,26.1,25.1,22.5,22,21.2],X=[...Array(nc+1)].map((_,i)=>xq+Wc*i),m=(a,b)=>(a+b)/2;d_=(...a)=>s7.dim(...a);
  s7.rect(xq,yt[5],X[nc],yt[0]);for(const y of[yt[1],yt[3],yt[4]])s7.line([xq,y],[X[nc],y]);for(let i=1;i<nc;i++)s7.line([X[i],yt[5]],[X[i],{6:yt[0],2:yt[2],10:yt[2]}[i]||yt[1]]);s7.line([X[1],yt[2]],[X[3],yt[2]]);s7.line([X[9],yt[2]],[X[11],yt[2]]);
  const ct8=(t,x,y,h=.25)=>s7.text(t,x,y,h,'MIDDLE_CENTER');ct8('Borunun başlığı (2 portal)',m(X[0],X[6]),m(yt[0],yt[1]),.28);ct8('Borunun gövdəsi',m(X[6],X[13]),m(yt[0],yt[1]),.28);ct8('Portal divar',X[2],m(yt[1],yt[2]));ct8('Beton köynək,',X[10],m(yt[1],yt[2])+.18);ct8('özüllə birlikdə',X[10],m(yt[1],yt[2])-.2);
  const f1=v=>fx(Math.round(v*10)/10);
  [['Xəndəyin|qazılması','m³',f1(V.excH)],['Beton|B20, F200, W6','m³',fx(V.conH)],['Armatur A-III','kq',fx(V.stH)],['Çınqıl yaxud|qırmadaş|hazırlığı','m³',fx(V.grH)],['Sürtmə|hidroizolyasiyası','m²',fx(V.izH)],['Xəndəyin|doldurulması','m³',f1(V.fillH)],['Plastik SN8|borusunun uzunluğu','m',fx(LEN)],['Sürtmə|hidroizolyasiyası','m²',fx(V.izB)],['Xəndəyin|qazılması','m³',f1(V.excB)],['Beton|B20, F200, W6','m³',fx(V.conB)],['Armatur A-III','kq',fx(ts)],['Çınqıl yaxud|qırmadaş|hazırlığı','m³',fx(V.grB)],['Xəndəyin|doldurulması','m³',f1(V.fillB)]].forEach(([tt,u,v],i)=>{const tp=[1,2,9,10].includes(i)?yt[2]:yt[1],L=tt.split('|'),x=m(X[i],X[i+1]);L.forEach((a,k)=>s7.text(a,x+(k-(L.length-1)/2)*.42,m(tp,yt[3]),.25,'MIDDLE_CENTER',90,'YAZI_I',a.length>16?.85:.95));ct8(u,x,m(yt[3],yt[4]));ct8(v,x,m(yt[4],yt[5]),.27)});
  const zr=low(0),zi=inv(0),zg=gr(0),btm=zi-GT,Hh=Math.max(0,zg-btm),hb=J/2+d.work,tt=hb+mt*Hh,zj=zi+JT,zrv=zr-zg<.8,zt=Math.max(zg,zj,zrv?zr:0);
  {const k7=tt<=3.1&&(zt-zi)*2<=8.6?2:1,cy=Math.min(11.9,17.1-(zt-zi)*k7),cx=Math.max(10.6,7.4+tt*k7),D=(x,z)=>[cx+x*k7,cy+(z-zi)*k7],M5=k7===2?'M50_sm':'M100_sm';
  s7.title_(`Xəndəyin kəsiyi, yolun oxu üzrə  M 1:${100/k7}`,cx,18.7);{
    const u=1/k7,wd=tt+2.1*u;s7.poly([D(-wd,zg),D(-tt,zg),D(-hb,btm),D(hb,btm),D(tt,zg),D(tt+1.3*u,zg)],'KONTUR');for(let i=0;i<5;i++)s7.line(D(-tt-(.35+i*.35)*u,zg),D(-tt-(.6+i*.35)*u,zg-.25*u),'TORPAQ');
    s7.box(D(-HG,btm),D(HG,zi-JB),'CINQIL');s7.gbox(D(-HG,btm),D(HG,zi-JB),.002);s7.box(D(-HJ,zi-JB),D(HJ,zj),'BETON');s7.circ(D(0,zi+RI),RI*k7);s7.circ(D(0,zi+RI),RO*k7);s7.line(D(0,btm-.2*u),D(0,zt+.5*u),'BORU_OX','DASHDOT');
    const zp=Math.min(zr,zg),tp=hb+mt*(zp-btm),xl=-tt-.55*u;if(zrv)s7.line(D(xl-4.3*u,zr),D(tp,zr),'YOL_ALTI');
    const cut=zp>zj?[D(HJ,zj),D(HJ,zi-JB)]:[D(HJ,zp),D(HJ,zi-JB)],ring=[D(-tp,zp),D(-hb,btm),D(-HG,btm),D(-HG,zi-JB),D(-HJ,zi-JB)];
    const mir=P=>P.map(([x,y])=>[2*cx-x,y]),left=[...ring,mir([cut[0]])[0]],hz=P=>w.hatch([P.map(p=>s7.p(...p))],'ANSI31',.18,'TORPAQ',42);
    if(zp>zj)hz([...ring,mir([cut[0]])[0],cut[0],...mir(ring).reverse()]);else{hz(left);hz(mir(left))}
    // подписи уровней слева: над своей линией, а если сверху тесно, то под ней
    const Lv=[[zg,fx(zg)],...(zrv?[[zr,`Yol geyiminin altı ${fx(zr,3)}`]]:[]),[zi,fx(zi,3)],[btm,fx(btm)]].sort((a,b)=>b[0]-a[0]);
    Lv.forEach(([z,tx],i)=>{const upOk=i===0||(Lv[i-1][0]-z)*k7>.42,dnOk=i===Lv.length-1||(z-Lv[i+1][0])*k7>.8,y=D(0,z)[1];const x=cx+xl*k7-(upOk||dnOk?0:4.5);s7.ya(tx,[x,upOk?y+.06:y-.06],.25,upOk?'BOTTOM_RIGHT':'TOP_RIGHT')});
    s7.line(D(xl-1.3*u,zi),D(-RO,zi),'NAZIK','DASHED');s7.line(D(xl-1.3*u,btm),D(-hb,btm),'NAZIK','DASHED');
    // уклон стенки: вдоль неё, в самом большом промежутке между уровнями
    {const z=Lv.map(v=>v[0]).filter(v=>v<=zg+1e-6),g=z.slice(1).map((v,i)=>[z[i]-v,(z[i]+v)/2]).sort((a,b)=>b[0]-a[0])[0],an=mt>0?180-Math.atan(1/mt)/D2:90,x=-(hb+mt*(g[1]-btm)),r_=an*D2;s7.ya(mt>0?`1:${mt}`:'şaquli',[D(x,0)[0]-.24*Math.abs(Math.sin(r_)),D(0,g[1])[1]-.24*Math.abs(Math.cos(r_))],.25,'MIDDLE_CENTER',an>90?an-180:an)}
    const b1=D(0,btm-.7*u);d_(D(-hb,btm),D(-HJ,btm),b1,0,M5);d_(D(-HJ,btm),D(HJ,btm),b1,0,M5);d_(D(HJ,btm),D(hb,btm),b1,0,M5);d_(D(-hb,btm),D(hb,btm),D(0,btm-1.36*u),0,M5);if(tt>hb+.01)d_(D(-tt,zg),D(tt,zg),D(0,zt+.6*u),0,M5);
    for(const[a,b]of[[btm,zi-JB],[zi-JB,zj],...(zg-zj>.1?[[zj,zg]]:[])])d_(D(tt,a),D(tt,b),D(tt+1*u,0),90,M5);d_(D(tt,btm),D(tt,zg),D(tt+1.9*u,0),90,M5);
    s7.lead([D((HJ+hb)/2,Math.min(zp-.12,zi+.6)),[Math.max(18.3,cx+tt*k7+2.3),16.9]],'Geri doldurma, qat-qat sıxlaşdırmaqla',{L:5.6})}}
  s7.rect(xq,19.85,X[nc],20.55);for(const i of[4,7,10])s7.line([X[i],19.85],[X[i],20.55]);for(const[a,b,x]of[[0,4,`${Kin} kanal${LIN?'ın beton üzlüyü':''}, L=${+DL.toFixed(2)} m`],[4,7,`Qazma ${fx(V.kq,1)} m³`],[7,10,`Beton B20 ${fx(V.kb)} m³`],[10,13,`Çınqıl ${fx(V.kg)} m³`]])ct8(x,m(X[a],X[b]),20.2,.26);
  s7.notes(['Qeydlər:',`1. Ölçülər "sm" ilə, yüksəkliklər "m" ilə verilir. Qrunt ${SOILAZ[d.soil]}.`,d.soil==='own'?`2. Xəndəyin yamacları 1:${mt} qəbul edilib.`:`2. Xəndəyin yamacları СНиП 12-04-2002 üzrə ${SOILG[d.soil]} üçün, ${r.depth<=1.5?1.5:r.depth<=3?3:5} m-ə qədər dərinlikdə, ${mt>0?'1:'+mt:'şaquli'} qəbul edilib.`,`3. Beton köynəyin hər iki tərəfində ${Math.round(d.work*100)} sm iş sahəsi nəzərdə tutulub.`,'4. Qazma mövcud torpaq səthindən hesablanıb. Doldurma yol geyiminin altına qədərdir.',`5. ${Kin} kanalın qazması mövcud torpaqdan (ilk ${fx(Math.max(0,OH))} m) və layihə kanalından hesablanıb. Yol geyimi daxil deyil.`,`6. Portal divarın altında çınqıl hazırlığı divardan hər tərəfə 30 sm çıxır: ${fx(WP+.6)} x 0.90 x 0.10 m.`],22.8,15.4,17.5,.26);

  /* ===== лист 7, кювет ===== */
  const s8=Sh(7,LIN?`${Kin} kanalın beton üzlüyü`:`${Kin} kanalın dərinləşdirilməsi`,5),rM=Math.hypot(1,MK);d_=(a,b,c,g=0,st=M,t)=>s8.dim(a,b,c,g,st,t||(K8===4?'<>':String(Math.round(Math.abs(g?b[1]-a[1]:b[0]-a[0])/K8*1000))));
  const hh0=edge(0)-ZL,hh1=edge(DL)-zbot(DL),sl=Math.atan(1/MK)/D2,cB=[13.1,18.5],cF=[33.2,19.6],LT=5.4;let e;
  const xT=Math.max(1.6,b2+MK*.55+(TC+TG)*rM+.35), eO_=h=>b2+h*MK, endL=k=>LIN?cB[0]+Math.max(xT*k+LT,(eO_(hh0)+.68)*k):cB[0]+(eO_(hh0)+.68)*k;
  // у каждого сечения самый крупный масштаб, при котором оно с размерами помещается и не мешает соседнему
  const fB=k=>cB[0]-(eO_(hh0)+.68)*k>2.3&&cB[1]+hh0*k+1.05<27, fF=(k,g)=>cF[0]+(eO_(hh1)+.68)*k<41.2&&cF[1]+hh1*k+1.05<27&&cF[0]-(eO_(hh1)+.68)*k-.3>endL(g);
  const KB=[4,2,1].find(k=>fB(k)&&[4,2,1].some(f=>fF(f,k)))||1,KF=[4,2,1].find(k=>fF(k,KB))||1;let K8=KB,u8=1/K8;
  const lined=(cx,cy,h)=>{const G=(x,z)=>[cx+x*K8,cy+z*K8],prof=t=>{const b=b2+t*(rM-MK),H=h+t;return[G(-b-H*MK,h),G(-b,-t),G(b,-t),G(b+H*MK,h)]},a=prof(0),e=b2+h*MK;
    if(LIN){const b=prof(TC),c=prof(TC+TG);s8.poly([...a,...[...b].reverse()],'BETON',true);if(TG>0){s8.poly([b[0],...c,b[3]],'CINQIL');s8.grav([b[0],...c,b[3],b[2],b[1]],.002)}w.hatch([[...a,...[...b].reverse()].map(p=>s8.p(...p))],'ANSI31',.1,'NAZIK',7,30)}else s8.poly(a,'KUVET_YENI');
    const ew=LIN?(TC+TG)*rM+.02:0;for(const g of[-1,1]){s8.line(G(g*(e+ew),h),G(g*(e+.68),h),'TORPAQ');if(g>0)for(let i=0;i<3;i++){const x=e+.35+i*.13;s8.line(G(x,h),G(x-.09,h-.09),'TORPAQ')}}return[G,e]};
  s8.title_(`GÖRÜNÜŞ B-B (giriş)${LIN?', üzlənmiş kanal':''}  M 1:${100/K8}`,13.1,27.3);[G,e]=lined(...cB,hh0);s8.box(G(-HW,-HB),G(HW,HP),'BETON','DASHED');s8.box(G(-HWG,-HB-.1),G(HWG,-HB),'CINQIL');s8.gbox(G(-HWG,-HB-.1),G(HWG,-HB),.002);{const c=G(0,RI),x=RI*K8+.35;s8.circ(c,RI*K8);s8.circ(c,RO*K8);s8.line([c[0]-x,c[1]],[c[0]+x,c[1]],'BORU_OX','DASHDOT');s8.line([c[0],c[1]-x],[c[0],c[1]+x],'BORU_OX','DASHDOT');s8.ya(`dib ${fx(ZL,3)}`,[c[0],c[1]+x+.1],.24)}
  d_(G(-e,hh0),G(e,hh0),G(0,hh0+.64*u8),0,M);d_(G(-b2,0),G(b2,0),G(0,-(TC+TG)-1.2*u8),0,M);d_(G(-e,0),G(-e,hh0),G(-e-.48,0),90,M);d_(G(HW,-HB),G(HW,0),G(HW+.6,0),90,M);
  for(const g of[-1,1]){const s=Math.min(.82,hh0*.55);s8.ya(`1:${MK}`,G(g*(b2+s*MK),s+.64*u8),.28,'MIDDLE_CENTER',g*sl)}
  if(LIN){const z1=Math.min(.93,.75*hh0),z2=Math.min(.45,.35*hh0),y1=cB[1]+.55*K8,y2=Math.min(cB[1]+.18*K8,y1-.6),xx=cB[0]+xT*K8;s8.lead([G(b2+MK*z1+TC/2*rM,z1),[xx,y1]],`Beton üzlük B20 F200 W6, h=${Math.round(TC*100)}sm`,{L:5.3});if(TG>0)s8.lead([G(b2+MK*z2+(TC+TG/2)*rM,z2),[xx,y2]],`Çınqıl yaxud qırmadaş, h=${Math.round(TG*100)}sm`,{L:5.3})}s8.lead([G(-HW,-.6),G(-HW-.8,-.75)],'Portal divar',{al:'BOTTOM_RIGHT',L:2.1});
  K8=KF;u8=1/K8;s8.title_(`KƏSİK F-F (${LIN?'üzlüyün':'dərinləşmənin'} sonu)  M 1:${100/K8}`,33.2,27.3);[G,e]=lined(...cF,hh1);d_(G(-e,hh1),G(e,hh1),G(0,hh1+.64*u8),0,M);d_(G(-b2,0),G(b2,0),G(0,-(TC+TG)-.7*u8),0,M);d_(G(-e,0),G(-e,hh1),G(-e-.48,0),90,M);for(const g of[-1,1]){const s=Math.min(1.2*u8,.5*hh1);s8.ya(`1:${MK}`,G(g*(b2+s*MK),s+.6*u8),.28,'MIDDLE_CENTER',g*sl)}s8.ya(fx(zbot(DL),3),[cF[0],cF[1]+(K8===4?.16:K8===2?.45:-TC-TG-1.1)],.24);
  const Dm=Math.max(10,DL+2),hxs=20/Dm,xr8=37,zT=Math.max(edge(0),edge(Dm),ZL+HP)-base+(Math.min(edge(DL)-zold(DL),edge(Dm)-zold(Dm))<.65?.4:0),kv=zT<=2.35?1:zT<=4.7?.5:.25,Pp=(s,z)=>[xr8-s*hxs,10.35+(z-base)*kv];s8.title_(`Kanalın uzununa profili  M üf. 1:${Math.round(100/hxs)}, şaq. 1:${100/kv}`,21.5,13);
  const oh8=Math.max(0,OH);if(oh8>0)s8.line(Pp(0,edge(0)),Pp(oh8,edge(oh8)),'YOL');s8.line(Pp(oh8,edge(oh8)),Pp(Dm,edge(Dm)),'YOL');s8.line(Pp(oh8,zold(oh8)),Pp(Dm,zold(Dm)),'NAZIK','DASHED');
  s8.line(Pp(0,ZL),Pp(DL,ZL+DI*DL),'KUVET_YENI');if(LIN){s8.line(Pp(0,ZL-TC),Pp(DL,ZL+DI*DL-TC),'BETON');s8.line(Pp(0,ZL-TC-TG),Pp(DL,ZL+DI*DL-TC-TG),'CINQIL');if(TG>0)s8.grav([Pp(0,ZL-TC),Pp(DL,ZL+DI*DL-TC),Pp(DL,ZL+DI*DL-TC-TG),Pp(0,ZL-TC-TG)],.0008)}
  s8.rect(...Pp(0,ZL-.25),xr8+.3,Pp(0,ZL+HP)[1],'BETON');// подпись над дном, а в мелком кювете над бровкой, чтобы линия её не перечеркнула
  const lab=(y,x)=>{const s=(xr8-x)/hxs,z=Pp(0,Math.max(edge(s),edge(0)))[1];return z-y<.6&&z>y-.2?z+.14:y+.14},yl=lab(Math.max(Pp(0,zold(DL))[1],Pp(DL,zbot(DL))[1],Pp(0,ZL)[1]),xr8-5),yo=lab(Pp(Dm*.75,zold(Dm*.75))[1],xr8-15);s8.ya(`${LIN?`beton üzlük ${fx(DL)} m, `:''}${IT}`,[xr8-3,yl],.25,'BOTTOM_RIGHT');s8.arrow(xr8-2.7,yl+.13,1.1);s8.ya(`i=${fx(Math.abs(d.ditchI)/100,3)}`,[xr8-15,yo]);
  let qq=[xr8-13,yo+.13];if(d.ditchI<0)s8.arrow(qq[0]-1.2,qq[1],1.2);else if(d.ditchI>0)s8.line(qq,[qq[0]-.9,qq[1]],'SU');if(d.ditchI>0)s8.poly([[qq[0]-1.2,qq[1]],[qq[0]-.9,qq[1]+.09],[qq[0]-.9,qq[1]-.09]],'SU',true);
  const ys=[0,1,2,3,4].map(i=>9.85-.75*i);s8.rect(2.7,ys[4],xr8+1,ys[0]);for(const y of ys.slice(1,4))s8.line([2.7,y],[xr8+1,y]);s8.line([8,ys[0]],[8,ys[4]]);['Yeni dib, m','Layihə dibi, m','Dərinləşdirmə, m','Borudan məsafə, m'].forEach((t,i)=>s8.text(t,2.85,(ys[i]+ys[i+1])/2,.25,'MIDDLE_LEFT'));
  const col=[];for(const s of[0,Dm,DL,+oh8.toFixed(2),1,2])if(s<=Dm&&col.every(c=>Math.abs(c-s)*hxs>1.45))col.push(s);for(const s of col){const x=Pp(s,0)[0],a=zbot(s),b=zold(s),nb=s<OH-.001;[fx(a,3),nb?'yoxdur':fx(b,3),nb?'yeni':b-a>.004?fx(b-a):'0.00',fx(s)].forEach((t,i)=>s8.ya(t,[x,(ys[i]+ys[i+1])/2],.25,'MIDDLE_CENTER'))}
  const nt=['1. Ölçülər "mm" ilə, yüksəkliklər "m" ilə verilir.'];if(LIN)nt.push(`2. Üzlük monolit betondur: B20, F200, W6, qalınlıq ${Math.round(TC*100)} sm, altında ${Math.round(TG*100)} sm çınqıl yaxud qırmadaş.`,'3. Üzlüklə portal divar arasında eni 2 sm tikiş qoyulur və bitum mastikası ilə doldurulur.');
  nt.push(`${nt.length+1}. Yamac 1:${MK}${LIN?', üzlük kanalın bütün hündürlüyünə çəkilir':''}, uzunluq ${+DL.toFixed(2)} m, sonra kanal 1:1.5 yamacla davam edir.${OH>0?` İlk ${fx(OH)} m yeni kanaldır, köhnə kanalın başı ilə portalı birləşdirir.`:''}`);nt.push(`${nt.length+1}. Dibin mailliyi boruya doğru ${IT}.${d.ditchI>0?` ${+DL.toFixed(2)} m-dən sonra kanal borudan əks istiqamətə axır (i=${fx(d.ditchI/100,3)}).`:''}`);nt.push(`${nt.length+1}. Yamac və qalınlıqlar qəbul edilib, hesabla yoxlanmayıb.`);
  s8.notes(['Qeydlər:',...nt],2.6,6.55,18.9,.24);

  /* ===== оглавление, самый первый лист ===== */
  const sT=new Sheet(w,0,'İşçi cizgilərin cədvəli',OX-50,OY,NAME),C=[4.4,5.65,8,33.15,36.1,37.85,39.7],yT=23.4,hT=1.8,rT=.96;
  const LST=['GEN PLAN','ÜMUMİ GÖRÜNÜŞ','FASADLAR VƏ KƏSİKLƏR','HİDROİZOLYASİYA KONSTRUKSİYASI','MONOLİT D/BETON PORTAL DİVAR, ARMATURLANMASI','BETON KÖYNƏK, ARMATURLANMASI',(sg0>0?'SOL':'SAĞ')+(LIN?' KANALIN BETON ÜZLÜYÜ':' KANALIN DƏRİNLƏŞDİRİLMƏSİ'),'İŞ HƏCMLƏRİ CƏDVƏLİ, XƏNDƏYİN KƏSİYİ'];
  const yB=yT-hT-rT*(LST.length+1),yH=yT-hT/2,cT=i=>(C[i]+C[i+1])/2,tT=(t,x,y,h=.3,al='MIDDLE_CENTER')=>sT.text(t,x,y,h,al);
  sT.title_('İŞÇİ CİZGİLƏRİN CƏDVƏLİ',22.05,25.2,.5);sT.rect(C[0],yB,C[6],yT);
  for(let i=1;i<6;i++)sT.line([C[i],yB],[C[i],i===5?yT-hT:yT],'KONTUR');for(let i=0;i<=LST.length;i++)sT.line([C[0],yT-hT-rT*i],[C[6],yT-hT-rT*i],'KONTUR');
  tT('№',cT(0),yH);tT('Layihənin',cT(1),yH+.25,.27);tT('sıra sayı',cT(1),yH-.25,.27);tT(`PLASTİK QOFRALI BORU SN8 Ø${mm(DN)}mm, BETON KÖYNƏK h=20sm`,cT(2),yH,.35);tT('VƏRƏQ №',cT(3),yH);tT('REVİZİYALAR №',(C[4]+C[6])/2,yH);
  LST.forEach((t,k)=>{const y=yT-hT-rT*(k+1.5);for(const i of[0,1,3])tT(String(k+1),cT(i),y);tT(t,C[2]+.35,y,.3,'MIDDLE_LEFT');tT('R.00',cT(4),y)});
  tT('TƏDRİS ÇERTYOJU, TİKİNTİ ÜÇÜN DEYİL',22.05,yB-1.3,.35);

  /* ===== вкладки: порядок здесь по номерам 9000NN в шаблоне, он не совпадает с номерами листов ===== */
  const vp=[sT,s1,s2,s3,s4,s5,s6,s8,s7].flatMap((s,i)=>[[`${900000.25+i}`,String(s.ox+s.W/2)],[`${910000.25+i}`,String(s.oy+s.H/2)]]);
  return w.save([...vp,['900099.25',String((sT.ox+s7.ox+s7.W)/2)],['910099.25',String(OY+21)]]);
}
function hit(a,b,c,d){const x=(b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0]);if(Math.abs(x)<1e-9)return 0;const t=((c[0]-a[0])*(d[1]-c[1])-(c[1]-a[1])*(d[0]-c[0]))/x,u=((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/x;return t>0&&t<=1&&u>=0&&u<=1?t:0}
window.WORKS.find(w=>w.id==='rabota-1').build=build;
}

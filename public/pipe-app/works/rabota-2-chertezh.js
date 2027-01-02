/* Работа 2: комплект из 8 листов и оглавление в DXF для труб Т1-Т8 с оголовками О1-О5. Размеры берёт из расчёта (rabota-2-raschet.js).
   Ось x вдоль трубы, вход в минусе; u от лицевой грани портала наружу; z от лотка. Масштаб k: единиц листа на метр (1 = 1:100, 4 = 1:25). */
{
/* пикет: 12340 -> 12+340 */
const PKT=v=>{const[a,b]=String(Math.round(v%1000*100)/100).split('.');return`${Math.floor(v/1000)}+${a.padStart(3,'0')}${b?'.'+b:''}`};window.PKT=PKT;
const fx=(v,n=2)=>(+v).toFixed(n),mm=v=>String(Math.round(v*1000)),cm=v=>String(Math.round(v*1000)/10),D2=Math.PI/180,LAT=t=>String(t).replace(/Т/g,'T').replace(/О/g,'O'),SCL=k=>`M 1:${Math.round(100/k)}`;
const SOILAZ={clay:'gil',loam:'gillicə',sandy:'qumluca',sand:'qum və çınqıl',loess:'lös',fill:'təzə tökmə qrunt',own:'layihə üzrə'};
const BAZ={c:'Çınqıl-qum qarışığı yastıq',m:'Monolit beton özül B20',b:'Yığma lekal bloklar',p:'D/beton plitələr, h=20sm'};
/* листы шаблона: номер вида и начало имени вкладки */
const resize=(tpl,sizes)=>{const L=tpl.replace(/\r/g,'').split('\n');
  for(const[i,[W,H]]of Object.entries(sizes)){const m=L.findIndex(l=>l.trim()===`90000${i}.25`);let a=m;while(L[a].trim()!=='AcDbViewport')a--;const w=String(W*10)+'.0',h=String(Math.round(H*10))+'.0';
    for(let j=a+1;j<m+60&&L[j].trim()!=='0';j+=2){const c=L[j].trim();if(j>m+2&&c==='0')break;if(c==='10')L[j+1]=fx(W*5,1);else if(c==='20')L[j+1]=fx(H*5,2);else if(c==='40')L[j+1]=w;else if(c==='41')L[j+1]=h;else if(c==='45'){L[j+1]=String(H);break}}}
  const pre={9:'9_',1:'2_',2:'3_',3:'1_',4:'4_',5:'5_',6:'6_',7:'7_',8:'8_',0:'0_'};
  for(const[i,[W,H]]of Object.entries(sizes)){let n=-1;for(let j=0;j<L.length-1;j++)if(L[j].trim()==='AcDbLayout'&&L[j+2].startsWith(pre[i])){n=j;break}let a=n;while(L[a].trim()!=='AcDbPlotSettings')a--;
    for(let j=a+1;j<n-1;j+=2){const c=L[j].trim();if(c==='4')L[j+1]=`ezdxf_(${fx(W*10)}_x_${fx(H*10)}_MM)`;else if(c==='44')L[j+1]=W*10+'.0';else if(c==='45')L[j+1]=Math.round(H*10)+'.0'}
    for(let j=n+1;j<n+20;j+=2){const c=L[j].trim();if(c==='11')L[j+1]=W*10+'.0';else if(c==='21')L[j+1]=Math.round(H*10)+'.0'}}
  return L.join('\n')};

function build(d,r,tpl,src={}){
  const Sheet=window.SHEET,{S,hd,XL,XR,ZL,ZR,LEN,I,inv,gr,GR,half:[hL,hR],ed:[eL,eR],br:[brL,brR],bz:[bzL,bzR],m:[mL,mR],ax,PAV,low,XBL,XBR,slL,slR,bL,bR,H,seg,sects,LU,B0,B1,mt,V,cam}=r,{wt,OD,RO,RI,top,base,flat,hf,hh,sec,foot,small}=S,DI=S.d;
  const A3=[42,29.7],A2=[59.4,42],A1=[84.1,59.4],DT=`d=${fx(DI,DI%1&&DI*10%1?2:1)}m`,NAME=`D/beton boru ${DT}, ${d.station<1000?d.station+' m':PKT(d.station)}`,hwM=Math.max(hd[0].hw,hd[1].hw),cM=Math.max(hd[0].c,hd[1].c),same=hd[0].id===hd[1].id;
  const S84=S.DOC.startsWith('1484'),SER=S84?'layihə 1484, buraxılış 0-2':`seriya 3.501.1-144, buraxılış ${flat?'0-2':'0-4'}`,rb=flat?wt+.01:wt,tz=base==='c'?-rb:-wt-.02,AR=S.S4?['A-I','A-II']:['A-I','A-III'];
  const RNG=`Halqa ${S.mk}, ${DT}, δ=${cm(wt)}sm`,BS=base==='c'?`Çınqıl-qum yastıq, h=${cm(hf-rb)}sm`:base==='m'?'Monolit beton özül B20':base==='b'?`Lekal blok ${sec.BM}`:'D/beton plitələr, h=20sm';
  const plan=src.plan||null,E0=src.E||[],hasP=!!plan;

  /* размеры листов */
  const pick=(L,f)=>L.find(f)||L[L.length-1];
  const dpM=Math.max(hd[0].pd,hd[1].pd),hy2=q=>Math.max(1.72/q,hwM+.3);
  const fit2=([W,H_],k)=>{const sd=Math.max(cM*k+2.9,4.7);return LEN*k+2*sd<=W-8.3&&6.9+2*hy2(k)*k+1.25+4.4+2.75+(dpM+.35)*k+Math.max((ax-ZR)*k+1.75,(hd[0].HP+1)*k)+.9<=H_-1.5};
  const[Z2,k2]=pick([[A3,1],[A2,1],[A1,1],[A2,.5],[A1,.5]],([a,k])=>fit2(a,k));
  const Z1=hasP?(LEN+2*cM+12<=42?A2:A1):(LEN+2*cM+12<=56?A2:A1);
  /* лист 5: один или два оголовка */
  const k5=(()=>{const h=Math.max(...hd.map(q=>q.HP+.62+(q.kind==='w'?q.HB:q.HB)+.35)),pw=2*(hwM+.25);if(same)return[4,2.5,2].find(k=>(h+pw)*k+6.6<=39.6)||2;return[2.5,2].find(k=>(2*h+.7+pw)*k+12<=56)||2})(),Z5=same?A2:A1;
  const SPEC=(()=>{const L=[];const put=b=>{const z=L.find(a=>a.m===b.m);z?z.n+=b.n:L.push({...b})};r.body.forEach(put);r.fnd.forEach(put);hd.forEach(h=>h.blocks.forEach(put));return L})(),Z7=SPEC.length>8?A2:A3;
  const WL=m=>{const W=window.DATA2.WING,q=W[m]||W[{СТ14:'СТК14',СТ15:'СТК15'}[m]];return q?(q.b?q.b[0]:q.g[0]):''};
  const kv=r.kv,KU=window.KUVET2,Z9=kv?(kv[0]&&kv[1]?A2:A3):null;if(kv)tpl=KU.addLayout(tpl);window.SHEET.N=kv?'9':'8';
  const w=new window.DXF.Writer(resize(tpl,{...(kv?{9:Z9}:{}),1:Z2,2:A3,3:Z1,4:A3,5:Z5,6:r.z6||A3,7:Z7,8:A3})),Z6=r.z6||A3;
  const PL_=hasP?plan.c:[0,0],dir=hasP?(()=>{const s=r.s;return[plan.dir[0]*s,plan.dir[1]*s]})():[1,0];
  const C0=hasP?[PL_[0]+dir[0]*XL,PL_[1]+dir[1]*XL]:null,C1=hasP?[PL_[0]+dir[0]*XR,PL_[1]+dir[1]*XR]:null;
  const OX=hasP?Math.round((C0[0]+C1[0])/2-(Z1[0]-19)/2-1):0,OY=hasP?Math.round((C0[1]+C1[1])/2-Z1[1]/2):0;
  const SZ=[Z2,A3,A3,Z5,Z6,Z7,A3,...(kv?[Z9]:[])],pos=[];{let x=Z1[0]+10;for(const z of SZ){pos.push([x,...z]);x+=z[0]+8}}
  const Sh=(n,t,i)=>new Sheet(w,n,t,OX+pos[i][0],OY,NAME,pos[i][1],pos[i][2]);
  const hat=(s,P_,sc=.1,a=0)=>w.hatch([P_.map(p=>s.p(...p))],'ANSI31',sc,'NAZIK',8,a);
  const DM=(s,k,u=mm)=>(a,b,bs,g=0,t)=>{const A=g*D2,L=Math.abs((b[0]-a[0])*Math.cos(A)+(b[1]-a[1])*Math.sin(A))/k;if(L<1e-4)return;s.dim(a,b,bs,g,k===4?'M25_mm':k===2?'M50_sm':'M100_sm',t||u(L))};
  const axes=(s,c,g)=>{s.line([c[0]-g,c[1]],[c[0]+g,c[1]],'BORU_OX','DASHDOT');s.line([c[0],c[1]-g],[c[0],c[1]+g],'BORU_OX','DASHDOT')};
  const arc=(R,a,b,n=36,cz=RI)=>[...Array(n+1)].map((_,i)=>{const t=a+(b-a)*i/n;return[R*Math.cos(t),cz+R*Math.sin(t)]});
  /* звено в поперечном сечении, E(y,z) */
  const outline=()=>flat?[[foot.a,foot.z0],...arc(RO,foot.th,Math.PI-foot.th,60),[-foot.a,foot.z0]]:arc(RO,-Math.PI/2,1.5*Math.PI,96).slice(0,-1);
  const ringSec=(s,E,k)=>{const o=outline().map(p=>E(...p)),q=arc(RI,-Math.PI/2,1.5*Math.PI,96).map(p=>E(...p)).reverse();if(flat)s.poly(o,'BETON',true);else s.circ(E(0,RI),RO*k,'BETON');s.circ(E(0,RI),RI*k,'BETON');w.hatch([[...o,o[0]],q].map(a=>a.map(p=>s.p(...p))),'ANSI31',k>=4?.12:.07,'NAZIK',8)};
  /* основание в поперечном сечении */
  const baseSec=(s,E,k)=>{const T=a=>a.map(p=>E(...p)),g=k>=4?.003:.0017;
    if(sec.grav){s.poly(T(sec.grav),'CINQIL',true);s.grav(T(sec.grav),g);return}
    s.poly(T(sec.stone),'CINQIL',true);s.grav(T(sec.stone),g*.6);
    if(base==='m'&&!flat){const b=S.bs/2,c=sec.found.length,a=RO+.02;/* откосы верха */}
    s.poly(T(sec.found),'BETON',true);hat(s,T(sec.found),k>=4?.1:.06,45);
    if(!flat){const a=Math.min(...sec.found.slice(3).map(p=>1e9)),P=sec.found;}
  };
  /* продольный разрез: тело основания от x0 до x1; P2(x,z) с отметкой от лотка */
  const bodyBase=(s,T,x0,x1,sc,cuts=[])=>{
    if(base==='c'){const q=T([[x0,-hh],[x1,-hh],[x1,tz],[x0,tz]]);s.grav(q,sc);s.line(q[0],q[1],'CINQIL');s.line(q[3],q[2],'CINQIL');return}
    const st=T([[x0,-hh],[x1,-hh],[x1,-hf],[x0,-hf]]);s.grav(st,sc*.7);s.line(st[0],st[1],'CINQIL')};
  const found1=(s,T,a,b,sc)=>{const q=T([[a,-hf],[b,-hf],[b,tz],[a,tz]]);s.poly(q,'BETON',true);hat(s,q,sc*.8,45)};
  const plates=c=>{let y=c.a;const Ls={'№42':2.01,'№43':1.5,'№44':1.25},t=c.f.reduce((a,f)=>a+Ls[f],0)+.01*(c.f.length-1);y+=(c.L-t)/2;return c.f.map(f=>{const o=[y,y+Ls[f]];y+=Ls[f]+.01;return o})};
  const bodyFound=(s,T,sc)=>{if(base==='c')return;for(const c of sects){if(base==='p')for(const[a,b]of plates(c))found1(s,T,a,b,sc);else found1(s,T,c.a,c.b,sc)}};

  /* ---------- оголовок ---------- */
  const WP=h=>{const{HB,HP}=h;return h.kind==='w'?[[-.3,-HB],[0,-HB],[0,HP-.25],[.05,HP-.25],[.05,HP-.05],[0,HP],[-.2,HP],[-.3,HP-.1]]:[[-.68,-HB],[0,-HB],[0,HP-.4],[.05,HP-.4],[.05,HP-.05],[0,HP],[-.2,HP],[-.35,HP-.15],[-.35,-HB+.3],[-.68,-HB+.3]]};
  const wallCut=h=>{const{HB,HP,d1}=h;return h.kind==='w'?[[[-.3,-HB],[0,-HB],[0,0],[-.15,0],[-.15,-wt-.01],[-.3,-wt-.01]],[[-.3,top+.01],[-.15,top+.01],[-.15,DI],[0,DI],[0,HP-.25],[.05,HP-.25],[.05,HP-.05],[0,HP],[-.2,HP],[-.3,HP-.1]]]
    :[[[-.68,-HB],[0,-HB],[0,0],[-.35,0],[-.35,-HB+.3],[-.68,-HB+.3]],[[-.35,d1],[0,d1],[0,HP-.4],[.05,HP-.4],[.05,HP-.05],[0,HP],[-.2,HP],[-.35,HP-.15]]]};
  // блок О4, О5: своя стенка tb, фаска hg.b, подъём hg.g
  const blk=h=>{const g=h.hg,b=g.b/1000,G=g.g/1000,tb=Math.round((h.HP-DI-G-g.f/1000)*1000)/1000;return{tb,b,G,zb:-tb-.01,up:[[-1.7,DI],[0,h.d1],[0,h.HP],[-.35,h.HP],[-.35-b,DI+G+tb],[-1.7,DI+tb]],dn:[[-1.7,0],[0,0],[0,-tb-.01],[-1.7,-tb-.01]]}};
  const scrP=h=>{const t=-h.HB+1.2;return[[-.7,-h.HB],[0,-h.HB],[0,t],[-.3,t],[-.3,-h.HB+.4],[-.7,-h.HB+.3]]};
  const pitX=h=>h.pl+.75*(h.HB-hh);                       // где яма оголовка выходит на дно котлована трубы
  /* полка у портала: верх стенки сзади tB, дальше прежний уровень до откоса; откос продолжен до звена у стенки (серия, 0-4 09, 0-4 10) */
  const tB=h=>h.kind==='b'?.35:.2;
  const tail=(h,b,m)=>{const zp=u=>h.cl&&u<.36+h.cl?h.d1+wt-(h.d1-DI)*Math.max(0,u-.36)/h.cl:h.kind==='b'&&u<1.7?h.d1+blk(h).tb-(h.d1-DI)*Math.max(0,u-.35)/1.35:top,o=[[b,h.HP]];for(let u=b;u>=h.tw-1e-9;u-=.01){const z=h.HP-(b-u)/m;if(z<zp(u))break;o[1]=[u,z]}return o.length>1?[o[0],o[1]]:null};
  const dots=(s,F,L,a,b)=>{if(!L)return;const A=F(L[0]),B=F(L[1]),l=Math.hypot(B[0]-A[0],B[1]-A[1]);if(l<.05)return;const u=[(B[0]-A[0])/l,(B[1]-A[1])/l];for(let t=0;t<l;t+=a+b)s.line([A[0]+u[0]*t,A[1]+u[1]*t],[A[0]+u[0]*Math.min(l,t+a),A[1]+u[1]*Math.min(l,t+a)],'YOL')};
  /* срезка старой насыпи у оголовка, вид сверху (r.cutF из расчёта): подошва откоса раструбом от конца крыла к старой подошве */
  const NT=[0,1].map(g=>{const h=hd[g],b=g?brR:brL,xf=g?XR:-XL,c=r.cutF[g],xs=xf-(g?bR:bL),WA=h.A/2;
    const xw=y=>{if(!h.wing)return xf;if(y<=WA)return xf;const A=h.wpt(0,.3),B=h.wpt(h.wing.A,.3);return y>=B[1]?xf+h.c:xf+Math.max(0,A[0]+(B[0]-A[0])*(y-A[1])/(B[1]-A[1]))};
    return{c,b,xf,xs,WA,in:(a,y,e=0)=>{y=Math.abs(y);if(!c||a<=b||a>c.t0+e)return false;if(y<WA)return true;if(y<c.hw)return a>xw(y);return y<c.hw+c.Ly&&a>c.xt(y)}}});
  /* откос у оголовка: полка, штрихи 1:1.5 над порталом, граница откоса; Q: координаты трубы -> лист */
  const planSl=(Q,ln,tx,ym=1e9)=>{for(const g of[0,1]){const q=g?1:-1,n=NT[g],c=n.c;ln(Q(q*n.xs,-n.WA),Q(q*n.xs,n.WA),'YAMAC');let i=0;for(let y=-n.WA+.11;y<n.WA;y+=.24,i++)ln(Q(q*n.b,y),Q(q*(i%2?n.xs:(n.b+n.xs)/2),y),'YAMAC');
    if(!c)continue;const ye=Math.min(ym,c.hw+c.Ly),x0=Math.min(c.xt(c.hw),n.xf+hd[g].c);for(const t of[1,-1]){const h=hd[g];if(h.wing){const A=h.wpt(0,.3),B=h.wpt(h.wing.A,.3);ln(Q(q*(n.xf+A[0]),t*A[1]),Q(q*(n.xf+B[0]),t*B[1]),'YOL','DASHED')}ln(Q(q*x0,t*c.hw),Q(q*c.xt(c.hw),t*c.hw),'YOL','DASHED');ln(Q(q*c.xt(c.hw),t*c.hw),Q(q*c.xt(ye),t*ye),'YOL','DASHED')}
    const ty=c.hw+1.1;tx(`1:${c.m}`,Q(q*(n.b+Math.min(1.4,(c.xt(ty)-n.b)/2)),ty));const y4=c.hw+c.Ly+1.25;if(y4<ym)tx(`1:${c.m0}`,Q(q*(n.b+c.t0)/2,y4),1)}};
  /* обрезать линию по вырезу: loc: лист -> координаты трубы */
  const cutNT=(pts,loc,e=0)=>{if(!kv&&!NT.some(n=>n.c))return[pts];const o=[];let c=[];const ok=p=>{const[a,y]=loc(p);return!(kv&&kv[a<0?0:1]&&KU.inside(kv[a<0?0:1],Math.abs(a),a<0?y:y))&&!NT[a<0?0:1].in(Math.abs(a),y,e)};for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05));let pv=null;for(let j=0;j<=n;j++){const p=[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n];if(ok(p)){if(!c.length||j===n||!pv)c.push(p);pv=p}else{if(pv&&c.length)c.push(pv);if(c.length>1)o.push(c);c=[];pv=null}}}if(c.length>1)o.push(c);return o};
  const uA=h=>h.W0[0]+h.wing.f*.93969;
  const lotok=(s,T,h,sc,k)=>{if(!h.c)return;const b=h.kind==='b',P=b?[[0,0],[h.c,0],[h.c,-.2],[.4,-.2],[.3,-.5],[0,-.5]]:[[0,0],[h.c,0],[h.c,-.2],[0,-.2]],G=b?[[.4,-.2],[h.c,-.2],[h.c,-.5],[.3,-.5]]:[[0,-.2],[h.c,-.2],[h.c,-.5],[0,-.5]];
    s.poly(T(G),'CINQIL',true);s.grav(T(G),sc);s.poly(T(P),'BETON',true);hat(s,T(P),k>=2?.06:.04)};
  // верх крыла в разрезе по оси
  const wingSec=(s,T,h)=>{if(!h.wing)return;const a=h.kind==='b'?0:.05;s.poly(T([[a,h.zA],[uA(h),h.zA],[h.c,h.zB],[h.c,0]]),'BETON');s.poly(T([[h.c,-.5],[h.c,-h.ZB],[0,-h.ZB]]),'BETON',false,'DASHED')};
  const headSec=(s,E,k,sc,h)=>{
    const T=a=>a.map(p=>E(...p)),X=pitX(h),HB=h.HB,hs=k>=2?.12:.06;
    const stone=T([[-h.pl,-HB-.1],[0,-HB-.1],[0,-HB],[-h.pl,-HB]]);s.poly(stone,'CINQIL',true);s.grav(stone,sc*.7);
    if(h.kind==='w'){const a=-.3;s.line(E(a,-hh),E(a,-HB),'CINQIL')}
    else{const zt=base==='c'?(h.kind==='b'?blk(h).zb:-wt):-hf,G=h.kind!=='b'?[[-X,-hh],[-h.pl,-HB],[-.68,-HB],[-.68,-HB+.3],[-.35,-HB+.3],[-.35,zt],[-X,zt]]:h.scr?[[-X,-hh],[-h.pl,-HB],[-.7,-HB],[-.7,-HB+.3],[-.3,-HB+.4],[-.3,base==='c'?zt:-hf],[-X,base==='c'?zt:-hf]]:[[-X,-hh],[-h.pl,-HB],[-.3,-HB],[-.3,-hf],[-X,-hf]];
      s.poly(T([[-h.pl,-HB],[-X,-hh]]),'CINQIL');s.grav(T(G),sc);
      // фундамент под коническим звеном и под блоком
      if(h.kind==='k'&&base!=='c'){const q=T([[-.36-h.cl,-hf],[-.36,-hf],[-.36,tz],[-.36-h.cl,tz]]);s.poly(q,'BETON',true);hat(s,q,hs*.8,45)}
      if(h.kind==='b'&&base==='p'){const q=T([[-1.57,-hf],[-.32,-hf],[-.32,tz],[-1.57,tz]]);s.poly(q,'BETON',true);hat(s,q,hs*.8,45)}
      if(h.kind==='b'&&base==='m'){const q=T([[-1.7,-hf],[-.3,-hf],[-.3,-HB],[0,-HB],[0,blk(h).zb-.01],[-1.7,blk(h).zb-.01]]);s.poly(q,'BETON',true);hat(s,q,hs*.8,45)}}
    wingSec(s,T,h);lotok(s,T,h,sc,k);
    if(h.kind==='b'){const b=blk(h);if(h.scr){s.poly(T(scrP(h)),'BETON',true);hat(s,T(scrP(h)),hs*.8,45)}for(const P of[b.up,b.dn]){s.poly(T(P),'BETON',true);hat(s,T(P),hs*1.25,90)}s.line(E(0,0),E(0,h.d1),'BETON')}
    else{if(h.kind!=='w')s.poly(T(WP(h)),'BETON',true);for(const c of wallCut(h))hat(s,T(c),hs,90);for(const z of h.kind==='w'?[]:[0,h.d1])s.line(E(-.35,z),E(0,z),'BETON');
      if(h.kind==='w'){for(const c of wallCut(h))s.poly(T(c),'BETON',true);for(const u of[-.15,0])s.line(E(u,0),E(u,DI),'BETON');
        s.poly(T([[0,h.zc],[h.zc*1.5,0]]),'YAMAC');for(let i=1;i<5;i++){const z=h.zc*i/5;s.line(E(0,z),E((h.zc-z)*1.5*.5,z),'YAMAC')}}
      if(h.cl){const a=-.36,b=a-h.cl;for(const Q of[[[a,h.d1],[a,h.d1+wt],[b,DI+wt],[b,DI]],[[a,0],[a,-wt],[b,-wt],[b,0]]]){s.poly(T(Q),'BETON',true);hat(s,T(Q),hs*.85)}}}
  };
  const headPlan=(s,F,k,h)=>{
    const T=a=>a.map(p=>F(...p)),WA=h.A/2,R0=DI/2,R1=h.d1/2;
    if(h.kind==='w'){s.poly(T([[-.3,-WA],[.05,-WA],[.05,WA],[-.3,WA]]),'BETON',true);s.line(F(0,-WA),F(0,WA),'NAZIK');s.line(F(-.2,-WA),F(-.2,WA),'NAZIK');
      for(const g of[1,-1]){s.line(F(-.3,g*(RO+.01)),F(-.15,g*(RO+.01)),'BETON','DASHED');s.line(F(-.15,g*(RO+.01)),F(-.15,g*R0),'BETON','DASHED');s.line(F(-.15,g*R0),F(0,g*R0),'BETON','DASHED');
        const q=t=>[h.zc*1.5*Math.sin(t),g*(WA-h.zc*Math.cos(t))];s.poly(T([...Array(13)].map((_,i)=>q(i*Math.PI/24))),'YAMAC');for(let i=1;i<7;i++){const e=q(i*Math.PI/14),f=i%2?1:.55;s.line(F(.05,g*WA),F(.05+(e[0]-.05)*f,g*WA+(e[1]-g*WA)*f),'YAMAC')}}return}
    if(h.kind==='b'){const b=blk(h);s.poly(T([[-.35,-WA],[0,-WA],[0,WA],[-.35,WA]]),'BETON',true);for(const g of[1,-1]){s.poly(T([[-.35,g*(R1+b.tb)],[-.35-b.b,g*(R0+b.G/2+b.tb)],[-1.7,g*(R0+b.tb)]]),'BETON','','DASHED');s.line(F(0,g*R1),F(-1.7,g*R0),'BORU','DASHED')}s.line(F(-1.7,-R0-b.tb),F(-1.7,R0+b.tb),'BETON','DASHED');
      if(h.scr)s.poly(T([[0,-h.b1/2],[-.7,-h.b1/2],[-.7,h.b1/2],[0,h.b1/2]]),'BETON',true,'DASHED');
      else s.poly(T([[0,-h.b1/2],[-.45,-h.b1/2],[-.45,-h.bf/2],[-1.7,-h.bf/2],[-1.7,h.bf/2],[-.45,h.bf/2],[-.45,h.b1/2],[0,h.b1/2]]),'BETON',true,'DASHED')}
    else{s.poly(T([[-.35,-WA],[.05,-WA],[.05,WA],[-.35,WA]]),'BETON',true);s.line(F(-.2,-WA),F(-.2,WA),'NAZIK');s.line(F(0,-WA),F(0,WA),'NAZIK');s.poly(T([[-.35,-WA],[-.68,-WA],[-.68,WA],[-.35,WA]]),'BETON',false,'DASHED');
      for(const g of[1,-1])if(h.cl){s.line(F(-.36,g*(R1+wt)),F(-.36-h.cl,g*(R0+wt)),'BETON','DASHED');s.line(F(-.36,g*R1),F(-.36-h.cl,g*R0),'BORU','DASHED')}
      if(h.cl)for(const x of[-.36,-.36-h.cl])s.line(F(x,-(x===-.36?R1:R0)-wt),F(x,(x===-.36?R1:R0)+wt),'BETON','DASHED')}
    for(const g of[1,-1]){s.poly(T(h.NOT.map(([a,t])=>{const p=h.wpt(a,t);return[p[0],g*p[1]]})),'BETON',true);for(const q of h.wing.j?[h.wing.f,h.wing.j]:[h.wing.f]){const a=h.wpt(q,0),b=h.wpt(q,.3);s.line(F(a[0],g*a[1]),F(b[0],g*b[1]),q===h.wing.j?'BETON':'NAZIK')}}
    const e=h.wpt(h.wing.A,0);s.line(F(h.c,-e[1]),F(h.c,e[1]),'BETON');if(h.kind==='b')s.line(F(.4,-h.l/2-.1),F(.4,h.l/2+.1),'NAZIK','DASHED')};
  const facade=(s,G,k,h)=>{
    const WA=h.A/2,T=a=>a.map(p=>G(...p)),HP=h.HP,HB=h.HB;
    if(h.kind==='w'){s.poly(T([[-WA,h.zt],[-WA,HP],[WA,HP],[WA,h.zt]]),'BETON');s.line(G(-WA,HP-.05),G(WA,HP-.05),'NAZIK');s.line(G(-WA,HP-.25),G(WA,HP-.25),'NAZIK');s.poly(T([[-WA,h.zt],[-h.yb,-HB],[h.yb,-HB],[WA,h.zt]]),'BETON',false,'DASHED');
      for(const g of[1,-1]){s.line(G(g*WA,h.zc),G(g*(WA-h.zc),0),'YAMAC');for(let i=1;i<5;i++)s.line(G(g*WA,h.zc*(1-i/5)),G(g*(WA-h.zc*i/5*.55),h.zc*(1-i/5)),'YAMAC')}}
    else{const b=h.kind==='b'?blk(h):null,lo=b?b.zb:-HB;s.poly(T([[-WA,0],[-WA,HP],[WA,HP],[WA,0]]),'BETON');if(!b){s.line(G(-WA,HP-.05),G(WA,HP-.05),'NAZIK');s.line(G(-WA,HP-.4),G(WA,HP-.4),'BETON')}
      s.poly(T([[-WA,0],[-WA,lo],[WA,lo],[WA,0]]),'BETON',false,'DASHED');if(b)s.poly(T([[-h.b1/2,-HB],[h.b1/2,-HB],[h.b1/2,lo-.01],[-h.b1/2,lo-.01]]),'BETON',true,'DASHED')}
    s.circ(G(0,h.d1/2),h.d1/2*k,'BETON');if(h.d1!==DI)s.circ(G(0,RI),RI*k,'BORU');axes(s,G(0,h.d1/2),(h.d1/2+.1)*k);
    if(h.wing)for(const g of[1,-1]){const{f,A}=h.wing,a=h.wpt(f,0)[1],b=h.wpt(f,.3)[1],c=h.wpt(A,0)[1],e=h.wpt(A,.3)[1],M=a=>T(a.map(p=>[g*p[0],p[1]]));
      s.poly(M([[WA,h.zA],[b,h.zA],[e,h.zB],[e,0]]),'BETON');s.poly(M([[Math.max(a,WA),h.zA],[c,h.zB],[e,h.zB]]),'BETON');s.line(...M([[c,h.zB],[c,0]]),'BETON');
      if(h.wing.j){const q=h.wpt(h.wing.j,0)[1];if(q>WA)s.line(...M([[q,0],[q,h.wtop(h.wing.j)]]),'NAZIK')}
      s.poly(M([[c,0],[c,-h.ZB],[e,-h.ZB],[e,0]]),'BETON',false,'DASHED')}};
  const pipeLines=(s,Q,lt='DASHED')=>{for(const c of seg)if(c.t==='ring'){for(const g of[1,-1]){s.line(Q(c.a,g*RO),Q(c.b,g*RO),'BETON',lt);s.line(Q(c.a,g*RI),Q(c.b,g*RI),'BORU',lt)}for(const x of[c.a,c.b])s.line(Q(x,-RO),Q(x,RO),'BETON',lt)}};
  const HNM=h=>h.kind==='w'?'portal divar':h.kind==='c'?'adi halqa, portal, yamac divarları':h.kind==='k'?'konik halqa, portal, yamac divarları':h.kind==='b'&&h.d1===DI?'portallı adi halqa, yamac divarları':'portallı konik halqa, yamac divarları';

  /* ===== лист 1, генплан ===== */
  if(!hasP){const s=new Sheet(w,1,'Gen plan',OX,OY,NAME,...Z1),[W,H_]=Z1,X0=(W+1)/2-(XL+XR)/2,Y0=H_/2+2.5,Q=(x,y)=>[X0+x,Y0+y],hy=H_/2-6.5;
  s.title_('Gen plan  M 1:100',X0,H_-1.7,.4);
  for(const[x,l]of[[-brL,'YOL'],[brR,'YOL'],[-hL,'KONTUR'],[hR,'KONTUR']])s.line(Q(x,-hy),Q(x,hy),l);s.line(Q(0,-hy-.6),Q(0,hy+.6),'BORU_OX','DASHDOT');
  planSl(Q,(a,b,l,lt)=>s.line(a,b,l,lt),(t,p,o)=>s.w.mtext(t,OX+p[0],OY+p[1],.25,0,{at:5,ls:0,mask:1}),hy);
  const foot_=k=>{if(NT[k<0?0:1].c)return k*NT[k<0?0:1].c.t0;let x=k<0?-brL:brR;for(;Math.abs(x)<40;x+=k*.02)if((k<0?slL(x):slR(x))<=gr(x))break;return x},fL=foot_(-1),fR=foot_(1);
  for(const[a,b,g]of[[-brL,fL,0],[brR,fR,1]]){const c=NT[g].c,o=c?Math.min(hy,c.hw+c.Ly):hd[g].hw+.35;if(o<hy)for(const t of[1,-1])s.line(Q(b,t*o),Q(b,t*hy),'TORPAQ');
    let n=0;for(let y=-hy+.25;y<hy;y+=.5,n++){if(!c&&Math.abs(y)<o)continue;for(const p of cutNT([Q(a,y),Q(n%2?b:(a+b)/2,y)],p=>[p[0]-X0,p[1]-Y0]))s.line(p[0],p[p.length-1],'YAMAC')}}
  for(const g of[0,1]){const h=hd[g],q=g?1:-1,x=g?XR:XL,F=(u,y)=>Q(x+q*u,y);headPlan(s,F,1,h);if(h.c)for(const t of[1,-1])s.line(F(h.c,t*(NT[g].c?h.l/2+h.p:h.l/2)),F(h.c+5.2,t*(NT[g].c?h.l/2+h.p:h.l/2)),'KUVET_YENI');s.circ(Q(x,0),.13,'BORU')}
  pipeLines(s,Q);s.line(Q(XL-hd[0].c-5,0),Q(XR+hd[1].c+5,0),'BORU_OX','DASHDOT');s.arrow(X0-1,Y0+RO+.45,2);s.ya(`i=${fx(I,3)}`,Q(0.1,RO+.65));
  s.arrow(X0+XL-hd[0].c-3.6,Y0+.28,1.5);s.arrow(X0+XR+hd[1].c+2.2,Y0+.28,1.5);
  s.text('Yolun oxu',...Q(-.12,hy-5),.28,'BOTTOM_CENTER',90);s.text(`PK ${d.station} m`,...Q(.45,hy-2.7),.3,'BOTTOM_LEFT');
  s.lead([Q(XL,0),Q(XL-2.2,6.5)],`Giriş: nov ${fx(ZL,3)}`,{al:'BOTTOM_RIGHT',L:4.2});s.lead([Q(XR,0),Q(XR+2.2,6.5)],`Çıxış: nov ${fx(ZR,3)}`,{L:4.2});
  s.lead([Q(4.2,-RO),Q(Math.max(brR+1,8),-6)],NAME,{L:6.2});s.lead([Q(XL-.1,-hd[0].A/2+.1),Q(XL-2.6,-5)],`Başlıq ${LAT(hd[0].id)} (bax vərəq 5)`,{al:'BOTTOM_RIGHT',L:5});
  const D=DM(s,1,cm),WA=hwM+.1,yd=-hy+.9;D(Q(XL,-WA),Q(0,-WA),Q(0,yd+.8));D(Q(0,-WA),Q(XR,-WA),Q(0,yd+.8));D(Q(XL,-WA),Q(XR,-WA),Q(0,yd));D(Q(-brL,hy),Q(brR,hy),Q(0,hy+1.5));D(Q(-hL,hy),Q(hR,hy),Q(0,hy+.9));
  s.notes(['Qeydlər:','1. Ölçülər "sm" ilə, yüksəkliklər "m" ilə verilir.','2. Yolun planı sxematik göstərilib: planlı DXF yüklənməyib.','3. Planlı DXF yükləndikdə boru planın koordinatlarında çəkilir.'],3.2,5.6,20,.27);}
  else{ // настоящий план пользователя, координаты сохраняются
    const[W,H_]=Z1,s=new Sheet(w,1,'Gen plan',OX,OY,NAME,W,H_),bx=[OX+2,OY+.5,OX+W-.5,OY+H_-.5],tb=[OX+s.tb[0],OY+s.tb[1],OX+s.tb[2],OY+s.tb[3]];
    const lb=(a,b,B)=>{let t0=0,t1=1;const dx=b[0]-a[0],dy=b[1]-a[1];for(const[p,e]of[[-dx,a[0]-B[0]],[dx,B[2]-a[0]],[-dy,a[1]-B[1]],[dy,B[3]-a[1]]]){if(Math.abs(p)<1e-12){if(e<0)return null}else{const k=e/p;p<0?t0=Math.max(t0,k):t1=Math.min(t1,k)}}return t0<t1?[t0,t1]:null};
    const add=(pts,l,lt)=>{let cur=[];const out=[];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],g=lb(a,b,bx);let sg=[];if(g){const t=lb(a,b,tb);sg=t?[[g[0],t[0]],[t[1],g[1]]].filter(z=>z[1]-z[0]>1e-9):[g]}
      for(const[u,v]of sg){const A=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],B=[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v],z=cur[cur.length-1];if(z&&Math.hypot(z[0]-A[0],z[1]-A[1])<1e-6)cur.push(B);else{if(cur.length>1)out.push(cur);cur=[A,B]}}}
      if(cur.length>1)out.push(cur);for(const o of out)w.poly(o,l,false,lt)};
    const inB=(x,y)=>x>bx[0]+.2&&x<bx[2]-1&&y>bx[1]+.2&&y<bx[3]-.5&&!(tb[0]-1<x&&y<tb[3]+.3),near=(x,y)=>{const a=(x-PL_[0])*dir[0]+(y-PL_[1])*dir[1],b=-(x-PL_[0])*dir[1]+(y-PL_[1])*dir[0];return a>XL-cM-.3&&a<XR+cM+.3&&Math.abs(b)<hwM+.3},occ=[];
    const loc=p=>{const x=p[0]-PL_[0],y=p[1]-PL_[1];return[x*dir[0]+y*dir[1],-x*dir[1]+y*dir[0]]},inN=(x,y)=>{const[a,b]=loc([x,y]);return!!(kv&&kv[a<0?0:1]&&KU.inside(kv[a<0?0:1],Math.abs(a),b))||NT[a<0?0:1].in(Math.abs(a),b,.3)};
    for(const e of E0){if(e.pts&&(['_0','Line','Yamac','Plan_Layihe_Xetti'].includes(e.layer)||/^(Yol_|Plan_Layihe)/.test(e.layer))){if(e.pts.length<3&&!/^(Plan_Layihe|Yol_)/.test(e.layer)&&!e.pts.some(p=>p[0]>bx[0]&&p[0]<bx[2]&&p[1]>bx[1]&&p[1]<bx[3]))continue;if(/^(Line|Yamac)$/.test(e.layer)&&e.pts.length<3&&e.pts.every(p=>near(...p)))continue;const ax=e.layer==='Plan_Layihe_Xetti'&&e.pts.some((b,i)=>{if(!i)return false;const a=e.pts[i-1],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1,k=Math.max(0,Math.min(1,((PL_[0]-a[0])*dx+(PL_[1]-a[1])*dy)/L));return Math.hypot(a[0]+dx*k-PL_[0],a[1]+dy*k-PL_[1])<.15});for(const P of ax||/^Plan_Layihe/.test(e.layer)?[e.pts]:cutNT(e.pts,loc,.3))add(P,ax?'BORU_OX':/^(Line|Yamac)$/.test(e.layer)?'YAMAC':'SAHE_PLAN',ax?'DASHDOT':'')}
      if(e.text&&e.layer==='Yol_Ox_Text'&&inB(e.x,e.y)&&!near(e.x,e.y)&&!(kv&&[0,.4,.75].some(t=>inN(e.x+t*Math.cos(e.rot*D2),e.y+t*Math.sin(e.rot*D2))))){occ.push([e.x,e.y]);w.text(e.text,e.x,e.y,{h:.17,rot:e.rot,layer:'YAZI',al:'MIDDLE_LEFT',style:'YAZI'})}}
    const KVL=[],s1={poly:(P,l,c,lt)=>w.poly(P,l,!!c,lt),line:(a,b,l='NAZIK',lt)=>w.line(a,b,l,lt),circ:(c,q,l)=>w.circle(c,q,l)},Q=(x,y)=>[PL_[0]+dir[0]*x-dir[1]*y,PL_[1]+dir[1]*x+dir[0]*y],rel=p=>[p[0]-OX,p[1]-OY];
    for(const g of[0,1]){const q=g?1:-1,x=g?XR:XL;headPlan(s1,(u,y)=>Q(x+q*u,y),1,hd[g]);w.circle(Q(x,0),.13,'BORU')}
    planSl(Q,(a,b,l,lt)=>add([a,b],l,lt||''),(t,p,o)=>{let a=Math.atan2(dir[1],dir[0])/D2;a=a>90.01?a-180:a<=-90.01?a+180:a;if(o)occ.push(p);w.mtext(t,p[0],p[1],.28,0,{at:5,ls:0,rot:a,mask:1})});
    for(const g of[0,1]){const q=g?1:-1,x0=(g?XR:-XL)+hd[g].c,t=r.t0[g];if(kv&&kv[g]){KU.plan(kv[g],Q,(a,b,l,lt)=>add([a,b],l,lt||''),{});KU.levels(kv[g],Q,(t,p,l)=>{if(inB(...p)){occ.push(p);w.text(t,p[0],p[1],{h:.17,rot:0,layer:l,al:'MIDDLE_CENTER',style:'YAZI'})}})}else if(t>x0+.3)for(const y of[1,-1])w.line(Q(q*x0,y*(hd[g].l/2+(hd[g].p||0))),Q(q*t,y*(hd[g].l/2+(hd[g].p||0))),'KUVET_YENI')}
    if(kv)for(const o of kv)if(o)KVL.push(()=>{const[c,t]=KU.label(o,Q),p=spot(c,8.6,.45,Math.atan2(c[1]-PL_[1],c[0]-PL_[0])+.6),a=rel(c),b=rel(p);s.lead([a,a[0]<b[0]+4?b:[b[0]+8.6,b[1]]],t,a[0]<b[0]+4?{L:8.6}:{al:'BOTTOM_RIGHT',L:8.6})});
    pipeLines(s1,Q);w.line(Q(XL-hd[0].c-1,0),Q(XR+hd[1].c+1,0),'BORU_OX','DASHDOT');
    const t=plan.t,tn=[-t[1],t[0]],ang=v=>{let a=Math.atan2(v[1],v[0])/D2;return a>90.01?a-180:a<=-90.01?a+180:a},axp=(q,o)=>[PL_[0]+t[0]*(q-d.station)+tn[0]*o,PL_[1]+t[1]*(q-d.station)+tn[1]*o];
    for(let q=Math.max(0,Math.floor(d.station/10)*10-30);q<=d.station+40;q+=10){const a=axp(q,1.5),b=axp(q,-1.5),c=axp(q+.25,1);if(inB(...c)&&!near(...c)){w.line(a,b,'PIKET');w.text(d.station<1000?String(q):PKT(q),...c,{h:.7,rot:Math.atan2(t[1],t[0])/D2-90,layer:'YAZI',al:'MIDDLE_CENTER',style:'YAZI'});occ.push(c)}}
    // свободное место для таблички
    const free=(x0,y0,x1,y1)=>inB(x0-.3,y0-.3)&&inB(x1+.3,y1+.3)&&![[x0,y0],[x1,y1],[x0,y1],[x1,y0],[(x0+x1)/2,y0]].some(p=>near(...p))&&new Set([[x0,y0],[x1,y1],[x0,y1],[x1,y0]].map(p=>inN(...p))).size<2&&!occ.some(o=>o[0]>x0-.8&&o[0]<x1+.8&&o[1]>y0-.6&&o[1]<y1+.6);
    const spot=(c,w_,h_,a0)=>{for(let R=4;R<26;R+=.8)for(let i=0;i<24;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/12,x=c[0]+R*Math.cos(a)-(Math.cos(a)<0?w_:0),y=c[1]+R*Math.sin(a);if(free(x,y,x+w_,y+h_)){occ.push([x+.5,y+h_/2],[x+w_/2,y+h_/2],[x+w_-.5,y+h_/2]);return[x,y]}}return[c[0]+4,c[1]+3]};
    for(const[c,z,n,o]of[[C0,ZL,'Giriş',Math.PI],[C1,ZR,'Çıxış',0]]){const a=Math.atan2(dir[1],dir[0])+(o?Math.PI:0),[x,y]=rel(spot(c,3.6,1.8,a+.5)),q=rel(c);s.rect(x,y,x+3.6,y+1.8,'NAZIK');[`${n}: nov ${fx(z,3)}`,`X=${fx(c[0],4)}`,`Y=${fx(c[1],4)}`].forEach((u,i)=>s.text(u,x+.1,y+1.35-i*.55,.25,'BOTTOM_LEFT',0,'YAZI',.9));s.line(q,[q[0]<x?x:x+3.6,y+.9])}
    {const c=Q((XL+XR)/2+1.5,RO),p=spot(c,6.4,.45,Math.atan2(t[1],t[0])+.3),a=rel(c),b=rel(p);s.lead([a,a[0]<b[0]+3?b:[b[0]+6.4,b[1]]],NAME,a[0]<b[0]+3?{L:6.4}:{al:'BOTTOM_RIGHT',L:6.4})}
    for(const f of KVL)f();
    {const a=Q(-1,-RO-.45),b=Q(1,-RO-.45);w.line(a,b,'SU');w.poly([b,Q(.6,-RO-.35),Q(.6,-RO-.55)],'SU',true);const c=Q(0,-RO-.85);w.text(`i=${fx(I,3)}`,...c,{h:.25,rot:ang(dir),al:'MIDDLE_CENTER',style:'YAZI'})}
    {const nx=W-4.5,ny=H_-6.5;s.line([nx,ny],[nx,ny+3.4],'KONTUR');s.poly([[nx,ny+3.9],[nx-.35,ny+2.7],[nx,ny+3],[nx+.35,ny+2.7]],'KONTUR',true);s.text('Ş',nx,ny+4,.5)}
    s.title_('Gen plan  M 1:100',W-16,H_-1.7,.4)}

  /* ===== лист 2, общий вид ===== */
  {const s=Sh(2,'Ümumi görünüş',0),[W,H_]=Z2,k=k2,hy=(W===42&&6.9+2*hy2(k)*k>12?hy2(k):hy2(k)),yc=6.9+hy*k,yTP=yc+hy*k+.5,spare=Math.max(0,H_-1.5-(yTP+.75+4.4+2.75+(dpM+.35)*k+Math.max((ax-ZR)*k+1.75,(hd[0].HP+1)*k)+.9)),tyB=yTP+.75+spare*.15,Y0=tyB+4.4+2.75+(dpM+.35)*k+spare*.45,X0=(W+3.4)/2-(XL+XR)/2*k;
  const Pp=(x,z)=>[X0+x*k,Y0+(z-ZR)*k],PP=a=>a.map(p=>Pp(...p)),xa=-(X0-4)/k,xb=(W-1.5-X0)/k,D=DM(s,k,cm),T=a=>PP(a.map(([x,z])=>[x,inv(x)+z])),yAx=Pp(0,ax)[1];
  s.title_(`Borunun oxu boyu C-C kəsiyi  ${SCL(k)}`,X0,H_-1.5);
  s.poly(PP([[xa,gr(xa)],...GR.filter(g=>g[0]>xa&&g[0]<xb),[xb,gr(xb)]]),'TORPAQ');
  for(let x=xa+.3;x<xb;x+=.9/k)if(x<XL-hd[0].c-.2||x>XR+hd[1].c+.2)for(const t of[0,.15,.3].map(v=>v/k))s.line(Pp(x+t,gr(x+t)),Pp(x+t-.15/k,gr(x+t)-.15/k),'TORPAQ');
  const road=[[-hL,eL],[0,ax],[hR,eR]];
  s.poly(PP([[XL+tB(hd[0]),ZL+hd[0].HP],[XL+bL,ZL+hd[0].HP],[-brL,bzL],[-hL,eL],[0,ax],[hR,eR],[brR,bzR],[XR-bR,ZR+hd[1].HP],[XR-tB(hd[1]),ZR+hd[1].HP]]),'YOL');
  for(const g of[0,1]){const h=hd[g],q=g?-1:1,x=g?XR:XL,z=g?ZR:ZL;dots(s,T0=>Pp(x+q*T0[0],z+T0[1]),tail(h,g?bR:bL,g?mR:mL),.16,.1)}
  s.poly(PP([...road,...road.map(([x,z])=>[x,z-PAV]).reverse()]),'YOL',true);s.poly(PP([[XBL,low(XBL)],[-hL,low(-hL)],[0,low(0)],[hR,low(hR)],[XBR,low(XBR)]]),'YOL_ALTI');
  // прежний откос из файла: мелкие штрихи и подпись
  for(const g of[0,1])if(r.m0[g]){const q=g?1:-1,m=r.m0[g],xb_=g?brR:-brL,zb_=g?bzR:bzL,xt=q*r.t0[g],zt=zb_-Math.abs(xt-xb_)/m,A=Pp(xb_,zb_),B=Pp(xt,zt),L=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L];
    for(let t=0;t<L;t+=.22)s.line([A[0]+u[0]*t,A[1]+u[1]*t],[A[0]+u[0]*Math.min(L,t+.13),A[1]+u[1]*Math.min(L,t+.13)],'NAZIK');
    {const tg=(g?bzR-ZR:bzL-ZL)-hd[g].HP<.8/k,v=tg?.82*L:Math.min(.6*L,1.3);s.lead([[A[0]+u[0]*v,A[1]+u[1]*v],[A[0]+q*(Math.abs(u[0])*v+.3),tg?A[1]+u[1]*v+.45:yAx+.2]],`Fayldakı yamac 1:${r.m0[g]}`,q>0?{L:3.5}:{al:'BOTTOM_RIGHT',L:3.5})}}
  // основание, звенья
  const xB0=hd[0].kind==='w'?XL+.3:XL+pitX(hd[0]),xB1=hd[1].kind==='w'?XR-.3:XR-pitX(hd[1]);
  bodyBase(s,T,xB0,xB1,.0013);if(base!=='c')bodyFound(s,T,.05);
  for(const c of seg)if(c.t==='ring'){for(const[l,h]of[[-rb,0],[DI,top]]){const Q=T([[c.a,l],[c.b,l],[c.b,h],[c.a,h]]);s.poly(Q,'BETON',true);hat(s,Q,.045)}for(const x of[c.a,c.b])s.line(Pp(x,inv(x)),Pp(x,inv(x)+DI),'NAZIK')}
  const EL=(u,z)=>Pp(XL-u,(u>0?ZL:inv(XL-u))+z),ER=(u,z)=>Pp(XR+u,(u>0?ZR:inv(XR+u))+z);headSec(s,EL,k,.0012,hd[0]);headSec(s,ER,k,.0012,hd[1]);
  const c0=hd[0].c||hd[0].zc*1.5,c1=hd[1].c||hd[1].zc*1.5;
  for(const g of[0,1]){const o=kv&&kv[g];if(!o){if(g)s.line(Pp(XR+hd[1].c,ZR),Pp(xb,Math.min(ZR,gr(xb))),'KUVET_YENI');else s.line(Pp(XL-hd[0].c,ZL),Pp(xa,Math.max(ZL,gr(xa))),'KUVET_YENI');continue}const a=KU.section(o,s,Pp,k,g?xb:-xa,{hat,gs:.0008});if(o.type==='S'){const h=hd[g],e=(h.c||h.zc*1.5)*k,v=Math.max(e+2.3,3.6)-(h.c?e:0)+.3,c=a.at(v/k);s.ya(KU.note(o),[c[0],c[1]-(o.T+o.G)*k-.45],.22,g?'BOTTOM_LEFT':'BOTTOM_RIGHT')}}
  s.line(Pp(0,ZR-hh-.9/k),[X0,yAx+1.1],'BORU_OX','DASHDOT');s.line(Pp(XL-c0-.3,inv(XL-c0)+RI),Pp(XR+c1+.3,inv(XR+c1)+RI),'BORU_OX','DASHDOT');
  for(const[x,z]of road)s.ya(fx(z,3),[Pp(x,0)[0]+(x?0:.75),yAx+.18],.24);for(const[x,z]of[[-brL,bzL],[brR,bzR]])s.ya(fx(z,3),[Pp(x,0)[0]+Math.sign(x)*(k<1?.9:.35),yAx+.18],.24);
  const tag=(x,z,t,dx,dy,q=1)=>{const a=Pp(x,z),b=[a[0]+dx,a[1]+dy];s.poly([a,b,[b[0]+1.4*q,b[1]]],'NAZIK');s.ya(t,[b[0]+.7*q,b[1]+.05],.24)};
  const uw=c0*k+.35;/* мало места над оголовком: выноски разводим в стороны */const tight=small||Math.min(bzL-ZL-hd[0].HP,bzR-ZR-hd[1].HP)*k<.8,tw=c=>small?4.1:c*k+3.2;const kS=g=>kv&&kv[g]&&kv[g].type==='S';if(tight){if(!kS(0))tag(XL,ZL,fx(ZL,3),-tw(c0),.45,-1);if(!kS(1))tag(XR,ZR,fx(ZR,3),tw(c1),.45)}else{if(!kS(0))tag(XL,ZL,fx(ZL,3),-uw,1.1*Math.max(k,.7),-1);if(!kS(1))tag(XR,ZR,fx(ZR,3),c1*k+.35,1.1*Math.max(k,.7))}if(DI*k>=.9)tag(0,inv(0),fx(inv(0),3),.4,Math.min(.35,DI*k-.5));
  tag(XL,ZL+hd[0].HP,fx(ZL+hd[0].HP,3),-1.1,.5,-1);tag(XR,ZR+hd[1].HP,fx(ZR+hd[1].HP,3),1.1,.5);
  for(const[x0,x1,z0,z1,m,g]of[[-brL,XL+bL,bzL,ZL+hd[0].HP,mL,-1],[brR,XR-bR,bzR,ZR+hd[1].HP,mR,1]])if(Math.abs(x1-x0)*k>.5){const a=Math.atan(1/m),c=Pp((x0+x1)/2,(z0+z1)/2);if(Math.abs(x1-x0)*k<1.6)s.ya(`1:${m}`,[X0+x0*k-g*.55,Pp(0,z0)[1]-.5],.2,'MIDDLE_CENTER');else s.ya(`1:${m}`,[c[0]+g*.28*Math.sin(a),c[1]+.28*Math.cos(a)],.25,'MIDDLE_CENTER',-g*a/D2)}
  if(DI*k>=.9){const q=Pp(-.55*hL,inv(-.55*hL)+DI*.5);s.ya(`i=${fx(I,3)}`,[q[0]-.8,q[1]+.06]);s.arrow(q[0]+.05,q[1]+.18,1.1)}
  s.lead([Pp(hR-.5,low(hR-.5)),[Math.min(X0+Math.max((hR+.7)*k,brR*k+.9)+1.2,W-7.4),yAx+(Math.min(bzL-ZL-hd[0].HP,bzR-ZR-hd[1].HP)*k<.8?1.02:.68)]],`Yol geyiminin altı ${fx(low(0),3)} (oxda)`,{L:5.9});
  if(bL*k>.5&&!tight&&!r.m0[0])s.lead([Pp(XL+Math.min(.85,bL*.6),ZL+hd[0].HP-.02),[X0+XL*k-.5,Pp(0,ZL+hd[0].HP)[1]+1.15]],'Berma',{al:'BOTTOM_RIGHT',L:1.7});
  for(let z=Math.ceil(ZR-dpM);z<=ax+.3;z++){const y=Pp(0,z)[1];s.line([3,y],[3.3,y]);if(k===1||z%2===0)s.ya(String(z),[2.15,y-.12],.25,'BOTTOM_LEFT')}
  D(Pp(-brL,bzL),Pp(brR,bzR),[0,yAx+1.75]);D(Pp(-hL,eL),Pp(hR,eR),[0,yAx+1.05]);
  {const q=low(0)-inv(0)-top;D(Pp(0,inv(0)+top),Pp(0,ax),[X0+1.3,0],90);if(q*k>.5)D(Pp(hR,inv(hR)+top),Pp(hR,low(hR)),[X0+hR*k-.45,0],90)}
  const y1=Pp(0,ZR-dpM)[1]-.35,lowB=x=>Pp(0,inv(x)-hh)[1]-.1,xs=[];if(hd[0].c)xs.push([XL-hd[0].c,XL]);xs.push([XL,hd[0].kind==='b'||hd[0].cl?B0-.03:B0]);for(const c of sects)xs.push([c.a,c.b]);xs.push([hd[1].kind==='b'||hd[1].cl?B1+.03:B1,XR]);if(hd[1].c)xs.push([XR,XR+hd[1].c]);
  for(const[a,b]of xs)if((b-a)*k>.3)D([X0+a*k,lowB(a)],[X0+b*k,lowB(b)],[0,y1]);
  D([X0+XL*k,y1-.1],[X0,y1-.1],[0,y1-.65]);D([X0,y1-.1],[X0+XR*k,y1-.1],[0,y1-.65]);D([X0+XL*k,y1-.1],[X0+XR*k,y1-.1],[0,y1-1.3]);
  for(const g of[0,1]){const h=hd[g],q=g?1:-1,x=g?XR:XL,z=g?ZR:ZL,b=X0+x*k+q*Math.max((g?c1:c0)*k+2.3,3.6);D(Pp(x+q*.1,z-h.HB),Pp(x+q*(h.c||.1),z),[b,0],90);D(Pp(x+q*(h.c||.1),z),Pp(x+q*.05,z+h.HP),[b,0],90)}
  {const q=low(-.9)-inv(-.9)-top,a=Pp(-.9,inv(-.9)+top-.04);if(tight)s.lead([a,[X0-brL*k-.6,yAx+2.3]],RNG,{al:'BOTTOM_RIGHT',L:5.3});else if(q*k>1)s.lead([a,[X0-.45*k,a[1]+Math.min(.5*q*k,1.1)]],RNG,{al:'BOTTOM_RIGHT',L:5.3});else s.lead([a,[X0-hL*k-.4,yAx+.68]],RNG,{al:'BOTTOM_RIGHT',L:5.3})}
  for(const[x,t,q]of[[X0+(XL-c0)*k-(small?6:tight?5.3:1),'B','R'],[X0+(XR+c1)*k+(small?6:tight?5.3:1),'A','L']]){s.secmark(x,yAx-.35,t,q);s.secmark(x,y1-1.35,t,q)}
  s.secmark(X0+2.4,yAx+2.15,'D','L');s.secmark(X0+2.4,y1-1.85,'D','L');
  const ty=[4,3,2,1,0].map(i=>tyB+i*1.1),tx0=3,tx1=W-1.4;s.rect(tx0,ty[4],tx1,ty[0]);for(const i of[1,2,3])s.line([tx0,ty[i]],[tx1,ty[i]]);s.line([6.9,ty[4]],[6.9,ty[0]]);
  ['LAYİHƏ YÜKSƏKLİYİ','MƏSAFƏ','MÖVCUD YÜKSƏKLİK','MƏSAFƏ'].forEach((t,i)=>s.text(t,4.95,(ty[i]+ty[i+1])/2,.22,'MIDDLE_CENTER',0,'YAZI_I',.95));
  const row=(x,i,t)=>s.ya(t,[X0+x*k,(ty[i]+ty[i+1])/2],t.length>7?.16:t.length>6?.18:.2,'MIDDLE_CENTER',90),sg=x=>fx(r.s*x+0),inT=x=>X0+x*k>7.1&&X0+x*k<tx1-.15;
  // важные точки первыми, остальные если есть место
  {const pts=[[0,ax],[XL,ZL],[XR,ZR],[-brL,bzL],[brR,bzR],[-hL,eL],[hR,eR],...(hd[0].c?[[XL-hd[0].c,ZL]]:[]),...(hd[1].c?[[XR+hd[1].c,ZR]]:[]),[XL+bL,ZL+hd[0].HP],[XR-bR,ZR+hd[1].HP]],done=[];for(const[x,z]of pts)if(inT(x)&&!done.some(q=>Math.abs(q-x)*k<.29)){done.push(x);row(x,0,fx(z,3));row(x,1,sg(x))}
   const dg=[];for(const[x,z]of[...GR.filter(g=>Math.abs(g[0])<.3),...GR])if(inT(x)&&!dg.some(q=>Math.abs(q-x)*k<.29)){dg.push(x);row(x,2,fx(z));row(x,3,sg(x))}}
  s.title_(`Plan  ${SCL(k)}`,X0,yTP);const Q=(x,y)=>[X0+x*k,yc+y*k];
  for(const[x,l]of[[-brL,'YOL'],[brR,'YOL'],[-hL,'KONTUR'],[hR,'KONTUR']])s.line(Q(x,-hy),Q(x,hy),l);s.line(Q(0,-hy),Q(0,hy),'BORU_OX','DASHDOT');
  for(const g of[0,1]){const h=hd[g],q=g?1:-1,x=g?XR:XL;headPlan(s,(u,y)=>Q(x+q*u,y),k,h);if(h.c&&!(kv&&kv[g]))for(const t of[1,-1])s.line(Q(x+q*h.c,t*h.l/2),Q(g?xb:xa,t*h.l/2),'KUVET_YENI')}
  if(kv)for(const o of kv)if(o){const X=o.q>0?xb:-xa,cl=(a,b,l,lt)=>{const B=[X0+xa*k,yc-hy*k,X0+xb*k,yc+hy*k];let t0=0,t1=1;const dx=b[0]-a[0],dy=b[1]-a[1];for(const[p,e]of[[-dx,a[0]-B[0]],[dx,B[2]-a[0]],[-dy,a[1]-B[1]],[dy,B[3]-a[1]]]){if(Math.abs(p)<1e-12){if(e<0)return}else{const t=e/p;p<0?t0=Math.max(t0,t):t1=Math.min(t1,t)}}if(t0<t1)s.line([a[0]+dx*t0,a[1]+dy*t0],[a[0]+dx*t1,a[1]+dy*t1],l,lt)};KU.plan(o,Q,cl,o.type==='S'?{L:Math.max(o.DL,X-o.xe)}:{Y:[-hy-3,hy+3]})}
  pipeLines(s,Q);s.line(Q(XL-c0-.4,0),Q(XR+c1+.4,0),'BORU_OX','DASHDOT');s.arrow(X0+(XL-c0)*k-2.9,yc+.12,1.3);s.arrow(X0+(XR+c1)*k+1.5,yc+.12,1.3);
  if(hd[0].c)D(Q(XL-hd[0].c,-hd[0].l/2),Q(XL-hd[0].c,hd[0].l/2),[X0+(XL-hd[0].c)*k-.8,0],90);D(Q(-.5*hL,-RO),Q(-.5*hL,RO),[X0-.5*hL*k-.3,0],90);D(Q(XR-.3,-hd[1].A/2),Q(XR-.3,hd[1].A/2),[X0+(XR-hd[1].pl)*k-.9,0],90);
  const nr=r.body.map(b=>`${b.m.replace('*','')} – ${b.n} ədəd`).join(', ');
  s.notes(['Qeydlər:','1. Ölçülər "sm" ilə, yüksəkliklər "m" ilə verilir.',`2. Boru tipi ${LAT(S.t)}, girişdə başlıq ${LAT(hd[0].id)}, çıxışda ${LAT(hd[1].id)}. Əsas: ${SER}${S.star?', ölçülər interpolyasiya ilə':''}${S.own?', beton özül T5 nümunəsinə görə':''}.`,`3. ${small?`Novdan yolun səthinə qədər ${fx(ax-inv(0))} m (halqa ${S.mk} üçün ən çoxu ${fx(S.Hmax+.3,1)} m)`:`Tökmənin hündürlüyü novdan qaşa qədər ${fx(H)} m, halqa ${S.mk} (${S.Hmax} m-ə qədər)`}. Boru üstündən yol geyiminin altına qədər ən azı ${fx(r.cover)} m.`,`4. Halqalar: ${nr}. Bölmələrin arası 3 sm.`,`5. ${S84?'Hesabi yük layihə 1484 üzrə':'Seriyada hesabi yük НК-80-dir'}. Daha ağır yük üçün ayrıca yoxlama lazımdır.`,`6. Borunun tikinti qalxması oxda ${Math.round(cam*1000)} mm (buraxılış 0-0, b. 9.2.1). Kəsikdə göstərilməyib.`,...(r.m0.some(Boolean)?[`7. Boru yanında yamac ${[...new Set([mL,mR])].map(v=>'1:'+v).join(', ')} qəbul edilib. Fayldakı yamac (${[...new Set(r.m0.filter(Boolean))].map(v=>'1:'+v).join(', ')}) qırıq xətlə göstərilib${r.t0.some((t,g)=>t>(g?XR:-XL)+hd[g].c)?', başlıqların qarşısında nov səviyyəsinədək kəsilir':''}.`]:[]),`${r.m0.some(Boolean)?8:7}. Berma portalın üzündən ${cm(Math.round(bL*100)/100)} sm, divarın arxasından ${cm(Math.round((bL-hd[0].tw)*100)/100)} sm (seriyada üzdən ən azı 80 sm, buraxılış 0-0, b. 7.1.8).`],2.5,6.35,W-22.8,.235);}

  /* ===== лист 3, фасад и сечение ===== */
  {const s=Sh(3,'Fasad və kəsiklər',1),k=4,cx=12.6,zl=-hh-.38,cy=27.1-Math.max(0,(15-(top-zl)*4)/2)-top*4,E=(y,z)=>[cx+y*4,cy+z*4],D=DM(s,4);
  s.title_('KƏSİK D-D  M 1:25',cx,28);baseSec(s,E,4);ringSec(s,E,4);axes(s,E(0,RI),RO*4+.35);
  const o=sec.yw,b=S.bs/2,gl=gr(0)-inv(0),ge=E(0,gl)[1];if(gl>-hh&&gl<top+.3)for(const g of[-1,1]){const x0=o;s.line(E(g*(x0+.05),gl),E(g*(o+.75),gl),'TORPAQ');for(let i=0;i<4;i++)s.line(E(g*(o+.15+i*.15),gl),E(g*(o+.15+i*.15)-.07,gl-.07),'TORPAQ')}
  const xl=[o+.3,0],xr=E(o+.3,0)[0],xr2=E(o+.52,0)[0],lx=E(-o-.32,0)[0],lx2=E(-o-.54,0)[0];
  if(base==='c'&&!flat){const wW=sec.W2;D(E(-b,-hh),E(b,-hh),E(0,-hh-.2));if(o>b+.12){D(E(-o,0),E(-b,-hh),E(0,-hh-.2));D(E(b,-hh),E(o,0),E(0,-hh-.2))}D(E(-o,0),E(o,0),E(0,-hh-.38));D(E(-o,0),E(-b,-hh),[lx,0],90);if(sec.S>.1)D(E(-wW,sec.S),E(-o,0),[lx,0],90)}
  else if(base==='c'){D(E(-b,-hh),E(b,-hh),E(0,-hh-.2));D(E(-o,-hh+.15),E(o,-hh+.15),E(0,-hh-.38));D(E(-b,-hh),E(-b,tz),[lx,0],90)}
  else{D(E(-b,-hh),E(b,-hh),E(0,-hh-.2));if(base==='b')D(E(-sec.B.g[3]/2000,sec.up(0)),E(sec.B.g[3]/2000,sec.up(0)),E(0,-hh-.38),0);
    const zs=sec.up(b);D(E(-b,-hf),E(-b,zs),[lx,0],90);if(!flat){const zm=Math.max(...sec.found.map(p=>p[1]));if(zm-zs>.03)D(E(-b,zs),E(-RO*.85,zm),[lx,0],90)}}
  if(flat)D(E(-foot.a,foot.z0),E(foot.a,foot.z0),[0,E(0,-hh-.56)[1]],0);
  if(base==='c')D(E(0,-hh),E(0,-rb),[xr,0],90);else D(E(0,-hh),E(0,-rb),[xr,0],90);D(E(0,-rb),E(0,0),[xr,0],90);D(E(0,0),E(0,DI),[xr,0],90);D(E(0,DI),E(0,top),[xr,0],90);D(E(0,-rb),E(0,top),[xr2,0],90);
  s.ya(`nov ${fx(inv(0),3)}`,E(0,.08),.24);const yl=Math.min(27,E(0,top)[1]+.35);s.lead([E(-RO*.72,RI+RO*.694),[E(-RO,0)[0]-.5,yl]],'Sürtmə hidroizolyasiya',{al:'BOTTOM_RIGHT',L:4.1});s.lead([E(RO*.8,RI+RO*.55),[E(RO,0)[0]+.3,yl]],RNG,{L:5.2});
  const yn=E(0,-hh-.38)[1]-(flat?1.25:.75);s.lead([E(-b*.8,base==='c'?-hh+.08:(-hf+sec.up(b*.8))/2),[E(-b*.8,0)[0]-.9,yn]],BS,{al:'BOTTOM_RIGHT',L:BS.length*.125+.5});if(base!=='c')s.lead([E(b*.8,(-hh-hf)/2),[E(b*.8,0)[0]+.9,yn]],'Çınqıl yaxud qırmadaş, h=10sm',{L:4.6});
  const view=(h,x,z,nm,gx,ytop,k,end)=>{const he=Math.min(4.6,Math.max(h.hw+.9,2));gx=Math.min(gx,41.3-(h.wingM&&h.wingM.length>1?4.9:h.kind==='b'?4.7:3.9)-he*k);const zt=(end?bzR:bzL)-z,zc=h.HP+1.1,cut=zt>zc,zT=cut?zc:zt,gy=ytop-1.3-zT*k,G=(y,z)=>[gx+y*k,gy+z*k],K=DM(s,k,cm);s.title_(`${nm}  ${SCL(k)}`,gx,ytop);facade(s,G,k,h);
    if(cut){for(const g of[-1,1])s.poly([G(g*he,zT),G(g*.25,zT),G(g*.12,zT+.12),G(0,zT)],'NAZIK')}else s.line(G(-he,zT),G(he,zT),'YOL');s.line(G(-he,0),G(-h.hw,0),'KUVET_YENI');s.line(G(h.hw,0),G(he,0),'KUVET_YENI');s.line(G(-h.hw,0),G(h.hw,0),'KUVET_YENI');
    const xe=end?brR:-brL,zl=low(xe)-z,vis=!cut&&zl<zT&&zl>h.HP+.05;if(vis){s.line(G(-he,zl),G(he,zl),'YOL_ALTI');s.ya(`Yol geyiminin altı ${fx(low(end?hR:-hL),3)}`,[G(-he,0)[0]-.15,G(0,zl)[1]-.1],.24,'BOTTOM_RIGHT')}
    for(let y=-he+.1,i=0;y<he;y+=.2,i++){const a=Math.abs(y),WA=h.A/2;let lo;if(h.wing){const c=h.wpt(h.wing.f,.3)[1],e=h.hw;lo=a<WA?h.HP:a<c?h.zA:a<e?h.zA-(a-c)*(h.zA-h.zB)/(e-c):.02}else lo=a<WA?h.HP:.02;const hi=vis?zl-.03:zT-.03;if(i%2)lo=Math.max(lo,hi-.55);if(lo<hi)s.line(G(y,hi),G(y,lo),'YAMAC');if(vis&&zT-zl>.1)s.line(G(y,zT),G(y,zT-Math.min(.25,zT-zl)),'YAMAC')}
    const bb=h.kind==='w'?h.yb:h.b1/2;s.box(G(-bb,-h.HB-.1),G(bb,-h.HB),'CINQIL');s.gbox(G(-bb,-h.HB-.1),G(bb,-h.HB),.0015);
    const q=1/k,yb=-h.HB-.1;K(G(-bb,-h.HB),G(bb,-h.HB),G(0,yb-.5*q));const L=-Math.max(h.hw,1.1);
    if(h.wing){const c=h.wpt(h.wing.A,0)[1];K(G(-c,0),G(c,0),G(0,yb-1.2*q));K(G(-h.hw,0),G(h.hw,0),G(0,yb-1.9*q));K(G(h.hw,0),G(h.hw,h.zB),G(h.hw+.7*q,0),90);K(G(h.hw,0),G(h.wpt(h.wing.f,.3)[1],h.zA),G(h.hw+1.4*q,0),90)}else K(G(-h.A/2,h.zt),G(h.A/2,h.zt),G(0,yb-1.2*q));
    K(G(L,-h.HB),G(L,0),G(L-1.1*q,0),90);K(G(L,0),G(-h.A/2,h.HP),G(L-1.1*q,0),90);K(G(L,-h.HB),G(-h.A/2,h.HP),G(L-1.8*q,0),90);
    s.ya(fx(z,3),[gx+Math.max(he*k+.65,h.hw*k+(h.wing?1.9:.6)),G(0,0)[1]-.1],.24);s.ya(fx(z+h.HP,3),vis&&(zl-h.HP)*k<.42?[gx,G(0,h.HP)[1]-.4]:G(0,h.HP+.05),.24);
    s.lead([G(h.A/2-.1,h.HP-.12),G(he+.1,h.HP+.3)],h.kind==='b'?`Portallı halqa ${h.wall.m}`:`Portal divar ${h.wall.m}`,{L:h.kind==='b'?4.4:3.6});if(h.wing)s.lead([G(h.wpt(h.wing.A*.5,.2)[1],h.wtop(h.wing.A*.5)*.6),G(he+.1,h.HP-.35)],`Yamac divarı ${h.wingM.join(', ')}`,{L:h.wingM.length>1?4.6:3.6})};
  const g1=33.3-(small?0:0);view(hd[1],XR,ZR,`GÖRÜNÜŞ A-A (çıxış, ${LAT(hd[1].id)})`,32.4,28,hwM>2.05?1.3333:2,1);
  s.notes(['Qeydlər:','1. D-D kəsiyində ölçülər "mm", A-A görünüşündə "sm" ilə, yüksəkliklər "m" ilədir.',`2. ${BAZ[base]}: ölçülər ${S.own?'T5 nümunəsinə görə, hesabsız':S.star?'interpolyasiya ilə':S.DOC+(base==='b'?', 1484.1-14':'')}.`,same?`3. Giriş (B-B) və çıxış (A-A) başlıqları eynidir.`:`3. Girişdə başqa başlıqdır: ${LAT(hd[0].id)} (${HNM(hd[0])}), bax vərəq 5.`,`4. Girişdə nov ${fx(ZL,3)}, çıxışda ${fx(ZR,3)}.`,...(base==='c'?['5. Yastıq yalnız bərk və yarımbərk gilli, iri qırıntılı və sıx qumlu qruntda yararlıdır.']:[]),...(r.hdN||[])],3.2,6.2,18.9,.24);}

  /* ===== лист 4, изоляция ===== */
  {const s=Sh(4,'Hidroizolyasiya və birləşmələr',2);s.title_('Sürtmə hidroizolyasiyası (miqyassız)',11.8,27.4,.33);
  s.rect(6.5,20.6,17,23.8,'BETON');hat(s,[[6.5,20.6],[17,20.6],[17,23.8],[6.5,23.8]],.12);for(const y of[24,24.25,24.7])s.line([6.5,y],[17,y],y===24.7?'KONTUR':'NAZIK');for(const x of[6.5,17])s.line([x,20.3],[x,25]);
  const n=(a,b,t,k=1)=>{s.poly([a,b,[b[0]+.9*k,b[1]]],'NAZIK');s.text(t,b[0]+.45*k,b[1]+.07,.3,'BOTTOM_CENTER',0,'YAZI')};n([16,22],[17.9,21.2],'1');n([16,23.9],[17.9,23],'2');n([7.5,24.12],[5.3,23],'3',-1);n([16,24.5],[17.9,25.3],'4');
  s.notes(['1. Halqa (dəmir-beton)','2. Hazırlıq qatı','3. Bitumla astarlama','4. Bitum mastikası, 3+0.5 mm'],6.6,19.9,10,.27);
  s.title_('Halqaların birləşməsi (miqyassız)',30.3,27.4,.33);
  for(const[a,b]of[[23.5,29.7],[30.9,37.1]]){s.rect(a,20.4,b,24.4,'BETON');hat(s,[[a,20.4],[b,20.4],[b,24.4],[a,24.4]],.12)}
  s.rect(29.7,20.4,30.9,21.6,'KONTUR');hat(s,[[29.7,20.4],[30.9,20.4],[30.9,21.6],[29.7,21.6]],.05,90);s.rect(29.7,21.6,30.9,23.6,'TORPAQ');for(let i=0;i<5;i++)s.line([29.75,21.8+i*.35],[30.85,22+i*.35],'TORPAQ');
  s.poly([[26.2,24.55],[29.7,24.55],[30.3,23.7],[30.9,24.55],[34.4,24.55]],'YOL');s.poly([[26.2,24.68],[29.8,24.68],[30.3,23.95],[30.8,24.68],[34.4,24.68]],'YOL');
  s.dim([29.7,20.4],[30.9,20.4],[0,19.7],0,'M100_sm','30');s.dim([30.9,20.4],[30.9,21.6],[31.7,0],90,'M100_sm','30');s.dim([26.2,24.7],[34.4,24.7],[0,25.7],0,'M100_sm','250');
  n([25,22.4],[22.9,23.6],'1',-1);n([33.5,24.62],[35.6,25.5],'2');n([30.3,22.6],[28.9,18.9],'3',-1);n([30.1,20.9],[33.2,18.9],'4');
  s.notes(['1. Halqa (dəmir-beton)','2. Birləşmənin yapışdırma izolyasiyası, eni 250 mm, şüşə parça üzrə bitum mastikası','3. Bitum hopdurulmuş kətan lifi (pakla)','4. Sement-qum məhlulu ilə tikiş, 30 mm'],23.5,17.7,16.5,.27);
  s.title_('Birləşmələrin yeri (şaquli miqyas şərtidir)',20.5,13.6,.3);const k=32/LEN,Y=9.9,kz=2.2/(top+.5),F=(x,z)=>[21.6+(x-(XL+XR)/2)*k,Y+z*kz];
  for(const c of seg){const t=c.t==='cone',h=t?hd[c.k<0?0:1]:null,f=x=>t?DI+(h.d1-DI)*(c.k<0?(c.b-x)/h.cl:(x-c.a)/h.cl):DI;s.poly([F(c.a,f(c.a)+wt),F(c.b,f(c.b)+wt),F(c.b,-wt),F(c.a,-wt)],'BETON',true);for(const z of[0,1])s.line(F(c.a,z*f(c.a)),F(c.b,z*f(c.b)),'NAZIK');const nm=t?h.cone:`${S.mk.replace('*','')}.${Math.round(c.l*100)}`,wd=(c.b-c.a)*k;if(wd>.5)s.text(nm,...F((c.a+c.b)/2,DI*.4),.24,'MIDDLE_CENTER',wd<nm.length*.14?90:0,'YAZI_I',.9)}
  for(const g of[0,1]){const h=hd[g],q=g?1:-1,x=g?XR:XL;if(h.kind==='b'){const a=F(x,0),b=F(x-q*1.7,0);s.poly([F(x,-wt),F(x,h.d1+wt+.35),F(x-q*.35,h.d1+wt+.35),F(x-q*.35,h.d1+wt),F(x-q*1.7,top),F(x-q*1.7,-wt)],'BETON',true);s.text(h.wall.m,(a[0]+b[0])/2,F(0,DI*.4)[1],.24,'MIDDLE_CENTER',90,'YAZI_I',.9)}else s.box(F(Math.min(x,x-q*h.tw),-.5),F(Math.max(x,x-q*h.tw),h.HP),'BETON')}
  const J=[];if(hd[0].cl)J.push(XL+.355+hd[0].cl+.02);for(let i=1;i<seg.length;i++)if(seg[i].t==='ring'&&seg[i-1].t==='ring')J.push((seg[i-1].b+seg[i].a)/2);if(hd[0].kind==='b')J.push(XL+1.715);if(hd[1].cl||hd[1].kind==='b')J.push(XR-(hd[1].cl?.375+hd[1].cl:1.715));
  const jw=Math.max(.125*k,.08);for(const x of J){const a=F(x,top);s.rect(a[0]-jw,a[1],a[0]+jw,a[1]+.14,'YOL')}
  s.text('Giriş',F(XL,0)[0]-1.1,F(0,RI)[1],.28,'MIDDLE_CENTER');s.text('Çıxış',F(XR,0)[0]+1.1,F(0,RI)[1],.28,'MIDDLE_CENTER');
  s.notes(['Qeydlər:',`1. Hidroizolyasiya ${SER} üzrə qəbul edilib.`,`2. Halqaların${base==='c'?'':', özülün'} və divarların torpaqla təmasda olan səthlərinə sürtmə hidroizolyasiya çəkilir.`,`3. Sahə: sürtmə hidroizolyasiya ${fx(V.obm+V.hObm,1)} m², yapışdırma ${fx(V.okl+V.hOkl,1)} m², pakla ${fx(V.pak,1)} kq.`],3.2,7.3,18.6,.25);}

  /* ===== лист 5, оголовок ===== */
  {const s=Sh(5,'Borunun başlığı',3),[W,H_]=Z5,k=k5;
  const tab=(h,x,y)=>{const t=h.blocks.reduce((a,b)=>a+b.n*b.V,0),q=h.hv,T=[[...[`Yığma dəmir-beton`,'m³',fx(t)]],['Monolit beton özül B20','m³',q.mono?fx(q.mono):0],['Novun betonu B20','m³',q.lot?fx(q.lot):0],['Sement məhlulu M150','m³',q.mor?fx(q.mor,1):0],['Sürtmə hidroizolyasiya','m²',q.obm?fx(q.obm,1):0],['Yapışdırma hidroizolyasiya','m²',q.okl?fx(q.okl,1):0],['Çınqıl-qum qarışığı','m³',q.grav?fx(q.grav,1):0],['Çınqıl yaxud qırmadaş','m³',q.stone?fx(q.stone):0]].filter(g=>g[2]);
    s.title_(`${LAT(h.id)} başlığının iş həcmləri (1 ədəd)`,x+6.5,y+.5,.3);const X=[x,x+8.8,x+10.8,x+13];s.rect(x,y-.75*(T.length+1),X[3],y);for(const a of X.slice(1,3))s.line([a,y],[a,y-.75*(T.length+1)]);[['İşin adı','Vahid','Cəmi'],...T].forEach((g,i)=>{const z=y-.75*i;if(i)s.line([x,z],[X[3],z]);g.forEach((t,j)=>s.text(t,j?(X[j]+X[j+1])/2:x+.2,z-.375,.26,j?'MIDDLE_CENTER':'MIDDLE_LEFT'))});return y-.75*(T.length+1)};
  const secV=(h,g,x0,yt)=>{ // разрез, x0 левый край, yt верх поля; вернёт низ
    const q=1/k,rA=-(h.kind==='w'?1.5:Math.max(pitX(h)+.35,h.e+.75)),zt=h.HP+Math.max(.55,1.9*q),zy=yt-1.1-zt*k,ux=x0+1.6-rA*k,E=(u,z)=>[ux+u*k,zy+z*k],T=a=>a.map(p=>E(...p)),D=DM(s,k),m=g?mR:mL,re=h.c||h.zc*1.5;
    s.title_(`KƏSİK ${g?'1-1':'1-1'}, başlıq ${LAT(h.id)}${same?'':g?' (çıxış)':' (giriş)'}  ${SCL(k)}`,ux+(rA+re)/2*k,yt,.33);
    const X=h.kind==='w'?.3:pitX(h);bodyBase(s,T,rA,-X,.0025);if(base!=='c'){const e=h.kind==='w'||h.kind==='c'?(h.kind==='w'?-.3:-.36):-h.e;found1(s,T,rA,e,.12)}
    headSec(s,E,k,.0022,h);const rB=h.kind==='w'?-.15:-h.e;for(const[a,b]of[[-rb,0],[DI,top]]){const Q=T([[rA,a],[rB,a],[rB,b],[rA,b]]);s.poly(Q,'BETON',true);hat(s,Q,.1)}
    s.poly(T([[rA,-hh-.1],[rA,top+.15]]),'NAZIK','','DASHED');
    const bz=g?bR:bL,zr=h.HP+Math.max(0,(-rA-bz))/m;s.poly(T([[rA,Math.min(zr,zt-.2)],[-bz-(Math.min(zr,zt-.2)-h.HP)*m,Math.min(zr,zt-.2)],[-bz,h.HP],[-tB(h),h.HP]]),'YOL');dots(s,p=>E(-p[0],p[1]),tail(h,bz,m),.3,.15);
    s.line(E(rA,RI),E(Math.min(re,1)+.1,RI),'BORU_OX','DASHDOT');s.line(E(h.c,0),E(re+.25,0),'KUVET_YENI');
    if(-rA-bz>.5)s.ya(`1:${m}`,E(-bz-.35,h.HP+.35/m+.3*q),.28,'MIDDLE_CENTER',(g?-1:-1)*Math.atan(1/m)/D2);s.ya('nov',E((rA+rB)/2,.04),.26);
    const yT=E(0,h.HP)[1]+.95;D(E(-bz,h.HP),E(-h.tw,h.HP),[0,yT]);D(E(-h.tw,h.HP),E(0,h.HP),[0,yT]);D(E(-bz,h.HP),E(0,h.HP),[0,yT+.65]);if(h.c)D(E(0,h.HP),E(h.c,h.zB),[0,yT]);else D(E(0,h.HP),E(re,0),[0,yT]);
    let yd=E(0,-h.HB-.1)[1]-.55;const fu=h.kind==='w'?-.3:h.kind==='b'?(h.scr?-.7:-.3):-.68;D(E(fu,-h.HB),E(0,-h.HB),[0,yd]);if(h.kind==='w')D(E(-.15,RI),E(0,RI),[0,E(0,RI*.55)[1]]);if(h.c)D(E(0,-h.HB),E(h.c,-h.ZB),[0,yd]);if(h.kind!=='w'){if(h.pl>-fu+.05&&Math.abs(h.pl-h.e)>.05)D(E(-h.pl,-h.HB-.1),E(0,-h.HB-.1),[0,yd-.7]);if(h.e>.4)D(E(-h.e+.03,-rb),E(0,-h.HB),[0,yd-1.4])}
    const xr=E(re,0)[0]+1.2;if(h.c){D(E(h.c,-h.ZB),E(h.c,-.5),[xr,0],90);if(k===4){D(E(h.c,-.5),E(h.c,-.2),[xr,0],90);D(E(h.c,-.2),E(h.c,0),[xr,0],90)}else D(E(h.c,-.5),E(h.c,0),[xr,0],90);D(E(h.c,0),E(h.c,h.zB),[xr,0],90);D(E(h.c,h.zB),E(uA(h),h.zA),[xr,0],90);if(h.HP-h.zA>.05)D(E(uA(h),h.zA),E(.05,h.HP),[xr,0],90)}
    D(E(0,-h.HB),E(h.c||0,0),[xr+.85,0],90);D(E(h.c||0,0),E(.05,h.HP),[xr+.85,0],90);
    const xl=E(rA,0)[0]-.5;if(base==='c')D(E(rA,-hh),E(rA,-rb),[xl,0],90);else D(E(rA,-hh),E(rA,-rb),[xl,0],90);D(E(rA,0),E(rA,DI),[xl,0],90);if(h.d1!==DI)D(E(-.1,0),E(-.1,h.d1),E(h.kind==='b'?.22:.22,0),90);
    if(h.cl)s.lead([E(-1,DI+(h.d1-DI)*.5+wt*.5),[E(rA,0)[0]+.3+4,E(0,h.HP-.16)[1]]],`Konik halqa ${h.cone}`,{al:'BOTTOM_RIGHT',L:4});if(h.wing){const L=h.wingM.length>1?4.4:3.4,xe=E(h.c,0)[0]-.1,yy=E(0,h.zA)[1]-.42;s.lead([E(h.c*.72,h.wtop(h.wing.A*.72)-.12),[xe,yy]],`Yamac divarı ${h.wingM.join(', ')}`,{al:'BOTTOM_RIGHT',L})};
    s.lead([E(-.08,h.HP-.12),[E(.25,0)[0],E(0,h.HP)[1]+.4]],h.kind==='b'?`Portallı halqa ${h.wall.m}`:`Portal divar ${h.wall.m}`,{L:h.kind==='b'?4.4:3.6});
    if(h.scr)s.lead([E(-.15,-h.HB+.75),[E(.55,0)[0],E(0,-h.HB+.35)[1]]],`Ekran bloku ${h.scr}`,{L:3.4});
    if(h.c&&k>=2)s.text(k===4?'Nov: beton B20, altında çınqıl-qum':'Nov: beton h=20sm, çınqıl-qum h=30sm',E(h.c,0)[0]-.1-(h.c-.05)*k*0,E(0,-.5)[1]-.38,.22,'BOTTOM_RIGHT',0,'YAZI_I',k===4?.9:.8);
    return[yd-1.4-.3,ux]};
  const planV=(h,g,ux,yt)=>{const q=1/k,hw=h.hw,py=yt-1-(hw+.25)*k-(h.c?.5:0),F=(u,y)=>[ux+u*k,py+y*k],rA=h.kind==='w'?-1.5:-Math.max(pitX(h)+.35,h.e+.75),rB=h.kind==='w'?-.3:-h.e,re=h.c||h.zc*1.5,D=DM(s,k);s.title_(`PLAN  ${SCL(k)}`,ux+(rA+re)/2*k,yt,.33);headPlan(s,F,k,h);s.line(F(rA,0),F(re+.2,0),'BORU_OX','DASHDOT');
    for(const t of[1,-1]){s.line(F(rA,t*RO),F(rB,t*RO),'BETON','DASHED');s.line(F(rA,t*RI),F(rB,t*RI),'BORU','DASHED')}s.line(F(rB,-RO),F(rB,RO),'BETON','DASHED');
    D(F(0,-h.A/2),F(0,h.A/2),F(h.kind==='w'?-.3-.8*q:-h.pl*.55,0),90);
    if(h.wing){const e=h.wpt(h.wing.A,0),f=h.wpt(h.wing.A,.3),xp=F(h.c,0)[0]+1.5,a0=h.wpt(0,.3);D(F(h.c,-e[1]),F(h.c,-h.l/2),[xp,0],90,mm(h.p));D(F(h.c,-h.l/2),F(h.c,h.l/2),[xp,0],90,mm(h.l));D(F(h.c,h.l/2),F(h.c,e[1]),[xp,0],90,mm(h.p));D(F(...a0),F(...f),F(h.wpt(1,.3+1*q)[0],h.wpt(1,.3+1*q)[1]),20,mm(h.wing.A));D(F(0,-h.hw),F(h.c,-e[1]),[0,F(0,-h.hw)[1]-.6]);
      const v=h.wpt(.45,0);s.line(F(v[0],-v[1]),F(v[0]+1.1,-v[1]),'NAZIK','DASHED');s.ya('20°',F(v[0]+.8,-v[1]-.14-.1*q),.28);const c=h.wpt(h.wing.A*.6,.15);s.ya('300',F(c[0],c[1]-.02),.25,'MIDDLE_CENTER',20)}
    else{D(F(-.3,-h.A/2),F(0,-h.A/2),[0,F(0,-h.A/2)[1]-.7]);D(F(0,-h.A/2),F(h.zc*1.5,-h.A/2),[0,F(0,-h.A/2)[1]-.7])}
    s.secmark(F(rA,0)[0]-.4,py,'1','R');s.arrow(...F(.35,.12),1.4);return py-(hw+.25)*k-.9};
  const facV=(h,g,gx,yt)=>{const q=1/k,gy=yt-1.9-h.HP*k,G=(y,z)=>[gx+y*k,gy+z*k],D=DM(s,k);s.title_(`FASAD, başlıq ${LAT(h.id)}  ${SCL(k)}`,gx,yt,.33);facade(s,G,k,h);s.line(G(-h.hw-.3,0),G(h.hw+.3,0),'KUVET_YENI');const bb=h.kind==='w'?h.yb:h.b1/2;s.box(G(-bb,-h.HB-.1),G(bb,-h.HB),'CINQIL');s.gbox(G(-bb,-h.HB-.1),G(bb,-h.HB),.002);
    D(G(-h.A/2,h.HP),G(h.A/2,h.HP),G(0,h.HP+.75*q));const y0=-h.HB-.1;if(h.kind==='w')D(G(-h.yb,-h.HB),G(h.yb,-h.HB),G(0,y0-.6*q));else{const e=h.wpt(h.wing.A,0)[1];D(G(-bb,y0),G(bb,y0),G(0,y0-.6*q));D(G(-e,-h.ZB),G(e,-h.ZB),G(0,y0-1.3*q));D(G(-h.hw,-h.ZB),G(h.hw,-h.ZB),G(0,y0-2*q))}
    const x=-Math.max(h.hw,h.A/2);D(G(x,-h.HB),G(x,0),G(x-1.2*q,0),90);D(G(x,0),G(-h.A/2,h.HP),G(x-1.2*q,0),90);D(G(x,-h.HB),G(-h.A/2,h.HP),G(x-2*q,0),90);if(h.kind==='w'){D(G(h.A/2,-h.HB),G(h.A/2,h.zt),G(h.A/2+.8*q,0),90);D(G(h.A/2,h.zt),G(h.A/2,h.HP),G(h.A/2+.8*q,0),90)}
    const v=h.d1/2*.7071;D(G(-v,h.d1/2-v),G(v,h.d1/2+v),G(0,h.d1/2),45,mm(h.d1));return G(0,y0)[1]-2.6};
  const docs=same?`2. Başlıq ${LAT(hd[0].id)}: ${HNM(hd[0])}, ${SER}, sənəd ${hd[0].doc}.`:`2. Girişdə ${LAT(hd[0].id)} (sənəd ${hd[0].doc}), çıxışda ${LAT(hd[1].id)} (sənəd ${hd[1].doc}), ${SER}.`;
  const nt=['Qeydlər:','1. Ölçülər "mm" ilə verilir.',docs,...(hd[0].c?['3. Novun betonu B20, F200, W6.','4. Yamac divarları portaldan sonra quraşdırılır, 10 sm çınqıl üstünə qoyulur.','5. Stroplar yalnız divarlar etibarlı bərkidildikdən sonra açılır.']:['3. Divar 10 sm çınqıl üstünə qoyulur.','4. Yanlarda torpaq konus 1:1, öndə 1:1.5 yamacla düzəldilir və ot və ya daşla bərkidilir.']),...(S.star?['* İnterpolyasiya ilə qəbul edilib, seriyada yoxdur.']:[])];
  if(same){const h=hd[1],[y,ux]=secV(h,1,2.6,40.2),cw=W/2;planV(h,1,ux,Math.min(y-.9,20.5+Math.max(0,(h.hw*2+.5)*k+2-20)));const gx=Math.max(43,ux+(h.c||1)*k+3.4+(Math.max(h.hw,h.A/2)+.6)*k+1.6),gX=Math.min(gx,W-1.2-(h.hw+.3)*k),yf=facV(h,1,gX,40.2),y2=tab(h,Math.min(Math.max(gX-6.5,40.6),44.5),yf-.9);s.notes(nt,40.6,y2-.5,18,.26)}
  else{const yy=[];hd.forEach((h,g)=>{const x0=2.6+g*32,[y,ux]=secV(h,g,x0,57.6),y2=planV(h,g,ux,y-.9);yy.push(facV(h,g,ux+.2*k,y2-.6))});let y=tab(hd[0],69.6-2,56.6);y=tab(hd[1],69.6-2,y-1.6);s.notes(nt,67.6,y-.8,15,.27)}}

  /* ===== лист 6, блоки ===== */
  {const s=Sh(6,'Yığma bloklar',4),[W,H_]=Z6,k=2,D=DM(s,2,mm),cells=[];const C=(w_,h_,t,f)=>cells.push({w:w_,h:h_,t,f});      // f(x,y): левый нижний угол поля чертежа
  const seen=new Set,once=m=>seen.has(m)?false:(seen.add(m),true);
  {const Ls=r.body.map(b=>[...new Set(seg.filter(c=>c.t==='ring').map(c=>c.l))]).flat().filter((v,i,a)=>a.indexOf(v)===i).sort((a,b)=>b-a),L=Ls[0],t=`Halqa ${Ls.map(l=>`${S.mk.replace('*','')}.${Math.round(l*100)}`).join(', ')}${S.star?'*':''}`,hg=(top+rb)*k;
   C(OD*k+1.8+L*k+2.2,hg+1.5,t,(x,y)=>{const c=[x+RO*k+.3,y+1.1+rb*k],E=(a,z)=>[c[0]+a*k,c[1]+z*k];ringSec(s,E,k);axes(s,E(0,RI),RO*k+.25);D(E(-RO,RI),E(RO,RI),[0,E(0,-rb)[1]-.6]);const g=RI*.7071;D(E(-g,RI-g),E(g,RI+g),E(0,RI),45);if(flat)D(E(-foot.a,foot.z0),E(foot.a,foot.z0),[0,E(0,-rb)[1]-1.05]);
    const X=x+OD*k+2.1,G=(a,z)=>[X+a*k,c[1]+z*k];s.box(G(0,-rb),G(L,top),'BETON');for(const z of[0,DI])s.line(G(0,z),G(L,z),'BORU','DASHED');s.line(G(-.15,RI),G(L+.15,RI),'BORU_OX','DASHDOT');D(G(0,-rb),G(L,-rb),[0,G(0,-rb)[1]-.6]);D(G(L,DI),G(L,top),[G(L,0)[0]+.6,0],90);D(G(L,-rb),G(L,top),[G(L,0)[0]+1.3,0],90);if(Ls.length>1)s.ya(`(${Ls.slice(1).map(mm).join(', ')})`,[G(L/2,0)[0],G(0,-rb)[1]-1.25],.25)})}
  for(const h of hd){
    if(h.cl&&once(h.cone)){const a=DI*k,b=h.d1*k,t=wt*k,L=h.cl*k;C(L+b+2*t+4.6,b+2*t+1.5,`Konik halqa ${h.cone}`,(x0,y0)=>{const x=x0+1.1,y=y0+1.1;s.poly([[x,y],[x+L,y],[x+L,y+b+2*t],[x,y+a+2*t]],'BETON',true);s.line([x,y+t],[x+L,y+t],'BORU','DASHED');s.line([x,y+t+a],[x+L,y+t+b],'BORU','DASHED');D([x,y],[x+L,y],[0,y-.6]);D([x,y+t],[x,y+t+a],[x-.6,0],90);D([x+L,y+t],[x+L,y+t+b],[x+L+.6,0],90);D([x+L,y],[x+L,y+b+2*t],[x+L+1.3,0],90);const c=[x+L+2.3+b/2+t,y+t+b/2];s.circ(c,b/2+t,'BETON');s.circ(c,b/2,'BETON');s.circ([c[0],y+t+a/2],a/2,'BORU','DASHED');axes(s,c,b/2+t+.2)})}
    if(h.kind==='w'&&once(h.wall.m)){const A=h.A*k,B=(h.HP+h.HB)*k;C(A+6.6,B+1.9,`Portal divar ${h.wall.m}`,(x0,y0)=>{const G=(a,z)=>[x0+1.2+A/2+a*k,y0+1.1+(z+h.HB)*k],W2=h.A/2;s.poly([[-W2,h.zt],[-W2,h.HP],[W2,h.HP],[W2,h.zt],[h.yb,-h.HB],[-h.yb,-h.HB]].map(p=>G(...p)),'BETON',true);for(const z of[h.HP-.05,h.HP-.25])s.line(G(-W2,z),G(W2,z),'NAZIK');s.circ(G(0,RI),RI*k,'BETON');s.circ(G(0,RI),(RO+.01)*k,'BETON','DASHED');axes(s,G(0,RI),(RO+.1)*k);
      D(G(-W2,h.HP),G(W2,h.HP),[0,G(0,h.HP)[1]+.5]);D(G(-h.yb,-h.HB),G(h.yb,-h.HB),[0,G(0,-h.HB)[1]-.6]);D(G(-W2,-h.HB),G(-W2,h.zt),[G(-W2,0)[0]-.6,0],90);D(G(-W2,h.zt),G(-W2,h.HP),[G(-W2,0)[0]-.6,0],90);const g=RI*.7071;D(G(-g,RI-g),G(g,RI+g),G(0,RI),45);D(G(W2,-h.HB),G(W2,0),[G(W2,0)[0]+.6,0],90);D(G(W2,0),G(W2,h.HP),[G(W2,0)[0]+.6,0],90);
      const E=(u,z)=>[x0+A+4.4+u*k,y0+1.1+(z+h.HB)*k];for(const c of wallCut(h)){s.poly(c.map(p=>E(...p)),'BETON',true);hat(s,c.map(p=>E(...p)),.07)}s.line(E(0,0),E(0,DI),'BETON');s.line(E(-.3,0),E(-.3,DI),'BETON');D(E(-.3,-h.HB),E(0,-h.HB),[0,E(0,-h.HB)[1]-.6]);D(E(.05,h.HP-.25),E(.05,h.HP),[E(0,0)[0]+.8,0],90);D(E(-.15,0),E(0,0),[0,E(0,RI)[1]])})}
    if((h.kind==='c'||h.kind==='k')&&once(h.wall.m)){const A=h.A*k,B=(h.HP+h.HB)*k,HB=h.HB,HP=h.HP,d1=h.d1;C(A+6.6,B+1.8,`Portal divar ${h.wall.m}`,(x0,y0)=>{const x=x0+.9,y=y0+1.1;s.rect(x,y,x+A,y+B,'BETON');for(const z of[HB+HP-.05,HB+HP-.4])s.line([x,y+z*k],[x+A,y+z*k],'NAZIK');s.line([x,y+.3*k],[x+A,y+.3*k],'BETON','DASHED');const cc=[x+A/2,y+(HB+d1/2)*k];s.circ(cc,d1/2*k,'BETON');axes(s,cc,d1/2*k+.15);const g=d1/2*k*.7071;D([cc[0]-g,cc[1]-g],[cc[0]+g,cc[1]+g],cc,45);D([x,y],[x+A,y],[0,y-.6]);const X=x+A+.6;D([x+A,y],[x+A,y+HB*k],[X,0],90);D([x+A,y+HB*k],[x+A,y+(HB+d1)*k],[X,0],90);D([x+A,y+(HB+d1)*k],[x+A,y+B],[X,0],90);D([x,y],[x,y+B],[x-.5,0],90);
      const o=x+A+4.1,G=(u,z)=>[o+u*k,y+(z+HB)*k];s.poly(WP(h).map(p=>G(...p)),'BETON',true);for(const c of wallCut(h))hat(s,c.map(p=>G(...p)),.07);for(const z of[0,d1])s.line(G(-.35,z),G(0,z),'BETON');D(G(-.68,-HB),G(0,-HB),[0,y-.6]);D(G(-.68,-HB),G(-.68,-HB+.3),[o-1.9,0],90);D(G(-.35,.6),G(0,.6),[0,G(0,.5)[1]]);D(G(-.35,HP),G(.05,HP),[0,y+B+.35]);D(G(.05,HP-.4),G(.05,HP),[o+.75,0],90)})}
    if(h.kind==='b'&&once(h.wall.m)){const b=blk(h),A=h.A*k,B=(h.HP-b.zb)*k,L=1.7*k;C(A+L+5.4,B+1.9,`Portallı halqa ${h.wall.m}`,(x0,y0)=>{const y=y0+1.1,G=(a,z)=>[x0+.9+A/2+a*k,y+(z-b.zb)*k],W2=h.A/2;s.box(G(-W2,b.zb),G(W2,h.HP),'BETON');s.circ(G(0,h.d1/2),h.d1/2*k,'BETON');if(h.d1!==DI)s.circ(G(0,RI),RI*k,'BORU','DASHED');axes(s,G(0,h.d1/2),h.d1/2*k+.2);const g=h.d1/2*.7071;D(G(-g,h.d1/2-g),G(g,h.d1/2+g),G(0,h.d1/2),45);D(G(-W2,b.zb),G(W2,b.zb),[0,y-.6]);D(G(-W2,b.zb),G(-W2,h.HP),[G(-W2,0)[0]-.5,0],90);
      const E=(u,z)=>[x0+A+2+L+u*k,y+(z-b.zb)*k];for(const P of[b.up,b.dn]){s.poly(P.map(p=>E(...p)),'BETON',true);hat(s,P.map(p=>E(...p)),.08)}for(const u of[0,-1.7])s.line(E(u,0),E(u,u?DI:h.d1),'BETON');D(E(-1.7,b.zb),E(0,b.zb),[0,y-.6]);D(E(-.35,h.HP),E(0,h.HP),[0,E(0,h.HP)[1]+.45]);const X=E(0,0)[0]+.6;D(E(0,b.zb),E(0,0),[X,0],90);D(E(0,0),E(0,h.d1),[X,0],90);D(E(0,h.d1),E(0,h.HP),[X,0],90);D(E(0,b.zb),E(0,h.HP),[X+.7,0],90);D(E(-1.7,0),E(-1.7,DI),[E(-1.7,0)[0]-.5,0],90)})}
    if(h.scr&&once(h.scr)){const L=3.02*k;C(L+4.4,1.2*k+1.5,`Ekran bloku ${h.scr}`,(x0,y0)=>{const x=x0+.9,y=y0+1.1;s.rect(x,y,x+L,y+1.2*k,'BETON');s.line([x,y+.3*k],[x+L,y+.3*k],'NAZIK');s.line([x,y+.4*k],[x+L,y+.4*k],'NAZIK');D([x,y],[x+L,y],[0,y-.6]);D([x,y],[x,y+1.2*k],[x-.5,0],90);const o=x+L+2.4,P=scrP(h).map(([u,z])=>[o+u*k,y+(z+h.HB)*k]);s.poly(P,'BETON',true);hat(s,P,.07);D(P[0],P[1],[0,y-.6]);D(P[3],P[2],[0,P[2][1]+.35]);D(P[0],P[5],[P[0][0]-.4,0],90);D(P[1],P[2],[P[1][0]+.5,0],90)})}
    if(h.wing&&once(h.wingM.join())){const{A:a,f,B:bb,C:cc,j}=h.wing,A=a*k,B=bb*k,Cc=cc*k;C(A+3.2,B+4,`Yamac divarı ${h.wingM.map(m=>m+' l').join(', ')} (sağ p güzgü əksidir)`,(x0,y0)=>{const x=x0+.9,y=y0+3.1;s.poly([[x,y],[x+A,y],[x+A,y+Cc],[x+f*k,y+B],[x,y+B]],'BETON',true);s.line([x+.3*k,y],[x+.3*k,y+B],'BETON','DASHED');const zj=j?bb-(bb-cc)*(j-f)/(a-f):0;if(j){s.line([x+j*k,y],[x+j*k,y+zj*k],'BETON');D([x,y],[x+j*k,y],[0,y-.55]);D([x+j*k,y],[x+A,y],[0,y-.55]);h.wingM.forEach((m,i)=>s.ya(m,[x+(i?(j+a)/2:j/2)*k,y+.9],.28));h.wingM.forEach((m,i)=>s.ya(`L=${WL(m)}`,[x+(i?(j+a)/2:j/2)*k,y+.45],.24));D([x+j*k,y],[x+j*k,y+zj*k],[x+j*k-.35,0],90)}else D([x,y],[x+A,y],[0,y-.55]);D([x,y+B],[x+f*k,y+B],[0,y+B+.4]);D([x+f*k,y+B],[x+A,y+Cc],[0,y+B+.4]);D([x,y],[x,y+B],[x-.45,0],90);D([x+A,y],[x+A,y+Cc],[x+A+.5,0],90);
      const G=(p,t)=>[x+p*k,y0+1.1+t*k];s.poly(h.NOT.map(p=>G(...p)),'BETON',true);hat(s,h.NOT.map(p=>G(...p)),.07);if(j)s.line(G(j,0),G(j,.3),'BETON');D(G(a,0),G(a,.3),[x+A+.5,0],90);D(G(0,.22),G(0,.3),[x-.4,0],90);D(G(.37,0),G(a,0),[0,y0+.55]);D(G(0,.22),G(.37,0),[0,y0+.55])})}
  }
  if(base==='b'){const B=sec.B,g=B.g.map(v=>v/1000),Ls=[...new Set(sects.map(c=>c.L))].sort((a,b)=>b-a),L=Ls[0],bw=(P,n,Ls_,g)=>C(g[0]*k+Ls_[0]*k+5.2,g[1]*k+1.5,n,(x0,y0)=>{const y=y0+1.1,X=x0+1+g[0]/2*k,E=(a,z)=>[X+a*k,y+z*k],cz=.25+g[5],an=Math.asin(g[3]/2/g[5]),Q=[[-g[0]/2,0],[g[0]/2,0],[g[0]/2,g[2]],[g[3]/2+(g[1]-g[1]),g[1]],...[...Array(17)].map((_,i)=>{const t=an-2*an*i/16;return[g[5]*Math.sin(t),cz-g[5]*Math.cos(t)]}),[-g[0]/2,g[2]]].filter((p,i)=>i!==3).map(p=>E(...p));s.poly(Q,'BETON',true);hat(s,Q,.08);D(E(-g[0]/2,0),E(g[0]/2,0),[0,y-.6]);D(E(-g[0]/2,0),E(-g[0]/2,g[2]),[E(-g[0]/2,0)[0]-.5,0],90);D(E(g[3]/2,0),E(g[3]/2,g[1]),[E(g[0]/2,0)[0]+.5,0],90);D(E(-g[3]/2,g[1]),E(g[3]/2,g[1]),[0,E(0,g[1])[1]+.35]);
      const x=x0+g[0]*k+2.9;s.rect(x,y,x+Ls_[0]*k,y+g[1]*k,'BETON');s.line([x,y+g[2]*k],[x+Ls_[0]*k,y+g[2]*k],'NAZIK');s.line([x,y+.25*k],[x+Ls_[0]*k,y+.25*k],'BETON','DASHED');D([x,y],[x+Ls_[0]*k,y],[0,y-.6],0,mm(Ls_[0]));if(Ls_[1])s.ya(`(${mm(Ls_[1])})`,[x+Ls_[0]*k/2,y-1.1],.25)});
    bw(0,`Özülün lekal bloku ${Ls.map(l=>`${sec.BM.replace('*','')}.${l===2.01?201:302}`).join(', ')}${S.star?'*':''}`,Ls,g);for(const h of hd)if(h.bl&&once(h.bl.m))bw(0,`Başlığın özül bloku ${h.bl.m}`,[1.32],h.bl.g)}
  if(base==='p'){const ms=[...new Set([...r.fnd.map(b=>b.m),'№44'])],Ls={'№42':2.01,'№43':1.5,'№44':1.25};C(2.01*k+2.01*k+4,2.01*k+2.2,`Özül plitələri ${ms.join(', ')}`,(x0,y0)=>{const y=y0+1.8,x=x0+.9,L=Math.max(...ms.map(m=>Ls[m]))*k;s.rect(x,y,x+L,y+2.01*k,'BETON');D([x,y],[x+L,y],[0,y-.5]);ms.filter(m=>Ls[m]*k<L-.01).forEach((m,i)=>s.ya(`${m}: ${mm(Ls[m])}`,[x+L/2,y-1-.4*i],.25));D([x,y],[x,y+2.01*k],[x-.5,0],90);const X=x+L+1.6;s.rect(X,y,X+.2*k,y+2.01*k,'BETON');hat(s,[[X,y],[X+.2*k,y],[X+.2*k,y+2.01*k],[X,y+2.01*k]],.07);D([X,y],[X+.2*k,y],[0,y-.5])})}
  // раскладка рядами слева направо
  const rows=[];let cur=null;for(const c of cells){const tw=c.t.length*.155+.6;c.W=Math.max(c.w,tw);if(!cur||cur.w+c.W+1>W-3.4){cur={w:0,h:0,c:[]};rows.push(cur)}cur.c.push(c);cur.w+=c.W+1;cur.h=Math.max(cur.h,c.h)}
  const sh=rows.reduce((a,q)=>a+q.h+1.2,0),gap=Math.max(.3,Math.min(1.6,(H_-1.2-6.9-sh)/(rows.length)));let y=H_-1.5;r.fit6=H_-1.2-6.9-sh;if(r.fit6<0&&Z6!==A1){r.z6=Z6===A3?A2:A1;return build(d,r,tpl,src)}for(const q of rows){const g=Math.max(.6,(W-3.4-q.w)/(q.c.length+1));let x=2.3+g*.6;for(const c of q.c){s.title_(c.t,x+c.W/2,y,.27);c.f(x+(c.W-c.w)/2,y-.45-c.h);x+=c.W+1+g*.8}y-=q.h+1.2+gap}
  s.notes(['Qeydlər:','1. Ölçülər "mm" ilə verilir, miqyas 1:50.',`2. Sənədlər: ${[...new Set(SPEC.map(b=>b.doc).filter(t=>t!=='interpolyasiya'))].join('; ')}.`,'3. Armatur karkasları həmin sənədlərdədir, burada yalnız qəlib ölçüləri verilib.','4. Beton: halqalar B30, W6, F200; divarlar və özül blokları B20, F200.','5. Ən soyuq ayın orta temperaturu -10°C-dən aşağı olduqda F300 (buraxılış 0-0, b. 2.5.3).',...(S.star?['6. * Ölçülər interpolyasiya ilə alınıb, seriyada yoxdur, möhkəmlik hesabı aparılmayıb.']:[])],2.8,6.2,W-23.4,.24);}

  /* ===== таблицы ===== */
  const table=(s,x,y,cols,rows,hh,rh,head,left=[])=>{const X=[x];for(const a of cols)X.push(X[X.length-1]+a);const yb=y-hh-rh*rows.length;s.rect(x,yb,X[X.length-1],y);for(const a of X.slice(1,-1))s.line([a,y],[a,yb]);for(let i=0;i<rows.length;i++)s.line([x,y-hh-rh*i],[X[X.length-1],y-hh-rh*i]);
    head.forEach((t,i)=>{const L=t.split('|');L.forEach((u,k)=>s.text(u,(X[i]+X[i+1])/2,y-hh/2+(L.length-1)*.2-k*.4,.25,'MIDDLE_CENTER'))});rows.forEach((g,j)=>g.forEach((t,i)=>{if(t!=='')s.text(String(t),left.includes(i)?X[i]+.15:(X[i]+X[i+1])/2,y-hh-rh*(j+.5),.25,left.includes(i)?'MIDDLE_LEFT':'MIDDLE_CENTER')}));return yb};

  /* ===== лист 7, спецификация ===== */
  {const s=Sh(7,'Spesifikasiya, polad sərfi',5),[W,H_]=Z7,cx=W/2+1;s.title_('Borunun yığma bloklarının spesifikasiyası',cx,H_-2.1);
  let tv=0,tt=0;const rs=SPEC.map(b=>{tv+=b.n*b.V;tt+=b.n*b.t;return[b.m,b.doc,b.name.replace(/\s*$/,''),b.n,fx(b.t,1),fx(b.V),fx(b.n*b.V),fx(b.n*b.t,1)]});rs.push(['','','Cəmi',SPEC.reduce((a,g)=>a+g.n,0),'','',fx(tv),fx(tt,1)]);
  const y1=table(s,cx-18.4,H_-2.8,[3.6,6.6,8.2,2,3,3.4,3.9,3.9],rs,1.2,.8,['Marka','Sənəd','Adı','Sayı','Blokun|kütləsi, t','Blokun|həcmi, m³','Ümumi|həcm, m³','Ümumi|kütlə, t'],[2]);
  s.title_('Polad sərfi, kq',cx,y1-1.2);let s1=0,s2=0;const z=v=>v?fx(v,1):'–',rt=SPEC.map(b=>{s1+=b.n*b.a1;s2+=b.n*b.a2;return[b.m,b.n,z(b.a1),z(b.a2),z(b.a1+b.a2),z(b.n*b.a1),z(b.n*b.a2),z(b.n*(b.a1+b.a2))]});rt.push(['Cəmi','','','','',fx(s1,1),fx(s2,1),fx(s1+s2,1)]);
  const y2=table(s,cx-16.9,y1-1.7,[4.4,2.2,4.2,4.2,4.2,4.2,4.2,4.2],rt,1.2,.75,['Marka','Sayı',`1 blokda|${AR[0]}`,`1 blokda|${AR[1]}`,'1 blokda|cəmi',`Ümumi|${AR[0]}`,`Ümumi|${AR[1]}`,'Ümumi|cəmi']);
  s.notes(['Qeydlər:',`1. Kütlə, həcm və polad sərfi: ${SER}${S.star?'; * interpolyasiya ilə':''}.`,S.S4?'2. Armatur: A-II ВСт5сп2, A-I ВСт3сп2, ГОСТ 5781-82.':'2. Armatur: A-III və A-I, ГОСТ 5781-82.','3. Blokların kütləsi quraşdırma kranının seçilməsi üçün verilib.',...(base==='m'?['4. Monolit özülün betonu bu cədvələ daxil deyil, bax vərəq 8.']:[])],2.8,Math.min(6.2,y2-.3),W-23,.25);
  r.tab7={s1,s2,tv,tt}}

  /* ===== лист 8, объёмы ===== */
  {const s=Sh(8,'İş həcmləri, xəndək',6);s.title_(`Dəmir-beton boru ${DT}, iş həcmləri cədvəli`,13,27.8);
  const RW=window.ROWS2(r).map(g=>g.slice(1));
  const yb=table(s,2.8,27.1,[1,9.2,1.6,3,3,3],RW.map((g,i)=>[i+1,...g]),1.2,.78,['№','İşin adı','Vahid','Borunun|gövdəsi','2 başlıq','Cəmi'],[1]);
  const g0=gr(0)-inv(0),be=r.bench,o=sec.yw,b=S.bs/2,Sm=mt||0,dp=base==='c'&&!flat?g0>0:true,z0=base==='c'&&!flat?0:-hh,tt=dp&&g0>z0?be+Sm*(g0-z0):b+hh+g0,pz=top+.5,zTop=Math.max(pz+.35,g0+.3),wd=Math.max(tt+1,o+1.4,RO+1.2),k=[2,1.3333,1,.5].find(k=>2*wd*k<=16.4&&(zTop+hh)*k+3.4<=19)||.5,cx=33,cy=27.2-zTop*k-.3,D=DM(s,k,cm),E=(y,z)=>[cx+y*k,cy+z*k],q=1/k;
  s.title_(`Xəndəyin kəsiyi, yolun oxu üzrə  ${SCL(k)}`,cx,27.8,.3);
  const half=base==='c'&&!flat?(dp?[[wd,g0],[tt,g0],[be,0],[o,0],[b,-hh]]:[[wd,g0],[tt,g0],[b,-hh]]):[[wd,g0],[tt,g0],[be,-hh],[b,-hh]];s.poly([...half.map(([y,z])=>[-y,z]),...half.slice().reverse()].map(p=>E(...p)),'TORPAQ');
  for(const g of[-1,1])for(let i=0;i<4;i++)s.line(E(g*(tt+(.3+i*.35)*q),g0),E(g*(tt+(.3+i*.35)*q)-.12*q,g0-.12*q),'TORPAQ');
  baseSec(s,E,k);ringSec(s,E,k);axes(s,E(0,RI),RO*k+.25);
  const yw=wd-.05;s.poly([[-yw,pz-(yw-RO)/5],[-RO,pz],[RO,pz],[yw,pz-(yw-RO)/5]].map(p=>E(...p)),'YAMAC');s.ya('1:5',E((RO+yw)/2,pz-(yw-RO)/10+.1*q),.25);D(E(0,top),E(0,pz),E(-.35*q,0),90);
  const zl=low(0)-inv(0);if(zl<zTop+.15&&zl>top+.02){s.line(E(-yw,zl),E(yw,zl),'YOL_ALTI');const nr=Math.abs(E(0,zl)[1]-E(0,pz)[1]-.35)<.6;s.ya(`Yol geyiminin altı ${fx(low(0),3)}`,nr?[E(yw,zl)[0]-1.9,E(0,zl)[1]+.08]:E(-yw+2.2*q,zl+.05),.25)}
  const yd=E(0,-hh)[1]-.7;D(E(-b,-hh),E(b,-hh),[0,yd]);D(E(-be,z0),E(be,z0),[0,yd-.7]);if(tt>be+.02)D(E(-tt,g0),E(tt,g0),[0,yd-1.4]);if(g0+hh>.1)D(E(-b,-hh),E(-tt,g0),[E(-wd,0)[0]+.1,0],90,cm(hh+g0));const xr=E(wd,0)[0]-.1;D(E(0,-hh),E(0,-rb),[xr,0],90);D(E(0,-rb),E(0,top),[xr,0],90);
  s.ya(`torpaq ${fx(gr(0))}`,[E(wd,0)[0]-1.5,E(0,g0)[1]+.07],.24);s.ya(`nov ${fx(inv(0),3)}`,E(0,.1),.22);if(mt>0&&tt-be>.15)s.ya(`1:${mt}`,[E((be+tt)/2,0)[0]+.45,E(0,(z0+g0)/2)[1]-.05],.24,'MIDDLE_CENTER');
  s.lead([E(-(RO+yw)/2,pz-(yw-RO)/10-.12),zl<zTop+.15&&zl>top+.02&&Math.abs(E(0,zl)[1]-E(0,pz)[1]-.35)<.6?[E(-yw,0)[0]-.1,E(0,zl)[1]+.06]:[E(-(RO+yw)/2,0)[0]+.25,E(0,pz)[1]+.2]],'Qoruyucu tökmə, qat-qat',{L:4});
  const nt=['Qeydlər:',`1. Blokların beton və poladı, başlığın çınqılı, məhlulu və izolyasiyası ${SER} üzrədir.`,`2. ${base==='c'?`Yastığın həcmi (gövdə) ölçülər üzrə hesablanıb: ${fx(S.Agr)} m³/m.`:base==='m'?`Monolit özülün həcmi (gövdə) ölçülər üzrə hesablanıb: ${fx(S.Amo)} m³/m.`:'Özül blokları 10 sm çınqıl üstünə, məhlulla qoyulur.'}`,`3. Qazma mövcud torpaqdan hesablanıb. Qrunt: ${SOILAZ[d.soil]}, yamac ${mt>0?'1:'+mt:'şaquli'} (СНиП 12-04-2002), iş sahəsi ${Math.round(d.work*100)} sm.`,'4. Boru üstündən 0.5 m, yamacı 1:5. Bu həcm yol tökməsinin içindədir, onu iki dəfə hesablamayın.','5. Yol geyimi və yamacların bərkidilməsi daxil deyil.',...(S.star?['6. Diametr seriyada yoxdur: həcm və polad interpolyasiya ilədir.']:[])];
  s.notes(nt,2.8,Math.min(yb-.5,12),Math.min(yb-.5,12)>7.2&&false?20:19.4,.245);}

  /* ===== лист 9, кюветы ===== */
  if(kv)KU.sheet(kv,{s:Sh(9,'Kanalın boru ilə birləşməsi',7),hat,headPlan,DM,r,d,W:Z9[0],H:Z9[1]});

  /* ===== оглавление ===== */
  const s0=new Sheet(w,0,'İşçi cizgilərin cədvəli',OX-50,OY,NAME),C=[4.4,5.65,8,33.15,36.1,37.85,39.7],yT=23.4,hT=1.8,rT=.96,L0=['GEN PLAN','ÜMUMİ GÖRÜNÜŞ','FASAD VƏ KƏSİKLƏR','HİDROİZOLYASİYA VƏ BİRLƏŞMƏLƏR','BORUNUN BAŞLIĞI','YIĞMA BLOKLAR, QƏLİB ÖLÇÜLƏRİ','BLOKLARIN SPESİFİKASİYASI, POLAD SƏRFİ','İŞ HƏCMLƏRİ CƏDVƏLİ, XƏNDƏYİN KƏSİYİ',...(kv?['KANALIN BORU İLƏ BİRLƏŞMƏSİ']:[])];
  const yB=yT-hT-rT*(L0.length+1),yH=yT-hT/2,cT=i=>(C[i]+C[i+1])/2,tT=(t,x,y,h=.3,al='MIDDLE_CENTER')=>s0.text(t,x,y,h,al);
  s0.title_('İŞÇİ CİZGİLƏRİN CƏDVƏLİ',22.05,25.2,.5);s0.rect(C[0],yB,C[6],yT);for(let i=1;i<6;i++)s0.line([C[i],yB],[C[i],i===5?yT-hT:yT],'KONTUR');for(let i=0;i<=L0.length;i++)s0.line([C[0],yT-hT-rT*i],[C[6],yT-hT-rT*i],'KONTUR');
  tT('№',cT(0),yH);tT('Layihənin',cT(1),yH+.25,.27);tT('sıra sayı',cT(1),yH-.25,.27);tT(`BİRGÖZLÜ ${flat?'YASTI DİBLİ':'DAİRƏVİ'} DƏMİR-BETON BORU Ø${mm(DI)}mm`,cT(2),yH+.25,.35);tT(`TİP ${LAT(S.t)}, BAŞLIQ ${same?LAT(hd[0].id):LAT(hd[0].id)+' / '+LAT(hd[1].id)}, ${S84?'LAYİHƏ 1484':'SERİYA 3.501.1-144'}`,cT(2),yH-.35,.28);tT('VƏRƏQ №',cT(3),yH);tT('REVİZİYALAR №',(C[4]+C[6])/2,yH);
  L0.forEach((t,k)=>{const y=yT-hT-rT*(k+1.5);for(const i of[0,1,3])tT(String(k+1),cT(i),y);tT(t,C[2]+.35,y,.3,'MIDDLE_LEFT');tT('R.00',cT(4),y)});tT('TƏDRİS ÇERTYOJU, TİKİNTİ ÜÇÜN DEYİL',22.05,yB-1.3,.35);
  // вкладки: номера 9000NN шаблона, по порядку 0, 2, 3, 1, 4, 5, 6, 7, 8
  const vw=[[-50,...A3],pos[0],pos[1],[0,...Z1],pos[2],pos[3],pos[4],pos[5],pos[6],...(kv?[pos[7]]:[])].flatMap(([x,W,H_],i)=>[[`${900000.25+i}`,String(OX+x+W/2)],[`${910000.25+i}`,String(OY+H_/2)]]);
  const names=[['5_Portal divar','5_Borunun bashligi'],['6_Beton koynek','6_Yigma bloklar'],['7_Kanalin uzluyu','7_Spesifikasiya'],['4_Hidroizolyasiya','4_Hidroizolyasiya']];
  let t=w.save([...vw,['900099.25',String(OX+190)],['910099.25',String(OY+21)]]);for(const[a,b]of names)t=t.split(a).join(b);return t;
}
/* строки ведомости: [русский, азербайджанский, ед., труба, 2 оголовка, всего] */
window.ROWS2=r=>{const{S,V,hd}=r,f1=v=>v?fx(v,1):'–',f2=v=>v?fx(v):'–',A=S.S4?'A-II':'A-III',mono=S.base==='m',R=[['Разработка котлована','Xəndəyin qazılması','m³',f1(V.excB),f1(V.excH),f1(V.exc)],
  ['Звенья сборные ж/б B30, F200, W6','Yığma d/beton halqalar B30, F200, W6','m³',f2(V.ring),f2(V.hRing),f2(V.ring+V.hRing)],['Стенки сборные ж/б B20, F200','Yığma d/beton divarlar B20, F200','m³','–',f2(V.hWall),f2(V.hWall)],
  ['Блоки фундамента сборные B20','Özülün yığma blokları B20','m³',f2(V.found),f2(V.hFound),f2(V.found+V.hFound)],['Арматура A-I','Armatur A-I','kq',f1(V.a1),f1(V.hA1),f1(V.a1+V.hA1)],[`Арматура ${A}`,`Armatur ${A}`,'kq',f1(V.a2),f1(V.hA2),f1(V.a2+V.hA2)],
  ['Монолитный фундамент, бетон B20','Monolit özülün betonu B20','m³',f2(V.mono),f2(V.hMono),f2(V.mono+V.hMono)],['Лоток, монолитный бетон B20, F200, W6','Novun monolit betonu B20, F200, W6','m³','–',f2(V.hLot),f2(V.hLot)],['Цементный раствор М150','Sement məhlulu M150','m³',f2(V.mort),f2(V.hMor),f2(V.mort+V.hMor)],
  ['Гравийно-песчаная смесь','Çınqıl-qum qarışığı','m³',f2(V.grav),f2(V.hGrav),f2(V.grav+V.hGrav)],['Щебень или гравий, подготовка 10 см','Çınqıl yaxud qırmadaş hazırlığı','m³',f2(V.stone),f2(V.hStone),f2(V.stone+V.hStone)],['Обмазочная гидроизоляция','Sürtmə hidroizolyasiya','m²',f1(V.obm),f1(V.hObm),f1(V.obm+V.hObm)],['Оклеечная гидроизоляция (швы)','Yapışdırma hidroizolyasiya (tikişlər)','m²',f1(V.okl),f1(V.hOkl),f1(V.okl+V.hOkl)],['Просмолённая пакля','Bitumlu pakla','kq',f1(V.pak),'–',f1(V.pak)],
  ['Обратная засыпка котлована','Xəndəyin doldurulması','m³',f1(V.fillB),f1(V.fillH),f1(+f1(V.fillB)+ +f1(V.fillH)||V.fill)],['Защитная засыпка над трубой (входит в насыпь дороги)','Boru üstünə qoruyucu tökmə (qeyd 4)','m³','','',f1(V.prot)]];if(r.kv)R.push(['Кюветы у трубы: выемка (лист 9)','Boru yanında kanalların qazılması (vərəq 9)','m³','–',f1(V.k_exc),f1(V.k_exc)],['Укрепление кюветов, бетон B20, F200','Kanalların üzlüyü, beton B20, F200','m³','–',f2(V.k_con),f2(V.k_con)],['Щебень под укрепление, 10 см','Üzlüyün altında qırmadaş, 10 sm','m³','–',f2(V.k_gra),f2(V.k_gra)],['Арматура укрепления A-I','Üzlüyün armaturu A-I','kq','–',f1(V.k_reb),f1(V.k_reb)]);return R.filter(g=>g[5]!=='–')};
window.BUILD2=build;
}

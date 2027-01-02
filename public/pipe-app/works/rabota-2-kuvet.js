/* Работа 2: соединение кюветов с трубой. Если в файле дороги кюветов нет, ничего не делает.
   calc: отметки, углубление, укрепление и объёмы у входа и у выхода; draw: план, разрез и отдельный лист 9.
   Координаты как в расчёте: x вдоль трубы от оси дороги, вход в минусе. У каждого конца X = |x| наружу, y поперёк трубы.
   Укрепление: монолитный бетон B20 на щебне 10 см, 8 см на входе и 12 см на выходе (шифр 1484, вып. 0-2, док. 1484.0-2-14).
   Кювет, продолжающий трубу (вид S): углубление на 5 м, откосы укрепления 1:1, как в работе 1. Кювет вдоль дороги (вид A): откосы 1:1,5, дно у трубы расширено. */
{
const rnd=(v,n=3)=>Math.round((v+Number.EPSILON)*10**n)/10**n,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
/* 1484.0-2-14, лист 2: длина укрепления перед входом a и за выходом L (большее из двух), трубы меньше 1,0 м: 1484.0-2-13 */
const TAB=[[.75,1,2],[1,2,2],[1.25,2.5,2],[1.5,3,3],[2,3.5,4]],byD=(d,i)=>{if(d<=.75)return TAB[0][i];const k=TAB.findIndex(t=>d<=t[0]+1e-9),a=TAB[k-1],b=TAB[k];return rnd(a[i]+(b[i]-a[i])*(d-a[0])/(b[0]-a[0]),1)};
const TG=.1,T_=[.08,.12],REB=2.2,IMIN=.005,DEF=5;         // REB: кг арматуры на 1 м2 по таблице 1484.0-2-13, лист 3
function calc(d,r,pit){
  if(!d.kv)return null;const lin=d.kvLin!==false,S=r.S,out=[0,1].map(g=>{
    const K=(g===0)===(r.s>0)?'L':'R',c=d.kv[K];if(!c)return null;const q=g?1:-1,h=r.hd[g],ZT=g?r.ZR:r.ZL,zd=c.z,w=c.w,dz=rnd(zd-ZT),xe=rnd((g?r.XR:-r.XL)+(h.c||0)),br=r.br[g],bz=r.bz[g],m=r.m[g],mo=r.m0[g]||m,b0=h.c?h.l/2+h.p:Math.max(S.d/2,w/2),T=lin?T_[g]:0,G=lin?TG:0,grd=x=>r.gr(q*x);
    /* направление кювета в координатах конца: наружу и поперёк */
    const u=c.u?[c.u[0]*r.s*q,c.u[1]*r.s]:null,i=c.i===undefined||c.i===null?null:c.i/100,deep=dz>.01,warn=[];
    const base={g,K,q,zd,w,i,ZT,dz,xe,b0,T,G,lin,deep,hw:h.hw,grd,br,bz,toe:br+mo*(bz-zd),cap:ZT+h.HP+.25};let o;
    if(u&&!c.along&&u[0]>.05){                              // вид S
      const off=c.off,far=off>xe+.2,l=Math.hypot(...u),U=u.map(v=>v/l),H=[xe,0];let P1;if(far)P1=[off,0];else{const t=(xe-off)*U[0]+1;P1=[off+U[0]*t,U[1]*t]}
      const d1=[P1[0]-H[0],P1[1]-H[1]],OH=rnd(Math.hypot(...d1)),D1=[d1[0]/OH,d1[1]/OH],La=byD(S.d,g?2:1),E=c.edge??grd(off),t1=far?0:(P1[0]-off)*U[0]+P1[1]*U[1],ic=i||0;
      const zo=s=>zd-ic*(s-OH+t1),has=s=>!far||s>=OH,e=s=>s<OH&&far?grd(xe)+(E-grd(xe))*s/OH:E-ic*(s-OH+t1);
      let DL=La;if(deep)DL=g?(ic>IMIN+.002?cl(rnd(dz/(ic-IMIN),1),La,40):DEF):Math.max(DEF,La);if(far)DL=Math.max(DL,rnd(OH+.5,1));
      const ze=zo(DL),zn=s=>s<=DL?ZT+(ze-ZT)*s/DL:zo(s),LL=lin?(g?La:DL):0,mk=s=>s<=LL?1:1.5,bf=s=>s>=La?w/2:b0+(w/2-b0)*s/La;
      const at=s=>s<=OH?[H[0]+D1[0]*s,D1[1]*s]:[P1[0]+U[0]*(s-OH),P1[1]+U[1]*(s-OH)],nb=(()=>{const a=[-D1[1],D1[0]],b=[-U[1],U[0]],c_=[a[0]+b[0],a[1]+b[1]],L=Math.hypot(...c_),k=1/((a[0]*c_[0]+a[1]*c_[1])/L);return[a,b,[c_[0]/L*k,c_[1]/L*k]]})(),pt=(s,v)=>{const p=at(s),n=Math.abs(s-OH)<1e-6?nb[2]:s<OH?nb[0]:nb[1];return[p[0]+n[0]*v,p[1]+n[1]*v]};
      o={...base,type:'S',OH,La,DL:rnd(DL,2),LL,ze,I:(ze-ZT)/DL,zo,zn,e,has,mk,bf,E,pt,far,top:s=>bf(s)+mk(s)*Math.max(0,e(s)-zn(s)),otop:s=>w/2+1.5*Math.max(0,e(s)-zo(s)),lt:s=>Math.min(e(s),base.cap)};
      /* объёмы: выемка от земли или старого кювета, что уже вынуто котлованом, второй раз не считается */
      const ds=.05,dv=.04;let ex=0,con=0,fl=0;for(let s=ds/2;s<DL;s+=ds){const M=mk(s),b=bf(s),z=zn(s),ee=e(s),vm=Math.max(o.top(s),o.otop(s))+.4,k=Math.hypot(1,1/M)*1,tk=s<=LL?T+G:0,zl=o.lt(s);
        for(let v=-vm+dv/2;v<vm;v+=dv){const a=Math.abs(v),p=pt(s,v),old=Math.min(has(s)?Math.min(ee,Math.max(zo(s),zo(s)+(a-w/2)/1.5)):ee,pit(q*p[0],p[1]));let N=a<=b?z:z+(a-b)/M;if(N>=ee+tk*Math.hypot(1,1/M))continue;const t=N<=zl+1e-9||a<=b?(a<=b?tk:tk*Math.hypot(1,1/M)):0;if(N-t<old)ex+=(old-N+t)*ds*dv}
        if(s<=LL){const H_=Math.max(0,zl-z);fl+=(2*b+2*H_*Math.hypot(1,M))*ds}}
      con=fl;Object.assign(o,{exc:ex,con:con*T,gra:con*G,reb:lin?con*REB:0,area:con});
      if(deep&&g&&ic<=IMIN+.002)warn.push([`Кювет на выходе углублён на ${dz.toFixed(2)} м, а его уклон ${i===null?'в файле не найден':'мал'}: проверьте, что вода из углубления уходит.`,`Çıxışda kanal ${dz.toFixed(2)} m dərinləşdirilir, mailliyi isə ${i===null?'faylda tapılmadı':'azdır'}: suyun çıxıb getməsini yoxlayın.`,`The outlet ditch is deepened by ${dz.toFixed(2)} m, and its slope ${i===null?'was not found in the file':'is small'}: check that water drains from the deepened part.`]);
      if(deep&&!g)warn.push([`Кювет на входе углубить: дно у трубы ${ZT.toFixed(3)}, дальше подъём ${(o.I*100).toFixed(1)}% на ${o.DL.toFixed(1)} м до старого дна.`,`Girişdə kanalı dərinləşdirmək lazımdır: boru yanında dib ${ZT.toFixed(3)}, sonra ${o.DL.toFixed(1)} m-də ${(o.I*100).toFixed(1)}% qalxma.`,`Deepen the inlet ditch: bottom at the pipe ${ZT.toFixed(3)}, then a rise of ${(o.I*100).toFixed(1)}% over ${o.DL.toFixed(1)} m to the old bottom.`])}
    else{                                                   // вид A
      const ds=u&&i?Math.sign(u[1]*i)||1:1,ia=Math.abs(i||0),yc=h.hw,cf=r.cutF[g],La=byD(S.d,g?2:1);   // ds: в какую сторону по y кювет падает
      let Ld=0,Lu=0;const flow=ia>IMIN+.002;if(deep){if(g){Ld=flow?cl(rnd(dz/(ia-IMIN),1),1,40):DEF;Lu=cl(rnd(dz*10,1),1,DEF)}else Ld=Lu=DEF}
      const zo=y=>zd-ia*y*ds,arm=y=>y*ds>0?Ld:Lu,zn=y=>{if(!deep)return zo(y);const a=Math.abs(y),L=arm(y);if(a<=yc)return ZT;if(a>=yc+L)return zo(y);return ZT+(zo(Math.sign(y)*(yc+L))-ZT)*(a-yc)/L};
      const xi=y=>{const t=br+mo*(bz-zn(y));return cf?Math.min(t,Math.max(cf.xt(Math.abs(y)),br+m*(bz-zn(y)))):t},X0=xi(0)+w,Xw=Math.max(X0,xe+Math.max(w,.4)),bul=rnd(Xw-X0),Ly=rnd(2*bul),wide=y=>bul*cl(1-(Math.abs(y)-yc)/(Ly||1),0,1),xo=y=>(Math.abs(y)<=yc?X0:xi(y)+w)+(bul>0?wide(y):0);
      const ends=[-1,1].map(t=>t*(yc+Math.max(arm(t),Ly))),LY=lin?(g?yc+Math.min(Ly,La):yc+(deep?DEF:Math.min(La,Math.max(Ly,La)))):0,top=y=>{let x=xo(y);const z=zn(y);while(x<xo(y)+12&&z+(x-xo(y))/1.5<grd(x))x+=.02;return x},otop=y=>{const a=br+mo*(bz-zo(y))+w;let x=a;while(x<a+12&&zo(y)+(x-a)/1.5<grd(x))x+=.02;return x};
      o={...base,type:'A',ds,ia,yc,La,Ld,Lu,flow,zo,zn,xi,xo,X0,Xw,bul,Ly,ends,LL:LY,top,otop,cap:Math.min(base.cap,grd(Xw+1))};
      const hh=.06;let ex=0,ar=0;const y0=Math.min(ends[0],-LY),y1=Math.max(ends[1],LY);
      for(let y=y0+hh/2;y<y1;y+=hh){const z=zn(y),zz=zo(y),a=xi(y),b=xo(y),to=br+mo*(bz-zz),ln=Math.abs(y)<=LY,tk=ln?T+G:0,tp=Math.max(top(y),otop(y))+.3,x0=Math.abs(y)<=yc?xe:br,f=Math.hypot(1,1/1.5);
        for(let x=x0+hh/2;x<tp;x+=hh){const gz=grd(x),inn=bz-(x-br)/mo,old=Math.min(x<to?Math.max(zz,inn):Math.min(Math.max(gz,zz),Math.max(zz,zz+(x-to-w)/1.5)),pit(q*x,y));let N=x<a?Math.max(z,inn):x<=b?z:z+(x-b)/1.5;if(x>b&&N>gz)continue;const fl=x>=a&&x<=b,on=ln&&(fl||N<=o.cap),t=on?(fl?tk:tk*f):0;if(N-t<old)ex+=(old-N+t)*hh*hh;if(on)ar+=(fl?1:f)*hh*hh}}
      Object.assign(o,{exc:ex,con:ar*T,gra:ar*G,reb:lin?ar*REB:0,area:ar});
      if(deep&&g&&!flow)warn.push([`Кювет на выходе углублён на ${dz.toFixed(2)} м, а его уклон ${i===null?'в файле не найден':'мал'}: проверьте, что вода из углубления уходит.`,`Çıxışda kanal ${dz.toFixed(2)} m dərinləşdirilir, mailliyi isə ${i===null?'faylda tapılmadı':'azdır'}: suyun çıxıb getməsini yoxlayın.`,`The outlet ditch is deepened by ${dz.toFixed(2)} m, and its slope ${i===null?'was not found in the file':'is small'}: check that water drains from the deepened part.`]);
      if(deep&&g&&flow)warn.push([`Кювет на выходе у трубы углубить на ${dz.toFixed(2)} м, вниз по кювету на ${Ld.toFixed(1)} м.`+(dz/(ia-IMIN)>40?` Этого мало: нужно не меньше ${Math.ceil(dz/(ia-IMIN))} м, на листе показаны 40 м. Лучше поднять выход трубы.`:''),`Çıxışda kanalı boru yanında ${dz.toFixed(2)} m dərinləşdirmək lazımdır, axın boyu ${Ld.toFixed(1)} m.`+(dz/(ia-IMIN)>40?` Bu azdır: ən azı ${Math.ceil(dz/(ia-IMIN))} m lazımdır, vərəqdə 40 m göstərilib. Borunun çıxışını qaldırmaq yaxşıdır.`:''),`Deepen the outlet ditch at the pipe by ${dz.toFixed(2)} m, and ${Ld.toFixed(1)} m down the ditch.`+(dz/(ia-IMIN)>40?` This is not enough: at least ${Math.ceil(dz/(ia-IMIN))} m is needed, the sheet shows 40 m. It is better to raise the pipe outlet.`:'')]);
      if(deep&&!g)warn.push([`Кювет на входе у трубы углубить на ${dz.toFixed(2)} м, по ${DEF} м в обе стороны.`,`Girişdə kanalı boru yanında ${dz.toFixed(2)} m dərinləşdirmək lazımdır, hər tərəfə ${DEF} m.`,`Deepen the inlet ditch at the pipe by ${dz.toFixed(2)} m, ${DEF} m each way.`])}
    if(dz<-.01)warn.push([`Дно кювета ${g?'на выходе':'на входе'} ниже лотка трубы на ${(-dz).toFixed(2)} м${g?'':': вода у входа будет стоять, опустите трубу'}.`,`${g?'Çıxışda':'Girişdə'} kanalın dibi borunun novundan ${(-dz).toFixed(2)} m aşağıdır${g?'':': su girişdə qalacaq, borunu aşağı salın'}.`,`The ditch bottom ${g?'at the outlet':'at the inlet'} is ${(-dz).toFixed(2)} m below the pipe invert${g?'':': water will stand at the inlet, lower the pipe'}.`]);
    o.warn=warn;return o});
  return out.some(Boolean)?out:null}

/* ---------- чертёж ---------- */
const fx=(v,n=2)=>(+v).toFixed(n),cm=v=>String(Math.round(v*1000)/10),SD=o=>o.g?'Çıxışda':'Girişdə',KN=o=>o.K==='L'?'Sol':'Sağ';
/* полоса укрепления вдоль линии P (лист): бетон и щебень вниз, t в единицах листа */
const band=(s,hat,P,T,G,gs)=>{const off=t=>P.map((p,i)=>{const a=P[i-1]||p,b=P[i+1]||p,n=(a_,b_)=>{const l=Math.hypot(b_[0]-a_[0],b_[1]-a_[1])||1;return[(b_[1]-a_[1])/l,-(b_[0]-a_[0])/l]},m=i===0?n(p,b):i===P.length-1?n(a,p):(()=>{const u=n(a,p),v=n(p,b),c=[u[0]+v[0],u[1]+v[1]],l=Math.hypot(...c)||1,k=1/Math.max(.3,(u[0]*c[0]+u[1]*c[1])/l);return[c[0]/l*k,c[1]/l*k]})();const q=m[1]>0?-1:1;return[p[0]+m[0]*t*q,p[1]+m[1]*t*q]}),b=off(T),c=off(T+G);
  s.poly([...P,...[...b].reverse()],'BETON',true);hat(s,[...P,...[...b].reverse()],.05,45);s.poly(c,'CINQIL');s.grav([...b,...[...c].reverse()],gs)};
/* план: Q из координат трубы в лист; ln(a,b,слой,тип); lim(s или y): докуда рисовать */
function plan(o,Q,ln,o2={}){
  const q=o.q,F=(x,y)=>Q(q*x,y),seq=(P,l,lt)=>{for(let i=1;i<P.length;i++)ln(P[i-1],P[i],l,lt)};
  if(o.type==='S'){const L=o2.L||o.DL,st=[...new Set([0,o.OH,o.La,o.LL,o.DL,L].filter(v=>v<=L+1e-9).map(v=>rnd(v)))].sort((a,b)=>a-b),ed=(s,v)=>F(...o.pt(s,v));
    for(const t of[1,-1]){seq(st.map(s=>ed(s,t*o.bf(s))),'KUVET_YENI');const seg=(a,b,l)=>{const S=[a,...st.filter(s=>s>a+1e-6&&s<b-1e-6),b];seq(S.map(s=>ed(s,t*o.top(Math.max(a+1e-4,Math.min(b-1e-4,s))))),l)};
      if(o.LL>0)seg(0,Math.min(L,o.LL),o.lin?'BETON':'YAMAC');if(L>o.LL+.01)seg(o.LL,L,'YAMAC');
      if(o.LL<L)ln(ed(o.LL,t*o.top(Math.max(0,o.LL-1e-4))),ed(o.LL,t*o.top(o.LL+1e-3)),'YAMAC');
      let n=0;for(let s=.25;s<L;s+=.4,n++){if(Math.abs(s-o.OH)<.15)continue;const a=o.top(s),b=o.bf(s);ln(ed(s,t*a),ed(s,t*(n%2?b:(a+b)/2)),'YAMAC')}
      if(o.top(0)>o.hw+.05)ln(F(o.xe-.1,t*o.hw),ed(0,t*o.top(0)),'YAMAC')}
    if(o.lin&&L>=o.LL)ln(ed(o.LL,o.top(o.LL-1e-4)),ed(o.LL,-o.top(o.LL-1e-4)),'BETON');if(!o.lin||o.LL<o.DL)ln(ed(o.DL,w2(o)),ed(o.DL,-w2(o)),'KUVET_YENI')}
  else{const[a0,b0]=o2.Y||o.ends,a=Math.max(a0,-99),b=Math.min(b0,99),st=[a,b,0,...[-1,1].flatMap(t=>[t*o.yc,t*(o.yc+o.Ly),t*(o.yc+(t*o.ds>0?o.Ld:o.Lu))]),-o.LL,o.LL].filter(y=>y>=a-1e-9&&y<=b+1e-9).map(v=>rnd(v)).filter((v,i,l)=>l.indexOf(v)===i).sort((x,y)=>x-y),H=y=>Math.abs(y)<o.yc;
    for(let i=1;i<st.length;i++){const y=st[i-1],z=st[i];if(!(H(y)||H(z)))ln(F(o.xi(y),y),F(o.xi(z),z),'KUVET_YENI');ln(F(o.xo(y),y),F(o.xo(z),z),'KUVET_YENI');ln(F(o.top(y),y),F(o.top(z),z),'YAMAC')}
    for(const t of[1,-1]){const x=o.xi(t*o.yc);if(x<o.xe-.01)ln(F(x,t*o.yc),F(o.xe,t*o.b0),'KUVET_YENI')}
    let n=0;for(let y=a+.2;y<b;y+=.4,n++){const t=o.top(y),c=o.xo(y);if(t-c>.1)ln(F(t,y),F(n%2?c:(t+c)/2,y),'YAMAC')}
    if(o.lin)for(const t of[1,-1])if(o.LL<=Math.max(-a,b)+.01)ln(F(o.xi(t*o.LL),t*o.LL),F(o.xo(t*o.LL)+1.5*Math.max(0,o.cap-o.zn(t*o.LL)),t*o.LL),'BETON')}}
const w2=o=>o.w/2;
/* точка плана в зоне нового кювета: там старые линии не нужны. a = |x| наружу, y поперёк */
function inside(o,a,y){if(o.type==='A'){if(y<o.ends[0]||y>o.ends[1])return false;const e=Math.max(o.top(y),o.otop(y))+.08;return a>o.toe-.06&&a<e}
  if(a<o.xe)return false;const A=o.pt(0,0),B=o.pt(o.OH,0),C=o.pt(o.DL,0);for(const[p,q,s0,L]of[[A,B,0,o.OH],[B,C,o.OH,o.DL-o.OH]]){const l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<1e-6)continue;const u=[(q[0]-p[0])/l,(q[1]-p[1])/l],t=(a-p[0])*u[0]+(y-p[1])*u[1],v=Math.abs(-(a-p[0])*u[1]+(y-p[1])*u[0]);if(t>-.05&&t<l-.02&&v<Math.max(o.top(s0+cl(t,0,L)),o.otop(s0+cl(t,0,L)))+.08)return true}return false}
/* разрез по оси трубы, продолжение за оголовком; Pp(x,z) лист, k масштаб, xm: край листа |x|, c: {hat,gs,ter} */
function section(o,s,Pp,k,xm,c){
  const q=o.q,X=v=>q*(o.xe+v),P=(v,z)=>Pp(X(v),z),al=q>0?'BOTTOM_LEFT':'BOTTOM_RIGHT';
  if(o.type==='S'){const L=Math.max(0,xm-o.xe),D=Math.min(o.DL,L),Ll=Math.min(o.LL,L);if(o.lin&&Ll>.1)band(s,c.hat,[P(0,o.zn(0)),P(Ll,o.zn(Ll))],o.T*k,o.G*k,c.gs);
    s.line(P(0,o.ZT),P(D,o.zn(D)),'KUVET_YENI');if(L>D)s.line(P(D,o.zo(D)),P(L,o.zo(L)),'KUVET_YENI');const a=o.far?Math.min(o.OH,L):0;if(o.deep&&a<D)s.line(P(a,o.zo(a)),P(D,o.zo(D)),'NAZIK','DASHED');
    const E=[0,...(o.OH<L?[o.OH]:[]),L];s.poly(E.map(v=>P(v,o.e(v))),'YAMAC');let n=0;for(let v=.2;v<L;v+=.4/k,n++)s.line(P(v,o.e(v)),P(v,n%2?o.zn(v)+.03:(o.e(v)+o.zn(v))/2),'YAMAC');
    return{at:v=>P(v,o.zn(v)),mid:P(Math.min(D/2,L/2),o.zn(Math.min(D/2,L/2))),end:P(D,o.zn(D)),old:o.deep&&D>a+.3?P((a+D)/2,o.zo((a+D)/2)):null,al}}
  const xo=o.xo(0)-o.xe,t=o.top(0)-o.xe,zt=o.ZT+(t-xo)/1.5,zc=Math.min(o.cap,zt),xc=xo+1.5*(zc-o.ZT);if(o.lin)band(s,c.hat,[P(0,o.ZT),P(xo,o.ZT),P(xc,zc)],o.T*k,o.G*k,c.gs);
  s.poly([P(0,o.ZT),P(xo,o.ZT),P(t,zt)],'KUVET_YENI');
  const a=o.toe-o.xe,b=a+o.w,e=o.otop(0)-o.xe;if(o.deep||o.bul>.02)s.poly([P(Math.max(a,0),o.zd),P(Math.max(b,0),o.zd+(b<0?-b/1.5:0)),P(e,o.zd+(e-b)/1.5)],'NAZIK',false,'DASHED');
  return{mid:P(xo/2,o.ZT),end:P(xo,o.ZT),old:P((b+e)/2,o.zd+(e-b)/3),al,top:P(t,zt)}}

const flow=(s,a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],c=[b[0]-u[0]*.3,b[1]-u[1]*.3];s.line(a,c,'SU');s.poly([b,[c[0]-u[1]*.09,c[1]+u[0]*.09],[c[0]+u[1]*.09,c[1]-u[0]*.09]],'SU',true)};
/* ---------- лист 9 ---------- */
function sheet(kv,ctx){
  const{s,hat,DM,r,d,W,H}=ctx,L=kv.filter(Boolean),cw=(W-3.2)/L.length;
  L.forEach((o,n)=>{const x0=2.4+n*(cw+.4),x1=x0+cw-.4,cx=(x0+x1)/2,T=`${SD(o)}, ${KN(o).toLowerCase()} kanal`;s.title_(T.replace(/i/g,'İ').toUpperCase(),cx,H-1.5,.36);if(n)s.line([x0-.4,H-1],[x0-.4,11],'NAZIK','DASHED');
    /* ---- сечения ---- */
    const yS=H-2.7,C=[];
    if(o.type==='S'){const LE=Math.min(o.DL,o.LL>0?o.LL:o.DL)-1e-3;C.push({t:`KƏSİK 1-1, boru yanında`,s:.001},{t:`KƏSİK 2-2, ${fx(LE+1e-3,1)} m-də`,s:LE})}
    const wid=c=>o.type==='S'?2*Math.max(o.top(c.s),c.s>o.OH?o.otop(c.s):0)+1:0,hgt=c=>o.e(c.s)-o.zn(c.s);
    if(o.type==='S'){const k=[2,1.3333,1].find(k=>C.reduce((a,c)=>a+wid(c)*k+3.4,0)<cw-1&&Math.max(...C.map(hgt))*k<5.2)||1,D=DM(s,k,cm),tot=C.reduce((a,c)=>a+wid(c)*k+3.4,0);let x=cx-tot/2;
      for(const c of C){const ww=wid(c)*k+3.4,X0=x+ww/2+.5,b=o.bf(c.s),z=o.zn(c.s),e=o.e(c.s),h=e-z,M=o.mk(c.s),y0=yS-1.9-Math.max(...C.map(hgt))*k,G=(v,t)=>[X0+v*k,y0+t*k],tp=b+M*h,zl=o.lt(c.s)-z,vl=b+M*zl;s.title_(`${c.t}  M 1:${Math.round(100/k)}`,X0,yS,.27);
        if(o.LL>=c.s&&o.lin)band(s,hat,[G(-vl,zl),G(-b,0),G(b,0),G(vl,zl)],o.T*k,o.G*k,.0016);s.poly([G(-tp,h),G(-b,0),G(b,0),G(tp,h)],'KUVET_YENI');for(const t of[-1,1]){s.line(G(t*(tp+.3),h),G(t*(tp+.95),h),'TORPAQ');for(let i=0;i<3;i++){const a=G(t*(tp+.4+i*.18),h);s.line(a,[a[0]-.1,a[1]-.1],'TORPAQ')}if((b+M*h*.55)*k>1.15)s.ya(`1:${M}`,[X0+t*(b+M*h*.55-.16*M*0)*k-t*.42,y0+h*k*.55+.12],.22,'MIDDLE_CENTER',t*Math.atan(1/M)*180/Math.PI)}
        if(o.has(c.s)&&o.deep){const zz=o.zo(c.s)-z,w=o.w/2,e2=w+1.5*(h-zz);if(zz>.03)s.poly([G(-e2,h),G(-w,zz),G(w,zz),G(e2,h)],'NAZIK',false,'DASHED')}
        D(G(-tp,h),G(tp,h),G(0,h+.55/k));D(G(-b,0),G(b,0),G(0,-(o.T+o.G)-.75/k));D(G(-b,0),G(-tp,h),[G(-Math.max(tp,o.has(c.s)?o.otop(c.s):0)-.3,0)[0]-.5,0],90,cm(h));s.ya(`dib ${fx(z,3)}`,G(0,Math.min(.33,h*.5)),.22);s.ya(fx(e,3),G(tp+.6,h+.06),.2);x+=ww}}
    else{const k=[2,1.3333,1].find(k=>(o.top(0)-o.xe+2.9)*k+3.2<cw-.5&&(o.grd(o.top(0))-o.ZT)*k<5.2)||1,D=DM(s,k,cm),h=o.grd(o.top(0))-o.ZT,wd=(o.top(0)-o.xe+2.9)*k,X0=cx-wd/2+1.7*k,y0=yS-2.1-Math.max(h,1)*k,G=(v,z)=>[X0+v*k,y0+(z-o.ZT)*k],c=r.hd[o.g];
      s.title_(`KƏSİK 1-1, borunun oxu boyu  M 1:${Math.round(100/k)}`,cx,yS,.27);const P2=(x,z)=>G(o.q*x-o.xe,z);
      s.poly([G(-1.6,o.ZT),G(0,o.ZT)],'BETON');s.poly([G(-1.6,o.ZT-.2),G(0,o.ZT-.2),G(0,o.ZT)],'BETON');
      if(c.wing){s.poly([G(-Math.min(1.6,c.c),o.ZT+Math.min(c.zA,c.zB+(c.zA-c.zB)*Math.min(1,1.6/Math.max(.1,c.c)))),G(0,o.ZT+c.zB),G(0,o.ZT)],'BETON')}
      const a=section(o,s,P2,k,99,{hat,gs:.0016}),t=o.top(0)-o.xe;s.line(G(t,o.grd(o.top(0))),G(t+1,o.grd(o.top(0))),'TORPAQ');for(let i=0;i<4;i++){const p=G(t+.15+i*.2,o.grd(o.top(0)));s.line(p,[p[0]-.1,p[1]-.1],'TORPAQ')}
      const xo=o.Xw-o.xe;D(G(0,o.ZT),G(xo,o.ZT),G(0,o.ZT-o.T-o.G-.7/k));D(G(xo,o.ZT),G(t,o.grd(o.top(0))),G(0,o.ZT-o.T-o.G-.7/k),0,cm(t-xo));D(G(t,o.ZT),G(t,o.grd(o.top(0))),[G(t+1.15,0)[0],0],90);
      s.ya(`dib ${fx(o.ZT,3)}`,G(-.8,o.ZT+.08),.22);{const v=[(a.end[0]+a.top[0])/2,(a.end[1]+a.top[1])/2];s.ya('1:1.5',[v[0]-.28,v[1]+.16],.22,'MIDDLE_CENTER',33.7)}if(o.deep||o.bul>.02)s.lead([a.old,[a.old[0]-1.2,a.old[1]+1.5]],`mövcud kanal, dib ${fx(o.zd,3)}`,{al:'BOTTOM_RIGHT',h:.22,L:4.1});s.ya('yamac divarı',G(-.9,o.ZT+.3),.2)}
    /* ---- план узла ---- */
    {const S=o.type==='S',h=r.hd[o.g],R0=Math.max(r.S.RO+.3,h.A/2+.1),back=(h.c||0)+.75,yA=S?-Math.max(...[0,.5,1,1.5,2,3,4,5].filter(v=>v<=o.DL).map(v=>Math.abs(o.pt(v,-o.top(v))[1])),h.hw):o.ends[0]-.6,yB=S?Math.max(...[0,.5,1,1.5,2,3,4,5,o.DL].filter(v=>v<=o.DL).map(v=>Math.abs(o.pt(v,o.top(v))[1])),h.hw):o.ends[1]+.6,xB=S?Math.max(o.pt(o.DL,o.top(o.DL-.01))[0],o.pt(o.DL,-o.top(o.DL-.01))[0])+.4:Math.max(o.top(0),o.top(o.yc))+.3,xA=o.xe-back,w0=S?xB-xA:yB-yA,h0=S?yB-yA:xB-xA,k=[2,1.3333,1,.5].find(k=>w0*k<cw-2&&h0*k<9.4)||.5,yP=29.6-Math.max(0,(9.4-h0*k)/2),f=S?(o.q>0?(X,y)=>[cx+(X-(xA+xB)/2)*k,yP-.5-h0*k+(y-yA)*k]:(X,y)=>[cx-(X-(xA+xB)/2)*k,yP-.5-h0*k+(y-yA)*k]):(X,y)=>[cx+(y-(yA+yB)/2)*k,yP-.5-(X-xA)*k],Q=(x,y)=>f(o.q*x,y),D=DM(s,k,cm),F=(u,y)=>f(o.xe-(h.c||0)+u,y);
      s.title_(`Birləşmənin planı  M 1:${Math.round(100/k)}`,cx,29.8,.27);ctx.headPlan(s,F,k,h);for(const t of[1,-1])s.line(F(-h.tw,t*r.S.RO),f(xA,t*r.S.RO),'BETON','DASHED');s.line(f(xA-.2,0),f(S?o.xe+.5:o.xe+.3,0),'BORU_OX','DASHDOT');
      plan(o,Q,(a,b,l,lt)=>s.line(a,b,l,lt),{});const pl=[];levels(o,Q,(t,p,l)=>{if(pl.some(q=>Math.abs(q[0]-p[0])<1.2&&Math.abs(q[1]-p[1])<.26))return;pl.push(p);s.text(t,p[0],p[1],.2,'MIDDLE_CENTER',0,'YAZI')},1);
      if(S){D(f(o.xe,-o.b0),f(o.xe,o.b0),f(o.xe-.25,0),90);const e=o.pt(o.DL,0),m=o.pt(o.DL*.5,0);D(f(o.xe,0),f(e[0],0),[0,yP-.5-h0*k-.25],0,cm(o.DL));const d1=f(o.xe+1.4,.42),d2=f(o.xe+.4,.42);o.g?flow(s,d2,d1):flow(s,d1,d2)}
      else{const y=-o.yc,z=o.yc;D(f(o.Xw,y),f(o.Xw,z),[0,f(Math.max(o.top(0),o.top(z))+.1,0)[1]-.25]);if(o.deep)for(const t of[-1,1])D(f(o.xo(t*o.yc),t*o.yc),f(o.xo(t*(o.yc+(t*o.ds>0?o.Ld:o.Lu))),t*(o.yc+(t*o.ds>0?o.Ld:o.Lu))),[0,f(Math.max(o.top(0),o.top(z))+.1,0)[1]-.25]);const a=o.yc+1,x=(o.xi(a*o.ds)+o.xo(a*o.ds))/2-.5;flow(s,f(x,o.ds*a),f(x,o.ds*(a+.8)))}}
    /* ---- профиль дна ---- */
    const S=o.type==='S',a=S?0:o.ends[0]-1,b=S?o.DL+1.5:o.ends[1]+1,dn=S?(o.q<0?-1:1):1,Lp=b-a,kx=[2,1.3333,1,.6667,.5,.25].find(k=>k<=(cw-7.6)/Lp)||.25,kz=2,zn=S?o.zn:o.zn,zo=S?o.zo:o.zo,tx=x0+5.9,yT=18.2,zs=[];for(let t=a;t<=b+1e-6;t+=Lp/40)zs.push(zn(t),S&&!o.has(t)?zn(t):zo(t));const z0=Math.min(...zs),z1=Math.max(...zs),kzz=[2,1.3333,1,.5,.25].find(k=>k*(z1-z0)<=2.9)||.25,yb=yT-4.6,PX=t=>dn>0?tx+(t-a)*kx:tx+(b-t)*kx,PP=(t,z)=>[PX(t),yb+.9+(z-z0)*kzz];
    s.title_(`Kanalın dibinin uzununa profili  M üf. 1:${Math.round(100/kx)}, şaq. 1:${Math.round(100/kzz)}`,cx,yT+.1,.27);
    const st=S?[0,o.DL,b]:[a,...[-1,1].flatMap(t=>[t*o.yc,t*(o.yc+(t*o.ds>0?o.Ld:o.Lu))]),b].sort((x,y)=>x-y);s.poly(st.map(t=>PP(t,zn(t))),'KUVET_YENI');const A0=S&&o.far?o.OH:a;if(o.deep)s.poly([A0,b].map(t=>PP(t,zo(t))),'NAZIK',false,'DASHED');
    if(o.lin){const E=S?[0,Math.min(o.LL,o.DL)]:[-o.LL,...st.filter(t=>Math.abs(t)<o.LL-1e-6),o.LL],P=E.map(t=>PP(t,zn(t))).sort((p,q)=>p[0]-q[0]);band(s,hat,P,Math.max(.1,o.T*kzz),Math.max(.1,o.G*kzz),.0012)}
    if(!S){const v=PP(-o.b0,o.ZT),w=PP(o.b0,o.ZT);s.rect(v[0],v[1],w[0],v[1]+r.hd[o.g].d1*kzz>yT-.6?yT-.6:v[1]+r.hd[o.g].d1*kzz,'BETON','DASHED');s.ya('boru',[(v[0]+w[0])/2,v[1]+.25],.22)}else s.line(PP(0,o.ZT),[PX(0),PP(0,o.ZT)[1]+1.6],'BETON');
    const pc=v=>fx(Math.abs(v),3);if(S&&o.deep){const m=PP(o.DL*.55,zn(o.DL*.55));s.ya(`i=${pc(o.I)}`,[m[0],m[1]+.22],.22)}else if(!S&&o.deep&&o.Ld>1){const t=o.ds*(o.yc+o.Ld*.6),m=PP(t,zn(t));const g=(zo(o.ds*(o.yc+o.Ld))-o.ZT)/o.Ld;s.ya(`i=${pc(g)}`,[m[0],m[1]-.75],.22)}
    const rows=['Yeni dib, m','Mövcud dib, m','Dərinləşdirmə, m',S?'Başlıqdan məsafə, m':'Borunun oxundan, m'],yr=[0,1,2,3,4].map(i=>yb-.1-i*.62);s.rect(x0+.2,yr[4],PX(dn>0?b:a)+.75,yr[0]);for(const i of[1,2,3])s.line([x0+.2,yr[i]],[PX(dn>0?b:a)+.75,yr[i]]);s.line([tx-.7,yr[4]],[tx-.7,yr[0]]);rows.forEach((t,i)=>s.text(t,x0+.35,(yr[i]+yr[i+1])/2,.22,'MIDDLE_LEFT'));
    const pts=S?[0,o.DL,...(o.far?[o.OH]:[]),...(o.LL<o.DL?[o.LL]:[]),b,1,2,3,4]:[0,...st,-o.yc,o.yc,2,-2,4,-4,6,-6],dnE=[];for(const t of pts)if(t>=a-1e-9&&t<=b+1e-9&&dnE.every(v=>Math.abs(v-t)*kx>1.3)){dnE.push(t);const nw=S&&!o.has(t+1e-6),h=zo(t)-zn(t);[fx(zn(t),3),nw?'yoxdur':fx(zo(t),3),nw?'yeni':fx(Math.max(0,h)),fx(S?t:t+0)].forEach((v,i)=>s.ya(v,[PX(t),(yr[i]+yr[i+1])/2],.21,'MIDDLE_CENTER'));s.line([PX(t),yr[0]],[PX(t),yr[0]+.15])}});
  /* ---- объёмы и примечания ---- */
  const R=[['Kanalın qazılması','m³','exc',1],['Üzlük: monolit beton B20, F200','m³','con',2],['Üzlüyün altında qırmadaş, 10 sm','m³','gra',2],['Üzlüyün armaturu A-I','kq','reb',1]].filter(q=>q[2]==='exc'||L.some(o=>o[q[2]]>0)),X=[2.8,11.4,13,15.6,18.2,20.8],yt=10.1,rh=.7,v=(o,q)=>o?+fx(o[q[2]],q[3]):0;
  s.title_('Kanalların iş həcmləri',11.8,yt+.35,.3);s.rect(X[0],yt-.9-rh*R.length,X[5],yt);for(const a of X.slice(1,-1))s.line([a,yt],[a,yt-.9-rh*R.length]);['İşin adı','Vahid','Girişdə','Çıxışda','Cəmi'].forEach((t,i)=>s.text(t,(X[i]+X[i+1])/2,yt-.45,.25,'MIDDLE_CENTER'));
  R.forEach((q,j)=>{const y=yt-.9-rh*j;s.line([X[0],y],[X[5],y]);const a=v(kv[0],q),b=v(kv[1],q);[q[0],q[1],a?fx(a,q[3]):'–',b?fx(b,q[3]):'–',fx(a+b,q[3])].forEach((t,i)=>s.text(t,i?(X[i]+X[i+1])/2:X[0]+.15,y-rh/2,.25,i?'MIDDLE_CENTER':'MIDDLE_LEFT'))});
  const nt=['Qeydlər:','1. Ölçülər "sm" ilə, yüksəkliklər "m" ilə verilir.'];const add=t=>nt.push(`${nt.length}. ${t}`);
  if(L.some(o=>o.lin))add(`Üzlük: monolit beton B20, F200, ${L.filter(o=>o.lin).map(o=>`${o.g?'çıxışda':'girişdə'} ${Math.round(o.T*100)} sm`).join(', ')}, altında 10 sm qırmadaş (layihə 1484, buraxılış 0-2, sənəd 1484.0-2-14). Armatur sənədin cədvəli üzrə 2.2 kq/m².`);
  for(const o of L){if(o.type==='S')add(`${SD(o)} kanal borunun davamıdır.${o.deep?` Dib boru yanında ${fx(o.dz)} m dərinləşir, ${fx(o.DL,1)} m-də köhnə dibə çatır.`:''}${o.far?` İlk ${fx(o.OH)} m yeni kanaldır.`:''} Dibin eni ${cm(2*o.b0)} sm-dən ${cm(o.w)} sm-ə ${fx(o.La,1)} m-də keçir.`);
    else add(`${SD(o)} kanal yol boyudur.${o.deep?` Dib boru yanında ${fx(o.dz)} m dərinləşir, ${o.flow&&o.g?`axın boyu ${fx(o.Ld,1)} m-də, əks tərəfə ${fx(o.Lu,1)} m-də`:`hər tərəfə ${fx(o.Lu,1)} m-də`} köhnə dibə çatır.`:' Dib borunun novu ilə eyni səviyyədədir.'}${o.bul>.02?` Başlığın qarşısında dib ${cm(o.bul)} sm genişlənir.`:''}`)}
  add('Üzlüklə başlıq arasında eni 2 sm tikiş qoyulur, bitum mastikası ilə doldurulur.');add('Qəbul edilib (sənəddə yoxdur): dərinləşmənin uzunluğu, üzlüyün yamacı, dibin genişlənməsi. Hidravlik hesab aparılmayıb.');add('Qazma xəndəkdə artıq çıxarılan torpaqsız verilir.');
  s.notes(nt,L.length>1?21.6:2.8,L.length>1?yt+.5:yt-.9-rh*R.length-.35,L.length>1?W-21.6-19.6:W-22.4,.235)}

/* второй экземпляр листа 8 в шаблоне: вкладка 9 */
function addLayout(tpl){const L=tpl.replace(/\r/g,'').split('\n'),ix=(f,a=0)=>{for(let i=a;i<L.length;i++)if(f(i))return i;return-1},seed=ix(i=>L[i].trim()==='$HANDSEED')+2,sv=parseInt(L[seed],16);let n=sv;const map={};for(const h of['F97','F98','F99','F9A','F9B','F9C'])map[h]=(n++).toString(16).toUpperCase();L[seed]=n.toString(16).toUpperCase();
  const cp=(a,b)=>L.slice(a,b).map(t=>map[t]||t.replace('*Paper_Space7','*Paper_Space8').replace('8_Is hecmleri','9_Kanalin birleshmesi').replace(/^90000(8\.25)$/,'900009.25').replace(/^91000(8\.25)$/,'910009.25')),zero=i=>{while(L[i].trim()!=='0'||!/^[A-Z_]+$/.test(L[i+1]||''))i++;return i},back=i=>{while(L[i].trim()!=='0'||!/^[A-Z_]+$/.test(L[i+1]||''))i--;return i};
  // снизу вверх, чтобы номера строк не сдвигались
  const la=ix(i=>L[i]==='AcDbLayout'&&L[i+2]==='8_Is hecmleri'),l0=back(la),l1=zero(la),lay=cp(l0,l1),t=lay.findIndex((v,i)=>v.trim()==='71'&&lay[i+1].trim()==='9'&&lay.indexOf('AcDbLayout')<i);lay[t+1]='10';L.splice(l1,0,...lay);
  const di=ix(i=>L[i]==='8_Is hecmleri');L.splice(di+3,0,'  3','9_Kanalin birleshmesi',L[di+1],map.F9A);
  const b0=back(ix(i=>L[i]==='F97'&&L[i-1].trim()==='330'&&L[i+2]==='AcDbEntity')),eb=ix(i=>L[i]==='ENDBLK',b0),b1=zero(eb+1);L.splice(b1,0,...cp(b0,b1));
  const r0=back(ix(i=>L[i]==='*Paper_Space7')),r1=zero(r0+2);L.splice(r1,0,...cp(r0,r1));const ct=ix(i=>L[i]==='BLOCK_RECORD'&&L[i-1].trim()==='2');for(let i=ct;i<ct+14;i++)if(L[i].trim()==='70'){L[i+1]=String(+L[i+1]+1);break}
  return L.join('\n')}
/* отметки на плане: дно через 1 м у трубы, дальше реже */
function levels(o,Q,t,nar){const F=(x,y)=>Q(o.q*x,y);
  if(o.type==='S')for(let s=.5;s<=o.DL;s+=1){const c=F(...o.pt(s,0));t(fx(o.zn(s),3),c,'KUVET_YENI');if(!nar)for(const g of[1,-1]){const p=F(...o.pt(s,g*o.top(s))),d=Math.hypot(p[0]-c[0],p[1]-c[1]);t(fx(o.e(s),3),[p[0]+(p[0]-c[0])/d*.5,p[1]+(p[1]-c[1])/d*.5],'YAZI')}}
  else{if(nar)t(fx(o.ZT,3),F((Math.max(o.xe,o.xi(0))+o.Xw)/2,0),'KUVET_YENI');for(const g of[-1,1]){const L=o.yc+Math.max(o.Ly,g*o.ds>0?o.Ld:o.Lu);for(let y=L-(L-o.yc>3?1:.3);y>=o.yc+.6;y-=L>6?2:1.2)t(fx(o.zn(g*y),3),F((o.xi(g*y)+o.xo(g*y))/2,g*y),'KUVET_YENI')}}}
const pc=v=>fx(Math.abs(v),3);
function label(o,Q){const c=o.type==='S'?o.pt(Math.min(2,o.DL),o.top(Math.min(2,o.DL))):[o.top(0),0],n=o.lin?`, beton üzlük h=${Math.round(o.T*100)} sm`:'';return[Q(o.q*c[0],c[1]),`${o.deep?'Dərinləşdirilən kanal':'Kanal'}${o.type==='S'&&o.deep?`, i=${pc(o.I)}`:''}${n}`]}
const note=o=>`dib ${fx(o.ZT,3)}${o.deep&&o.type==='S'?`, i=${pc(o.I)}, L=${fx(o.DL,1)} m`:''}`;
window.KUVET2={calc,plan,inside,section,sheet,addLayout,levels,label,note};
}

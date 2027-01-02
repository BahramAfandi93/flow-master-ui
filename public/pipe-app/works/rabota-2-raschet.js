/* Работа 2: расчёт одноочковой круглой ж/б трубы, типы Т1-Т8, оголовки О1-О5. Таблицы в rabota-2-dannye.js, типы и пределы насыпи в rabota-2.js.
   Ось x вдоль трубы: 0 = ось дороги, вход со стороны минуса; u от лицевой грани портала наружу; z от лотка. Метры. */
{
const A=window.DATA2,rnd=(v,n=3)=>Math.round((v+Number.EPSILON)*10**n)/10**n,PI=Math.PI,D2=PI/180;
const interp=(P,x)=>{if(x<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++){const[a,za]=P[i-1],[b,zb]=P[i];if(x<=b)return b>a?za+(zb-za)*(x-a)/(b-a):zb}return P[P.length-1][1]};
const mix=(a,b,w)=>typeof a==='number'?rnd(a+(b-a)*w,4):Array.isArray(a)?a.map((v,i)=>mix(v,b[i],w)):a&&typeof a==='object'?Object.fromEntries(Object.keys(a).map(k=>[k,mix(a[k],b[k],w)])):a;
/* диаметры не из серии: 0,6 и 0,8 по 0,5 и 0,75; 1,2 по 1,0 и 1,5 */
const ST={.6:[.5,.75,.4],.8:[.5,.75,1.2],1.2:[1,1.5,.4]}, by=(t,d)=>{if(t[d]!==undefined)return t[d];const s=ST[d];return s&&t[s[0]]!==undefined?mix(t[s[0]],t[s[1]],s[2]):undefined};
const SOIL={fill:[.67,1,1.25],sand:[.5,1,1],sandy:[.25,.67,.85],loam:[0,.5,.75],clay:[0,.25,.5],loess:[0,.5,.5]}; // СНиП 12-04-2002, 5.2.6
const GAP=.03,C20=Math.cos(20*D2),S20=Math.sin(20*D2),poly=a=>Math.abs(a.reduce((s,p,i)=>{const q=a[(i+1)%a.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);
const MK={.5:['ЗК1'],.75:['ЗК2'],1:['ЗК3','ЗК4'],1.25:['ЗК5','ЗК6','ЗК7'],1.5:['ЗК8','ЗК9','ЗК10'],2:['ЗК11','ЗК12','ЗК13']},MF={1.5:['ЗКП5','ЗКП6','ЗКП7'],2:['ЗКП8','ЗКП9','ЗКП10']};
const blk=(m,n,doc,v,name)=>({m,n,doc,V:v[0],a1:v[1],a2:v[2],t:v[3],name});

/* ---------- выбор трубы: сечение, звенья, оголовки ---------- */
function spec(q){
  const T=window.RABOTA2.TYPES.find(t=>t.id===q.t),d=+q.dn,c=T.d[d],i=Math.max(0,c.w.findIndex(a=>a[0]===+q.w)),wt=c.w[i][0]/100,flat=!!T.flat,base=T.base,star=!!c.star,own=!!T.own,small=d<.9,S4=!flat&&(small||T.id==='Т3'&&d<2);
  const OD=rnd(d+2*wt),RO=OD/2,RI=d/2,b=c.b[i],key=(x,w)=>`${x}/${w}`,W=c.w[i][0],s=ST[d];
  const DOC=flat?'3.501.1-144.0-2':S4?'3.501.1-144.0-4':'1484.0-2';
  /* звено длиной L: [V,A-I,рабочая,масса] */
  const mk=star?null:(flat?MF:MK)[d][i],tab=flat?A.RF:S4?A.R4:A.R,rings={};
  const perm=(x,k)=>{const m=MK[x][Math.min(k,MK[x].length-1)],o=(S4?A.R4:A.R)[m],L=o[3]?3:o[2]?2:1;return o[L].map(v=>v/L)};
  const rv=L=>{if(mk)return tab[mk][L];const V=PI*(d+wt)*wt*L,[,a1,a2]=d===.8?mix(perm(.75,0),perm(1,0),.2):mix(perm(s[0],i),perm(s[1],i),s[2]);return[rnd(V,2),rnd(a1*L,1),rnd(a2*L,1),rnd(V*2.5,1)]};
  const ring=L=>({m:(mk||`Z${Math.round(d*1000)}-${W}`)+'.'+Math.round(L*100)+(mk?'':'*'),doc:mk?(flat?'3.501.1-144.1 01.00.00':S4?'ОСТ 35-27.1-85':'1484.1-01'):'interpolyasiya',L,v:rv(L)});
  /* секции: L длина, r звенья, g зазор внутри, f куски фундамента */
  let MD;if(base==='c')MD=(small?(d<.7?[1]:[1,3]):S4||flat?[2,3]:[1,1.5,2]).map(L=>({L,r:[L],g:0}));
  else if(!flat)MD=[{L:2.01,r:[1,1],g:.01,f:['201']},{L:3.02,r:[1,1,1],g:.01,f:['302']}];
  else if(base==='p')MD=[{L:3.01,r:[3],g:0,f:['№43','№43']},{L:4.02,r:[2,2],g:.02,f:['№44','№43','№44']},{L:5.03,r:[2,3],g:.03,f:['№43','№43','№42']}];
  else MD=[{L:3,r:[3],g:0},{L:4.01,r:[2,2],g:.01},{L:5.01,r:[2,3],g:.01}];
  /* поперечное сечение основания */
  const o={};let hf,hh,bs;                                  // hf низ фундамента, hh дно котлована, bs ширина по низу
  const arc=(r,a,n=24)=>[...Array(n+1)].map((_,j)=>{const t=-a+2*a*j/n;return[r*Math.sin(t),RI-r*Math.cos(t)]});
  if(base==='c'&&!flat){const cu=d<.6?.3:rnd(.3+wt),S=c.a[i],W2=c.W[i]/2,ob=b/2+cu,ya=Math.sqrt(RO*RO-(RI-S)**2);hf=hh=cu;bs=b;
    Object.assign(o,{cu,S,W2,ob,lo:y=>-cu+Math.max(0,y-b/2),up:y=>y<=W2?S:S*(ob-y)/(ob-W2),yw:ob,grav:[[-b/2,-cu],[b/2,-cu],[ob,0],[W2,S],...arc(RO,Math.asin(ya/RO)).reverse(),[-W2,S],[-ob,0]]})}
  else if(base==='c'){const z0=-wt-.01,cu=rnd(wt+.31);hf=hh=cu;bs=b;Object.assign(o,{cu,ob:b/2+.15,lo:y=>-cu+Math.max(0,y-b/2),up:y=>z0-Math.max(0,y-b/2),yw:b/2+.15,grav:[[-b/2,-cu],[b/2,-cu],[b/2+.15,-cu+.15],[b/2,z0],[-b/2,z0],[-b/2-.15,-cu+.15]]})}
  else if(flat){const z0=-wt-.02,t=base==='p'?.2:.3;hf=rnd(-z0+t);hh=rnd(hf+.1);bs=b;Object.assign(o,{lo:()=>-hh,up:()=>z0,yw:b/2,found:[[-b/2,-hf],[b/2,-hf],[b/2,z0],[-b/2,z0]]})}
  else if(base==='m'){const r=RO+.02,a=50*D2,CT={1:[.56,.56],1.25:[.62,.63,.64],1.5:[.68,.69,.71],2:[.8,.81,.83]};hf=rnd(wt+.32);hh=rnd(hf+.1);bs=b;
    const ye=r*Math.sin(a),ze=RI-r*Math.cos(a),zs=(small?ze:(by(CT,d)[i]??.6)-hf)-.18,P=arc(r,a);
    Object.assign(o,{zs,lo:()=>-hh,up:y=>y<ye?ze:ze-(ze-zs)*(y-ye)/(b/2-ye),yw:b/2,found:[[-b/2,-hf],[b/2,-hf],[b/2,zs],...P.reverse(),[-b/2,zs]]})}
  else{const BM=d===1?'БЛ1':d===1.25?(i<2?'БЛ2':'БЛ3'):d===1.5?(i<2?'БЛ4':'БЛ5'):d===2?['БЛ6','БЛ7','БЛ8'][i]:null,B=BM?A.BL[BM]:mix(A.BL.БЛ1,A.BL.БЛ4,.4),[ga,gb,gc,ge,gf,gR]=B.g.map(v=>v/1000);
    hf=rnd(wt+.27);hh=rnd(hf+.1);bs=ga;const zt=gb-hf,zc=gc-hf,cz=-hf+.25+gR,an=Math.asin(ge/2/gR),P=[...Array(25)].map((_,j)=>{const t=an-2*an*j/24;return[gR*Math.sin(t),cz-gR*Math.cos(t)]});
    Object.assign(o,{BM:BM||'LB1200*',B,bd:BM?'1484.1-14':'interpolyasiya',lo:()=>-hh,up:y=>y<ge/2?zt:zt-(zt-zc)*(y-ge/2)/(ga/2-ge/2),yw:ga/2,found:[[-ga/2,-hf],[ga/2,-hf],[ga/2,zc],...P,[-ga/2,zc]]})}
  o.stone=base==='c'?null:[[-bs/2,-hh],[bs/2,-hh],[bs/2,-hf],[-bs/2,-hf]];
  /* наружный контур звена снизу (плоское дно) */
  const fa=flat?(d===2?.8:.6):0,z0=-wt-.01;let foot=null;
  if(flat){const Dd=Math.hypot(fa,RI-z0),th=Math.atan2(z0-RI,fa)+Math.acos(RO/Dd);foot={a:fa,z0,th,yt:RO*Math.cos(th),zt:RI+RO*Math.sin(th)}}
  const ringLow=y=>{if(!flat||y>=foot.yt)return y<RO?RI-Math.sqrt(RO*RO-y*y):null;return y<=fa?z0:z0+(foot.zt-z0)*(y-fa)/(foot.yt-fa)};
  /* на 1 м трубы */
  let pm;if(flat){const f=A.PF[key(d,W)];pm={okl:f.r[3],pak:f.r[4],obm:f[base][0],mort:base==='c'?0:f[base][base==='p'?4:3]}}
  else{const t=S4?A.PM4:A.PM,g=(x,w)=>{const v=t[key(x,w)];return S4?v:v[base]},v=star?(d===.8?mix(g(.75,8),g(1,10),.2):mix(g(s[0],s[0]<1?8:[10,12][i]),g(s[1],s[1]<1?8:[14,16][i]),s[2])):g(d,W);pm={okl:v[0],obm:v[1],pak:v[2],mort:own?.02*2*(RO+.02)*50*D2:base==='c'?0:v[base==='b'?3:4]};
    if(own)pm.obm=PI*OD*260/360+2*(o.zs+hf)}
  const Agr=o.grav?poly(o.grav):0,Amo=base==='m'?poly(o.found):0,Ast=o.stone?poly(o.stone):0;
  return{T,t:T.id,d,i,wt,W,flat,base,star,own,small,S4,OD,RO,RI,top:rnd(d+wt),b,bs,hf,hh,sec:o,foot,ringLow,ring,MD,pm,Agr,Amo,Ast,DOC,Hmax:c.w[i][1],mk:mk||`Z${Math.round(d*1000)}-${W}*`}
}
/* оголовок: вся геометрия в метрах */
function head(id,S){
  const{d,wt,S4,base,flat,RI,RO}=S,cm=v=>v.map(x=>x/1000);let h;
  const nm={wall:'Portal divar',wing:'Yamac divarı',cone:'Başlığın konik halqası',block:'Portallı başlıq halqası',bl:'Konik halqanın özül bloku',scr:'Ekran bloku',pl:'Özül plitəsi'};
  if(id==='О1'){const g=by({.5:[1.5,.85,1,.425,.25],.75:[2.26,1.1,1.25,.7,.37]},d),m=d===.5?'СТ8':d===.75?'СТ9':`PD${d*1000}*`,v=by({.5:A.WALL4.СТ8,.75:A.WALL4.СТ9},d);
    h={id,kind:'w',A:g[0],HP:rnd(g[1]),HB:rnd(g[2]),yb:g[3],zt:g[4],tw:.3,e:.15,pl:.3,c:0,l:d,p:0,d1:d,b1:2*g[3],wall:{m,a:g[0],b:g[1]+g[2]},blocks:[blk(m,1,S.star?'interpolyasiya':`3.501.1-144.1 ${d===.5?12:13}.00.00`,v,nm.wall)],hv:{...by(A.HV4.О1,d),stone:rnd(2*g[3]*.3*.1,2)},doc:'0-4 08',zc:g[0]/2-d/2-.05};
    h.ZB=h.HB;h.wing=null}
  else if(id==='О2'||id==='О3'){const k=id==='О3',x=k?{1:['СТК6',['СТК11'],'ЗК14.132',1.2],1.25:['СТК7',['СТК12'],'ЗК15.132',1.5],1.5:['СТК8',['СТК13'],'ЗК16.132',1.8],2:['СТК9',['СТК14','СТК15'],'ЗК17.132',2.4]}:{1:['СТК5',['СТК10']],1.25:['СТК6',['СТК11']],1.5:['СТК7',['СТК12']]},four=m=>m==='СТК14'||m==='СТК15'||m==='СТК9'?m:'СТ'+(+m.slice(3)>9?+m.slice(3)-6:+m.slice(3)+5),f=x=>S4?x:x;
    const P0=(()=>{const R=z=>{const[w,wi,co,d1]=x[z],G=A.WALL[w].g,w0=A.WING[wi[0]].g;return{wall:cm(G.slice(0,3)),d1:d1||z,wv:S4?A.WALL4[four(w)]:A.WALL[w].v,wing:z===2?[4.19,.5,3.74,1.43]:[w0[0]/1000,.5,w0[1]/1000,w0[3]/1000],wgv:wi.map(m=>S4?A.WING4[four(m)]:A.WING[m].v),cv:co?(S4?A.CONE4:A.CONE)[co]:[0,0,0,0]}};const s=ST[d];return x[d]?R(d):mix(R(s[0]),R(s[1]),s[2])})();
    const g=by(k?{1:[S4?1.8:1.78,1.26,.62,1.7],1.25:[S4?2.27:2.26,1.6,.8,2.1],1.5:[S4?2.76:2.74,1.94,.97,2.4],2:[3.66,2.58,1.3,3]}:{1:[1.47,1.06,.51,1.5],1.25:[S4?1.8:1.78,1.26,.62,1.7],1.5:[2.26,1.6,.8,2.1]},d),HB=d===2?1.24:1.22,M=x[d],nw=m=>S4?four(m):m;
    const wm=M?nw(M[0]):`PD${d*1000}*`,gm=M?M[1].map(nw):[`YD${d*1000}*`],co=k?(M?M[2]:`KH${d*1000}*`):null,dw=S4?'3.501.1-144.1 14.00.00':'1484.1-22',dg=S4?'3.501.1-144.1 15.00.00':'1484.1-42',st=!M&&'interpolyasiya';
    h={id,kind:k?'k':'c',A:P0.wall[0],HB,HP:rnd(P0.wall[1]-HB),ch:P0.wall[2],tw:.35,cl:k?1.32:0,e:k?.35+.01+1.32+GAP:.36,pl:base==='c'?1:1.7,c:g[0],l:g[1],p:g[2],b1:base==='c'&&d===2?3.3:g[3],d1:P0.d1,ZB:HB,
      wall:{m:wm,a:P0.wall[0],b:P0.wall[1],c:P0.wall[2]},cone:co,wingM:gm,wing:{A:P0.wing[0],f:.5,B:P0.wing[2],C:P0.wing[3],j:d===2?2.9:0},blocks:[]};
    if(k)h.blocks.push(blk(co,1,st||(S4?'ОСТ 35-27.1-85':'1484.1-01'),P0.cv,nm.cone));h.blocks.push(blk(wm,1,st||dw,P0.wv,nm.wall));gm.forEach((m,j)=>h.blocks.push(blk(m+' l, p',2,st||dg,P0.wgv[j],nm.wing)));
    if(k&&base==='b'){const B={1:'БЛ9',1.25:'БЛ10',1.5:'БЛ11',2:'БЛ12'}[d],v=B?A.BL[B].V:mix(A.BL.БЛ9.V,A.BL.БЛ11.V,.4);h.bl={m:B||'LBK1200*',g:(B?A.BL[B].g:mix(A.BL.БЛ9.g,A.BL.БЛ11.g,.4)).map(v=>v/1000)};h.blocks.push(blk(h.bl.m,1,st||'1484.1-14',[v[0],v[1],0,v[2]],nm.bl))}
    h.hv=by(S4?A.HV4[id]:A.HV[id][base],d);h.doc=S4?(k?'0-4 10':'0-4 09'):`0-2-${k?{c:{2:46},b:{1:49,1.25:52,1.5:55,2:58},m:{1:61,1.25:64,1.5:67,2:70}}[base][d]||(base==='b'?'49, 55':'61, 67'):base==='b'?74:75}`}
  else{const k=id==='О5',m=k?(d===2?'ЗКП14.170':'ЗКП13.170'):(d===2?'ЗКП18.170':'ЗКП17.170'),G=A.HG[m],g=(k?{1.5:[2.76,1.7,.34,1.94,.97,3.22],2:[3.84,2.43,.23,2.58,1.37,4.37]}:{1.5:[2.27,1.38,.46,1.64,.8,2.7],2:[3.01,1.89,.47,2.18,1.07,3.49]})[d],L=A.LOW[id][d],mo=base==='m',D=rnd(wt+(mo?.32+L.t:base==='p'?1.22:1.21));
    const wg=d===2?[k?'№58':'№57','№59']:[k?'СТ3':'№108'],scr='Ф264';
    h={id,kind:'b',A:(k?{1.5:2.1,2:2.74}:{1.5:1.8,2:2.34})[d],HP:rnd(g[1]+g[2]+.2),HB:D,ZB:rnd(.5+L.q),q:L.q,tw:.35,bl:1.7,ch:0,e:1.7+GAP,pl:1.7,c:g[0],l:g[3],p:g[4],b1:mo?(k?{1.5:3.3,2:3.94}:{1.5:3,2:3.54})[d]:3.02,bf:mo?(k?{1.5:2.3,2:2.94}:{1.5:2,2:2.54})[d]:0,d1:k?(d===2?2.4:1.8):d,
      hg:{...G},wall:{m},cone:null,wingM:wg,wing:{A:g[5],f:d===2?.4:.5,B:rnd(.7+g[1]+L.q),C:rnd(.7+L.q),j:d===2?(k?2.77:1.89)-.15:0},
      blocks:[blk(m,1,`3.501.1-144.1 ${k?'03':'04'}.00.00`,A.HF[m],nm.block),...wg.map(w=>blk(w+' l, p',2,w==='СТ3'?'3.501.1-144.1 05.00.00':'3.501-104, hissə 3',A.WING[w].v,nm.wing))],scr:mo?null:scr};
    if(!mo)h.blocks.push(blk(scr,1,'3.501.1-126, bur. 1',[A.SCREEN.V,A.SCREEN.a1,A.SCREEN.a2,A.SCREEN.t],nm.scr));if(base==='p')h.blocks.push(blk('№44',1,'3.501-104, hissə 3',A.PL['№44'].v,nm.pl));
    h.hv=A.HV[id][base][d];h.doc=`0-2 ${(k?{c:16,p:19,m:22}:{c:13,p:14,m:15})[base]}`}
  /* крыло в плане: точка по длине a и толщине t */
  if(h.wing){const wy=h.l/2+h.p,W0=[h.c-h.wing.A*C20,wy-h.wing.A*S20];h.W0=W0;h.wpt=(a,t)=>[W0[0]+a*C20-t*S20,W0[1]+a*S20+t*C20];h.NOT=[[.37,0],[h.wing.A,0],[h.wing.A,.3],[0,.3],[0,.22],[.33,.10],[.30,.025]];h.hw=rnd(h.wpt(h.wing.A,.3)[1]);
    h.zA=rnd(h.wing.B-h.ZB);h.zB=rnd(h.wing.C-h.ZB);h.wtop=a=>a<=h.wing.f?h.zA:h.zA-(h.zA-h.zB)*(a-h.wing.f)/(h.wing.A-h.wing.f)}
  else h.hw=h.A/2;
  h.pd=rnd(Math.max(h.HB,h.ZB)+.1);                       // дно котлована оголовка под лотком
  return h
}

function calc(d,chk){                                   // chk: только проверить, что труба встаёт
  const P=window.RABOTA2.TYPES.find(t=>t.id===d.t)?.d[+d.dn];if(!P)return{error:['Такой трубы нет.','Belə boru yoxdur.','There is no such pipe.']};
  const S=spec(d),{wt,RO,RI,top,sec,hh,base}=S,hd=[head(d.o,S),head(d.o2||d.o,S)];
  const lr=d.dir!=='RL',LA=lr?'L':'R',LB=lr?'R':'L',s=lr?1:-1,half=[d['half'+LA],d['half'+LB]],ed=[d['edge'+LA],d['edge'+LB]],br=[d['brow'+LA],d['brow'+LB]],bz=[d['browZ'+LA],d['browZ'+LB]],m=[d['m'+LA],d['m'+LB]];
  const GR=d.ground.map(p=>[s*p.x,p.z]).sort((a,b)=>a[0]-b[0]),gr=x=>interp(GR,x),i0=d.slope/100,ZR=d.zOut;
  // нужное расстояние до лицевой грани портала: берма от откоса не меньше 0,8 м (0-0, п. 7.1.8)
  const need=(k,z)=>br[k]+m[k]*(bz[k]-z-hd[k].HP)+.8,E=hd[0].e+hd[1].e,M=S.MD,req0=need(0,ZR)+need(1,ZR)-E;let best=null;
  const cnt=Math.ceil((req0+8)/M[M.length-1].L)+2,mx=M.map(a=>Math.ceil((req0+8)/a.L)+1);
  const tryN=n=>{const N=n.reduce((a,b)=>a+b,0);if(!N)return;const LB=n.reduce((a,c,j)=>a+c*M[j].L,0)+GAP*(N-1),LEN=rnd(LB+E),req=need(0,ZR+i0*LEN)+need(1,ZR),ex=LEN-req;if(ex<-1e-6)return;const sc=ex+.05*N;if(!best||sc<best.sc-1e-9)best={sc,n,N,LB,LEN,ex}};
  for(let a=0;a<=Math.min(mx[0],M.length>1?6:1e9);a++){if(M.length===1){tryN([a]);continue}for(let b=0;b<=(M.length>2?6:mx[1]);b++){if(M.length===2){tryN([a,b]);continue}const lo=Math.max(0,Math.floor((req0-a*M[0].L-b*M[1].L)/(M[2].L+GAP))-1);for(let c=lo;c<=lo+3;c++)tryN([a,b,c])}}
  if(!best)return{error:['Не удалось подобрать звенья.','Halqaları seçmək mümkün olmadı.','Could not select the rings.'],why:[{c:'rings'}]};const bad=[],no=(c,error)=>bad.push([c,error]);
  const{LEN,ex,N}=best,ZL=rnd(ZR+i0*LEN),I=(ZL-ZR)/LEN,XR=rnd(need(1,ZR)+ex/2),XL=rnd(XR-LEN),inv=x=>ZL-(x-XL)*I;
  const Hs=[bz[0]-inv(-br[0]),bz[1]-inv(br[1])],H=Math.max(...Hs),Hq=S.small?Math.min(H,Math.max(d.axis,...ed)-Math.min(inv(0),inv(half[1]))-.3):H; // в серии верх покрытия на 0,3 м выше бровки: для малых труб сравниваем полную высоту до верха
  if(Hq>S.Hmax+1e-6)no({c:'high',H:Hq,m:S.Hmax,t:d.t,d:+d.dn,w:+d.w},[`Насыпь ${Hq.toFixed(2)} м, а эта труба рассчитана до ${S.Hmax} м.`,`Tökmə ${Hq.toFixed(2)} m-dir, bu boru isə ${S.Hmax} m-ə qədər hesablanıb.`,`The fill is ${Hq.toFixed(2)} m, but this pipe is calculated for up to ${S.Hmax} m.`]);
  for(const k of[0,1]){const z=k?ZR:ZL,g=bz[k]-z-hd[k].HP;if(g<-1e-6)no({c:'head',h:hd[k].id,d:+d.dn,k,z:z+hd[k].HP,b:bz[k]},[`Верх оголовка ${hd[k].id} ${k?'на выходе':'на входе'} выше бровки на ${(-g).toFixed(2)} м. Опустите трубу или выберите меньший диаметр.`,`${hd[k].id} başlığının üstü ${k?'çıxışda':'girişdə'} yolun qaşından ${(-g).toFixed(2)} m yuxarıdır. Borunu aşağı salın və ya kiçik diametr seçin.`,`The top of headwall ${hd[k].id} ${k?'at the outlet':'at the inlet'} is ${(-g).toFixed(2)} m above the shoulder. Lower the pipe or choose a smaller diameter.`])}
  const ax=d.axis,PAV=d.pav,low=x=>x<0?ax-PAV+(ed[0]-ax)/half[0]*-x:ax-PAV+(ed[1]-ax)/half[1]*x,cov=x=>low(x)-inv(x)-top,cover=Math.min(cov(-half[0]),cov(0),cov(half[1]));
  /* серия считает 0,5 м от верха трубы до верха одежды (0-4 02); до низа одежды меньше 0,5 м только предупреждение */
  if(cover<-5e-4||cover+PAV<.5-5e-4)no(cover<-5e-4?{c:'pave',v:-cover,pav:PAV}:{c:'cover',v:cover+PAV},cover<-5e-4?[`Труба заходит в дорожную одежду на ${(-cover).toFixed(2)} м. Опустите трубу.`,`Boru yol geyiminin içinə ${(-cover).toFixed(2)} m girir. Borunu aşağı salın.`,`The pipe enters the pavement by ${(-cover).toFixed(2)} m. Lower the pipe.`]:[`Над трубой до верха дороги ${(cover+PAV).toFixed(2)} м, нужно не меньше 0,50 м. Опустите трубу.`,`Borunun üstündən yolun səthinə qədər ${(cover+PAV).toFixed(2)} m qalır, ən azı 0.50 m lazımdır. Borunu aşağı salın.`,`There is ${(cover+PAV).toFixed(2)} m from the pipe to the road surface, at least 0.50 m is needed. Lower the pipe.`]);
  if(bad.length)return{error:bad[0][1],why:bad.map(b=>b[0])};
  if(chk)return{ok:true};
  const slL=x=>bz[0]-(-br[0]-x)/m[0],slR=x=>bz[1]-(x-br[1])/m[1],bL=-XL-br[0]-m[0]*(bz[0]-ZL-hd[0].HP),bR=XR-br[1]-m[1]*(bz[1]-ZR-hd[1].HP);
  const bis=(f,a,b)=>{for(let i=0;i<60;i++){const c=(a+b)/2;Math.sign(f(c))===Math.sign(f(a))?a=c:b=c}return(a+b)/2},XBL=bis(x=>low(x)-slL(x),-br[0]-9,-br[0]+.01),XBR=bis(x=>low(x)-slR(x),br[1]-.01,br[1]+9);
  /* раскладка от входа: короткие секции у концов */
  const list=[];best.n.forEach((c,j)=>{for(let k=0;k<c;k++)list.push(M[j])});list.sort((a,b)=>b.L-a.L);const ord=[];list.forEach((q,k)=>k%2?ord.unshift(q):ord.push(q));
  const seg=[],sects=[];let x=XL+hd[0].e;
  if(hd[0].cl)seg.push({t:'cone',a:XL+.36,b:XL+.36+hd[0].cl,k:-1});
  for(const q of ord){const c={a:x,b:x+q.L,f:q.f,L:q.L};sects.push(c);let y=x+(q.r.length>1?0:(q.L-q.r[0])/2);for(const l of q.r){seg.push({t:'ring',a:y,b:y+l,l});y+=l+q.g}x+=q.L+GAP}
  if(hd[1].cl)seg.push({t:'cone',a:XR-.36-hd[1].cl,b:XR-.36,k:1});
  const B0=XL+hd[0].e,B1=XR-hd[1].e,LU=rnd(B1-B0);
  /* земля */
  const ws=d.work;let depth=0;for(let t=XL-hd[0].c;t<=XR+hd[1].c;t+=.1)depth=Math.max(depth,gr(t)-inv(Math.max(XL,Math.min(XR,t)))+(t<XL+hd[0].pl?hd[0].pd:t>XR-hd[1].pl?hd[1].pd:hh));
  const row=SOIL[d.soil],mt=row?row[depth<=1.5?0:depth<=3?1:2]:d.soilM,Sl=mt>0?1/mt:1e9;
  for(const k of hd){k.pitW=Math.max(k.hw,k.b1/2)+ws;k.pitU=k.c+ws}
  const bench=base==='c'?Math.max(S.b/2+sec.cu,RO+ws):S.bs/2+ws,tb=base==='c'?y=>-sec.cu+Math.max(0,Math.min(sec.cu,y-S.b/2))+Math.max(0,y-bench)*Sl:y=>-hh+Math.max(0,y-bench)*Sl;
  const inW=(k,u,y)=>{const a=(u-k.W0[0])*C20+(y-k.W0[1])*S20,t=-(u-k.W0[0])*S20+(y-k.W0[1])*C20;return a>=0&&a<=k.wing.A&&t>=0&&t<=.3&&!(a<.33&&t<.22-a*.3636)?a:-1};
  const t0=[d['t0'+LA]||0,d['t0'+LB]||0],mo=[d['m0'+LA]||0,d['m0'+LB]||0];
  /* срезка старой насыпи у оголовка: откос от 1:m у крыльев плавно переходит в прежний 1:m0; подошва на плане расходится раструбом, 1,5 м вдоль дороги на 1 м поперёк */
  const cutF=[0,1].map(k=>{if(!mo[k]||mo[k]<=m[k]+.01)return null;const Hf=(t0[k]-br[k])/mo[k],x0=Math.max(br[k]+m[k]*Hf,(k?XR:-XL)+hd[k].c),hw=hd[k].hw,Ly=1.5*(t0[k]-x0),zf=bz[k]-Hf;if(Hf<.1||Ly<.15)return null;
    return{m:m[k],m0:mo[k],t0:t0[k],hw,Ly,zf,xt:y=>Math.min(t0[k],x0+Math.max(0,y-hw)/1.5),
      z:(x,y,u,iv,q)=>{if(x<=br[k]||x>t0[k])return 1e9;if(y<hw&&u>0&&u<=q.c)return 1e9;const yc=q.l/2+(q.p||0),fl=Math.max(iv,zf),bt=u>q.c?(y<yc?iv:Math.min(fl,iv+(y-yc)/1.5)):zf;if(y>=hw+Ly)return 1e9;const X=x0+Math.max(0,y-hw)/1.5;
        return y<hw&&u<=0?Math.max(bz[k]-(x-br[k])/m[k],iv+q.HP):x<X?Math.max(bt,bz[k]-(x-br[k])*Hf/(X-br[k])):bt}}});
  const h=LEN>30||cutF[0]||cutF[1]?.05:.025,pmx=Math.max(hd[0].pitU,hd[1].pitU),x0=Math.min(XL-pmx-mt*depth-.3,cutF[0]?-t0[0]-.1:0),nx=Math.ceil((Math.max(XR+pmx+mt*depth+.3,cutF[1]?t0[1]+.1:0)-x0)/h);let ex_=0,bf=0,pr=0,exT=0,bfT=0;
  for(let i=0;i<nx;i++){const X=x0+(i+.5)*h,G=gr(X),iv=inv(Math.max(XL,Math.min(XR,X))),uL=XL-X,uR=X-XR,k=uL>uR?0:1,q=hd[k],u=Math.max(uL,uR),body=u<-q.tw,far=u<-q.pl,road=X>=XBL&&X<=XBR?low(X):1e9,zs=X<0?slL(X):slR(X),berm=k?bR:bL,cf=cutF[k],ymax=Math.max(q.pitW+mt*depth+.5,RO+5*(top+.5)+.2,cf?cf.hw+cf.Ly:0);
    // высота пояса конуса оголовка
    const f=q.cl&&u>=-.36-q.cl&&u<=-.36?(u+.36+q.cl)/q.cl:q.bl&&u>=-q.bl?(u+q.bl)/q.bl:0,rg=f*(q.d1-S.d)/2,ro=RO+rg,ri=RI+rg,inBase=u<(q.bl&&base==='c'?-q.tw:-q.tw),gz=q.bl?-wt-.01:-hh;
    for(let j=0;j*h<ymax;j++){const y=(j+.5)*h,pt=body?iv+tb(y):1e9,px=Math.max(0,u-q.pitU,-q.pl-u-(q.kind==='w'?ws:0)),ph=u>-q.pl-5?iv-q.pd+Math.hypot(px,Math.max(0,y-q.pitW))*Sl:1e9,cut=cf?cf.z(Math.abs(X),y,u,iv,q):1e9,b=Math.min(G,pt,ph,cut);
      ex_+=G-b;if(far)exT+=G-b;
      let F;if(u>0){const wi=q.l/2+Math.max(0,u)*(q.c?q.p/q.c:0);F=!q.c?(y<q.l/2+.1?Math.min(G,iv):Math.max(Math.min(G,iv),Math.min(zs,iv+(q.zc||0)-u/1.5,iv+y-S.d/2-.1))):y<wi||u>q.c?Math.min(G,cut<1e9?cut:iv):zs}else F=Math.min(Math.max(zs,y<q.A/2&&u>-berm?iv+q.HP:-1e9),road);
      if(cut<1e9&&y>=q.hw)F=Math.min(cut,road);
      if(X>-br[0]&&X<br[1])F=road;
      const pz=iv+top+.5-Math.max(0,y-RO)/5,T1=Math.min(G,F),T2=Math.min(F,Math.max(G,u<0?pz:-1e9)),L=[];
      if(body){if(y<ro){const cz=iv+ri,w=Math.sqrt(ro*ro-y*y);L.push([S.flat&&y<S.foot.yt?iv+S.ringLow(y):cz-w,cz+w])}else if(S.flat&&y<S.foot.a)L.push([iv+S.ringLow(y),iv])
        if(y<sec.yw&&(!q.bl||u<-.3))L.push([iv+sec.lo(y),iv+sec.up(y)])}
      if(u<=0&&u>=-q.tw&&(q.kind==='w'?y<=Math.min(q.A/2,q.yb+(q.A/2-q.yb)*1):y<=q.A/2))L.push([iv-(q.bl?wt+.01:q.HB),iv+q.HP]);
      if(q.bl){if(u<=0&&u>=-.3&&y<=q.b1/2)L.push([iv-q.HB,iv-wt]);if(u<-.3&&u>=-.7&&y<=q.b1/2&&q.scr)L.push([iv-q.HB,iv-q.HB+.35])}
      else if(q.kind!=='w'&&u<-.35&&u>=-.68&&y<=q.A/2)L.push([iv-q.HB,iv-q.HB+.3]);
      if(u<=0&&u>=-q.pl&&y<=q.b1/2)L.push([iv-q.HB-.1,iv-q.HB]);
      if(q.kind!=='w'&&u<-q.tw&&u>-q.pl-.75*(q.HB-hh)&&y<=q.b1/2){const zb=u>-q.pl?iv-q.HB:iv-q.HB+(-q.pl-u)/.75;L.push([zb,iv-S.hf])}
      if(u>0&&u<=q.c&&y<=q.l/2+u*q.p/q.c)L.push([iv-.5,iv]);
      if(q.wing){const a=inW(q,u,y);if(a>=0)L.push([iv-q.ZB-.1,iv+q.wtop(a)])}
      L.sort((a,b)=>a[0]-b[0]);let o1=0,o2=0,c=b;for(const[l0,l1]of L){const l=Math.max(c,l0);if(l1>l){o1+=Math.max(0,Math.min(l1,T1)-l);o2+=Math.max(0,Math.min(l1,T2)-Math.max(l,T1));c=l1}}
      const v1=b<G?Math.max(0,T1-b-o1):0,v2=Math.max(0,T2-Math.max(T1,b)-o2);bf+=v1;pr+=v2;if(far)bfT+=v1}}
  /* дно котлована и срезки в точке: для кювета, чтобы одну землю не считать дважды */
  const pit=(X,y)=>{y=Math.abs(y);const iv=inv(Math.max(XL,Math.min(XR,X))),uL=XL-X,uR=X-XR,k=uL>uR?0:1,q=hd[k],u=Math.max(uL,uR),cf=cutF[k],px=Math.max(0,u-q.pitU,-q.pl-u-(q.kind==='w'?ws:0)),a=u<-q.tw?iv+tb(y):1e9,b=u>-q.pl-5?iv-q.pd+Math.hypot(px,Math.max(0,y-q.pitW))*Sl:1e9;return Math.min(a,b,cf?cf.z(Math.abs(X),y,u,iv,q):1e9)};
  const cc=2*h*h;ex_*=cc;bf*=cc;pr*=cc;exT*=cc;bfT*=cc;
  /* блоки трубы */
  const body=[];for(const g of seg)if(g.t==='ring'){const R=S.ring(g.l),z=body.find(b=>b.m===R.m);z?z.n++:body.push(blk(R.m,1,R.doc,R.v,`Orta hissənin halqası, ${String(g.l).replace('.',',')} m`))}
  const fnd=[];if(base==='b'||base==='p')for(const c of sects)for(const f of c.f){const mn=base==='b'?sec.BM+'.'+f:f,z=fnd.find(b=>b.m===mn);if(z)z.n++;else{const v=base==='b'?sec.B[f]:null;fnd.push(blk(mn,1,base==='b'?sec.bd:'3.501-104, hissə 3',v?[v[0],v[1],0,v[2]]:A.PL[f].v,base==='b'?'Özülün lekal bloku':'Özül plitəsi'))}}
  const sum=(l,k)=>l.reduce((a,b)=>a+b.n*b[k],0),hv=k=>hd[0].hv[k]+hd[1].hv[k],hb=hd.flatMap(h=>h.blocks),is=x=>b=>x.test(b.name);
  const V={ring:sum(body,'V'),found:sum(fnd,'V'),hRing:sum(hb.filter(is(/halqası/)),'V'),hWall:sum(hb.filter(is(/divar/)),'V'),hFound:sum(hb.filter(is(/Özül|özül|Ekran/)),'V'),
    a1:sum(body,'a1')+sum(fnd,'a1'),a2:sum(body,'a2'),hA1:sum(hb,'a1'),hA2:sum(hb,'a2'),
    mono:S.Amo*LU,hMono:hv('mono'),hLot:hv('lot'),mort:S.pm.mort*LU,hMor:hv('mor'),grav:S.Agr*LU,hGrav:hv('grav'),stone:S.Ast*LU,hStone:hv('stone'),
    obm:S.pm.obm*LU,hObm:hv('obm'),okl:S.pm.okl*LU,hOkl:hv('okl'),pak:S.pm.pak*LU,exc:ex_,fill:bf,prot:pr,excB:exT,excH:ex_-exT,fillB:bfT,fillH:bf-bfT};
  if(S.own){const e=.35;V.hMono=0}
  const kc=d.soil==='sand'?80:S.DOC.startsWith('1484')?50:40,cam=rnd((ax-inv(0)-top)/kc),warn=[],W=(...t)=>warn.push(t);
  if(inv(0)+cam>ZL-.0005)W('С учётом строительного подъёма середина трубы выше входа: увеличьте уклон (0-0, п. 9.3).','Tikinti qalxması ilə borunun ortası girişdən yuxarı olur: mailliyi artırın (0-0, b. 9.3).','With the camber, the middle of the pipe is above the inlet: increase the slope (0-0, item 9.3).');
  if(cover<.5-5e-4)W(`Над трубой до низа дорожной одежды ${cover.toFixed(2)} м. Лучше не меньше 0,50 м, иначе каток может повредить трубу.`,`Borunun üstündən yol geyiminin altına qədər ${cover.toFixed(2)} m qalır. Ən azı 0.50 m olsa yaxşıdır, yoxsa vibrokatok borunu zədələyə bilər.`,`There is ${cover.toFixed(2)} m from the pipe to the bottom of the pavement. At least 0.50 m is better, otherwise a roller may damage the pipe.`);
  if(gr(XL-hd[0].c)<ZL-.1)W('Земля на входе ниже лотка трубы.','Girişdə torpaq novdan aşağıdır.','The ground at the inlet is below the pipe invert.');
  if(base==='c'&&d.soil!=='sand')W('Подушка подходит, если глинистый грунт твёрдый или полутвёрдый, с сопротивлением от 2,5 кгс/см² (0-2 04). Проверьте по геологии.','Yastıq yalnız bərk və yarımbərk gilli qrunt üçün, müqavimət 2,5 kqs/sm²-dən az olmadıqda yararlıdır (0-2 04). Geologiya üzrə yoxlayın.','Bedding is suitable if the clay soil is hard or semi-hard, with resistance from 2.5 kgf/cm² (0-2 04). Check against the soil survey.');
  if(S.star)W('Диаметр не из серии: размеры и сталь по интерполяции, без расчёта на прочность.','Diametr seriyadan deyil: ölçülər və polad interpolyasiya ilədir, möhkəmlik hesabı yoxdur.','The diameter is not from the series: sizes and steel are interpolated, without a strength calculation.');
  if(S.own)W('Бетонное основание принято по образцу Т5, расчёта на прочность нет.','Beton özül T5 nümunəsinə görə qəbul edilib, möhkəmlik hesabı yoxdur.','The concrete base is modelled on T5, there is no strength calculation.');
  const R_={S,hd,XL,XR,ZL,ZR,LEN,I,inv,gr,GR,half,ed,br,bz,m,ax,PAV,low,XBL,XBR,slL,slR,bL,bR,t0:[d['t0'+LA]||0,d['t0'+LB]||0],m0:mo,cutF,H,cover,seg,sects,N,LU,B0,B1,depth,mt,ws,bench,body,fnd,V,warn,cam,s};
  R_.kv=window.KUVET2?window.KUVET2.calc(d,R_,pit):null;for(const k of['exc','con','gra','reb'])V['k_'+k]=R_.kv?R_.kv.reduce((a,o)=>a+(o?+o[k].toFixed(k==='exc'||k==='reb'?1:2):0),0):0;return R_
}
window.RASCHET2={calc,spec,head,poly};
}

/* Работа 1: что можно прочитать из DXF с поперечниками и планом (слои азербайджанской программы). */
{
const near=(a,b,e=.03)=>Math.abs(a-b)<e, r3=v=>Math.round(v*1000)/1000, r2=v=>Math.round(v*100)/100;
const num=t=>/^[-−]?\d+(\.\d+)?$/.test(t)?+t.replace('−','-'):NaN;
const cross=(a,b,c,d)=>{const x=(b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0]);if(Math.abs(x)<1e-9)return null;const t=((c[0]-a[0])*(d[1]-c[1])-(c[1]-a[1])*(d[0]-c[0]))/x,u=((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/x;return t>=0&&t<=1&&u>=0&&u<=1?[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]:null};

/* подпись пикета поперечника: «KM: 0+555», «ПК: 12+340.00», «PK 12+340», «Piket 12+340» */
const KM=/^\s*(?:KM|КМ|PK|ПК|Piket|Пикет)\.?\s*[:=]?\s*(\d+)\s*\+\s*(\d+(?:[.,]\d+)?)/i, lay=l=>l.replace(/^.*[|$]/,''), STA=e=>{const m=e.text&&KM.exec(e.text);return m&&/^En_Kes/i.test(lay(e.layer))?+m[1]*1000+ +m[2].replace(',','.'):NaN};
const LAY={En_Kesik_Tebii_Zemin_H:'g',En_Kesik_Tebii_Zemin_Mesafe:'gx',En_Kes_Qirmizi_Yukseklik:'d',En_Kes_Qirmizi_Yukseklik_Mesafe:'dx'};
/* что из нужного есть в файле: для понятного сообщения, когда поперечник не прочитан */
const found=E=>{const has=new Set(E.filter(e=>e.text).map(e=>lay(e.layer)));return{km:[...new Set(E.map(STA).filter(isFinite))],layers:Object.keys(LAY).filter(l=>!has.has(l))}};
function sections(E){
  const T=E.filter(e=>e.text), km=T.map(e=>({e,station:STA(e)})).filter(s=>isFinite(s.station));
  const own=e=>{let b=null,bd=1e9;for(const s of km){const dx=Math.abs(e.x-s.e.x),dy=e.y-s.e.y;if(dx<60&&dy>-2&&dy<45&&dx+dy*3<bd){bd=dx+dy*3;b=s}}return b};
  const V=E.filter(e=>e.pts&&e.t!=='SOLID').flatMap(e=>e.pts.map(p=>[p[0],p[1],/Design/i.test(e.layer)]));
  for(const s of km)s.t={g:[],gx:[],d:[],dx:[]};
  for(const e of T){const k=LAY[lay(e.layer)],v=num(e.text);if(k&&isFinite(v))own(e)?.t[k].push({x:e.x,v})}
  return km.map(s=>{const o=s.t, z=o.dx.find(p=>p.v===0)||o.gx[0]&&{x:o.gx[0].x-o.gx[0].v};if(!z)return null;
    // ось на самом чертеже: вершина проектной линии рядом с подписью 0.00
    const vx=V.filter(p=>p[1]>s.e.y&&p[1]<s.e.y+45&&Math.abs(p[0]-z.x)<32), c=vx.filter(p=>p[2]&&Math.abs(p[0]-z.x)<.45).sort((a,b)=>Math.abs(a[0]-z.x)-Math.abs(b[0]-z.x))[0], gx0=c?c[0]:z.x-.25;
    const snap=v=>{const q=vx.map(p=>r2(p[0]-gx0)).filter(u=>Math.abs(u-v)<.03).sort((a,b)=>Math.abs(a-v)-Math.abs(b-v))[0];return q??v};
    const off=(p,L)=>{const q=L.find(c=>near(c.x,p.x));return q?q.v:snap(r2(p.x-z.x))}, uniq=a=>a.sort((p,q)=>p.x-q.x).filter((p,i)=>!i||p.x-a[i-1].x>.005);
    return{station:s.station,x0:gx0,zx:z.x,y:s.e.y,ground:uniq(o.g.map(p=>{const q=o.gx.find(c=>near(c.x,p.x));return q?{x:q.v,z:p.v}:null}).filter(Boolean)),design:uniq(o.d.map(p=>({x:off(p,o.dx),z:p.v})))}}).filter(s=>s&&s.design.length>4&&s.ground.length>1)}

function side(D,k){                                      // k=-1 слева, 1 справа; от оси наружу
  const P=D.filter(p=>k*p.x>.01).map(p=>({x:Math.abs(p.x),z:p.z})).sort((a,b)=>a.x-b.x);let i=-1;
  for(let j=0;j+1<P.length;j++)if(near(P[j].z,P[j+1].z,.002)&&P[j+1].x-P[j].x<3.01&&j>0&&P[j].z<P[j-1].z-.2){i=j;break}
  if(i<2)return null;
  return{edge:P[0],brow:P[i-1],mid:P.slice(1,i-1),toe:P[i].x,z:P[i].z,w:r2(P[i+1].x-P[i].x),out:P[i+2]}}

function read(E){
  const S=sections(E), lines=E.filter(e=>e.pts&&e.pts.length>1);
  const out=S.map(s=>{
    const A=side(s.design,-1),B=side(s.design,1),ax=s.design.find(p=>p.x===0);
    if(!ax)return{station:s.station,bad:true};
    if(!A||!B)return{station:s.station,bad:true};
    const d={station:s.station,axis:ax.z,ground:s.ground,ditchW:B.w}, ex={curb:0};
    for(const[q,k]of[[A,'L'],[B,'R']]){d['half'+k]=q.edge.x;d['edge'+k]=q.edge.z;d['brow'+k]=q.brow.x;d['browZ'+k]=q.brow.z;d['ditch'+k]=q.z;ex['mid'+k]=q.mid.map(p=>[p.x,p.z]);if(q.out)ex['out'+k]=q.out.z}
    // линии самого поперечника: откосы, бордюр, толщина одежды
    const loc=lines.filter(e=>e.pts.every(p=>Math.abs(p[0]-s.x0)<32&&p[1]>s.y&&p[1]<s.y+45));
    let y0=null;const x=p=>p[0]-s.x0;
    for(const e of loc)for(const p of e.pts)if(y0===null&&/Design/i.test(e.layer)&&Math.abs(x(p))<.03)y0=p[1];
    for(const[q,k]of[[A,-1],[B,1]])for(const e of loc)for(let i=1;i<e.pts.length;i++)for(const[a,b]of[[e.pts[i-1],e.pts[i]],[e.pts[i],e.pts[i-1]]]){
      const u=k*x(a),v=k*x(b);if(near(u,q.brow.x)&&near(v,q.toe)&&a[1]-b[1]>.2)d['m'+(k<0?'L':'R')]=Math.round((v-u)/(a[1]-b[1])*20)/20;
      if(e.pts.length>4&&near(u,q.edge.x)&&near(v,q.edge.x)&&b[1]-a[1]>.03&&b[1]-a[1]<.28)ex.curb=r2(b[1]-a[1])}
    // у трубы откос всегда 1:1,5; другой откос из файла остаётся в m0: по нему лежит кювет и рисуется прежняя линия
    for(const k of['L','R']){const m=d['m'+k];if(m&&Math.abs(m-1.5)>.01)d['m0'+k]=m;d['m'+k]=1.5}
    const pv=E.filter(e=>e.t==='SOLID'&&/^K_.*Cross_Section/.test(e.layer)&&e.pts.every(p=>Math.abs(p[0]-s.x0)<32&&p[1]>s.y&&p[1]<s.y+45)).flatMap(e=>e.pts).filter(p=>Math.abs(x(p))<.03).map(p=>p[1]);
    if(pv.length&&y0!==null){const t=r2(y0-Math.min(...pv));if(t>.1&&t<2)d.pav=t}
    return{station:s.station,d,ex,plan:plan(E,lines,s,d)}});
  return out.sort((a,b)=>a.station-b.station)}

function plan(E,lines,s,d){
  const road=lines.filter(e=>/^(Plan_Layihe_Xetti|Yol_Ox)$/.test(e.layer)), skip=/^(Line|3|K_|En_?Kes|EnK|Plan|Profil|Piket|Yol_|_0|Design)/i;
  const cand=[];
  for(const e of lines){if(e.pts.length!==2||skip.test(e.layer)&&e.color!==6)continue;const[a,b]=e.pts,L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<5||L>80)continue;
    for(const r of road)for(let i=1;i<r.pts.length;i++){const c=cross(a,b,r.pts[i-1],r.pts[i]);if(c)cand.push({a,b,c,r,i,w:(e.color===6?0:10)+(r.layer==='Plan_Layihe_Xetti'?0:1)})}}
  if(!cand.length)return null;
  cand.sort((p,q)=>p.w-q.w);const k=cand[0],p=k.r.pts[k.i-1],q=k.r.pts[k.i],l=Math.hypot(q[0]-p[0],q[1]-p[1]);let t=[(q[0]-p[0])/l,(q[1]-p[1])/l];
  // рост пикетов по подписям плана
  const P=E.filter(e=>e.text&&/^Plan KM|^Piket/.test(e.layer)).map(e=>({v:(m=>m?+m[1]*1000+ +m[2]:NaN)(/(\d+)\+(\d+(?:\.\d+)?)/.exec(e.text)),u:(e.x-p[0])*t[0]+(e.y-p[1])*t[1]})).filter(e=>isFinite(e.v)).sort((a,b)=>a.u-b.u);
  if(P.length>1&&P[P.length-1].v<P[0].v)t=[-t[0],-t[1]];
  const left=u=>(u[0]-k.c[0])*-t[1]+(u[1]-k.c[1])*t[0], [L,R]=left(k.a)>left(k.b)?[k.a,k.b]:[k.b,k.a], len=Math.hypot(R[0]-L[0],R[1]-L[1]);
  const o={c:k.c,dir:[(R[0]-L[0])/len,(R[1]-L[1])/len],t,L,R,offL:r2(Math.hypot(L[0]-k.c[0],L[1]-k.c[1])),offR:r2(Math.hypot(R[0]-k.c[0],R[1]-k.c[1]))};
  // кювет у каждого конца: дно, край, направление
  const T=E.filter(e=>e.text&&e.layer==='Yol_Ox_Text'&&isFinite(num(e.text))).map(e=>({x:e.x,y:e.y,v:num(e.text)}));
  for(const[k2,S,zb]of[['L',L,d.ditchL],['R',R,d.ditchR]]){
    const near2=T.filter(e=>Math.hypot(e.x-S[0],e.y-S[1])<4), b=near2.filter(e=>near(e.v,zb,.06)).sort((a,c)=>Math.hypot(a.x-S[0],a.y-S[1])-Math.hypot(c.x-S[0],c.y-S[1]))[0];
    const st=lines.filter(e=>/^(_0|Yol_Kanal)/.test(e.layer)&&e.pts.length>1).flatMap(e=>[[e.pts[0],e.pts[1]],[e.pts[e.pts.length-1],e.pts[e.pts.length-2]]]).filter(g=>Math.hypot(g[0][0]-S[0],g[0][1]-S[1])<2.2);
    if(!b||st.length<2)continue;const g=st.sort((a,c)=>Math.hypot(a[0][0]-S[0],a[0][1]-S[1])-Math.hypot(c[0][0]-S[0],c[0][1]-S[1]))[0],gl=Math.hypot(g[1][0]-g[0][0],g[1][1]-g[0][1]),u=[(g[1][0]-g[0][0])/gl,(g[1][1]-g[0][1])/gl];
    const run=T.map(e=>({v:e.v,a:(e.x-b.x)*u[0]+(e.y-b.y)*u[1],c:Math.abs((e.x-b.x)*-u[1]+(e.y-b.y)*u[0])})).filter(e=>e.c<.3&&e.a>.5).sort((a,c)=>a.a-c.a), far=run[run.length-1];
    const hi=s=>near2.filter(e=>e.v>b.v+.3&&((e.x-S[0])*-u[1]+(e.y-S[1])*u[0])*s>.5).sort((a,c)=>Math.hypot(a.x-S[0],a.y-S[1])-Math.hypot(c.x-S[0],c.y-S[1]))[0],h1=hi(1),h2=hi(-1);
    o['end'+k2]={u,i:far?Math.round((b.v-far.v)/far.a*1000)/10:0,z:b.v,edge:h1&&h2?r3((h1.v+h2.v)/2):null}}
  return o}
window.WORKS.find(w=>w.id==='rabota-1').read=read;
window.CHTENIE1={sections,side,plan,found};                // нужны работе 2
}

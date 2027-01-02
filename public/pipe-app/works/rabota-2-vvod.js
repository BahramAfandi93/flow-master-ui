/* Работа 2: данные дороги. Чтение DXF (поперечник с кюветами или просто насыпь), ввод вручную, перевод в числа, ведомость.
   Состояние экрана q: выбор трубы (t, d, w, o, o2, soil, h) и q.r: дорога и отметки (числа хранятся как введённый текст). */
{
const r3=v=>Math.round(v*1000)/1000,r2=v=>Math.round(v*100)/100,near=(a,b,e=.03)=>Math.abs(a-b)<e;
const num=v=>{const t=String(v??'').replace(/[\s\u00a0]/g,'').replace(',','.').replace('−','-');return/^-?(\d+\.?\d*|\.\d+)$/.test(t)?+t:NaN};
const{sections,plan,side,found}=window.CHTENIE1;
/* линии трубы на плане нет: ось ставим поперёк дороги по штриху этого пикета */
function planAt(E,lines,s,d){
  const st=e=>{const m=/(\d+)\+(\d+(?:\.\d+)?)/.exec(e.text);return m?+m[1]*1000+ +m[2]:NaN},lb=E.filter(e=>e.text&&/^Piket.*Plan/.test(e.layer)&&near(st(e),s.station))[0];if(!lb)return null;
  const mid=e=>[(e.pts[0][0]+e.pts[1][0])/2,(e.pts[0][1]+e.pts[1][1])/2],tk=lines.filter(e=>e.pts.length===2&&/^Piket.*Plan/.test(e.layer)).map(e=>({e,m:mid(e)})).map(o=>({...o,r:Math.hypot(o.m[0]-lb.x,o.m[1]-lb.y)})).sort((a,b)=>a.r-b.r)[0];if(!tk||tk.r>10)return null;
  const[c0,c1]=tk.m,[p,q]=tk.e.pts,l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.1)return null;const u=[(q[0]-p[0])/l,(q[1]-p[1])/l];
  const far=e=>Math.min(...e.pts.slice(1).map((b,i)=>{const a=e.pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=Math.max(0,Math.min(1,((c0-a[0])*(b[0]-a[0])+(c1-a[1])*(b[1]-a[1]))/L/L));return Math.hypot(a[0]+(b[0]-a[0])*t-c0,a[1]+(b[1]-a[1])*t-c1)}));
  const road=lines.filter(e=>/^(Plan_Layihe_Xetti|Yol_Ox)$/.test(e.layer)).map(e=>({e,r:far(e)})).sort((a,b)=>a.r-b.r)[0];if(!road||road.r>.1)return null;
  const w=Math.min(39,Math.max(d.browL,d.browR)+5),ax={t:'LINE',layer:'BORU',color:6,pts:[[c0-u[0]*w,c1-u[1]*w],[c0+u[0]*w,c1+u[1]*w]]};
  const o=plan(E,[road.e,ax],s,d);if(o)o.auto=true;return o}
/* труба выходит по обе стороны от оси; короткие штрихи откосов не труба */
const pipe=o=>o&&o.offL>2&&o.offR>2?o:null;
/* низ дорожной одежды по заливкам слоёв на оси: сверху вниз, пока слои идут без разрыва */
function pavH(E,s,y0){
  const L=E.filter(e=>e.hp&&!/раст|насып|грунт|torpaq|tokme|tökmə/i.test(e.layer)).map(e=>e.hp.filter(p=>near(p[0],s.x0)&&p[1]<y0+.05&&p[1]>y0-2).map(p=>p[1])).filter(a=>a.length>1).map(a=>[Math.max(...a),Math.min(...a)]).sort((a,b)=>b[0]-a[0]);
  let y=y0;for(const[a,b]of L)if(a>y-.02&&b<y)y=b;return r2(y0-y)}
/* одна сторона насыпи: край, бровка перед первым крутым спуском, откос до земли */
function slope(D,k){
  const P=D.filter(p=>k*p.x>.01).map(p=>({x:Math.abs(p.x),z:p.z})).sort((a,b)=>a.x-b.x);
  const i=P.findIndex((p,j)=>j+1<P.length&&p.z-P[j+1].z>.15&&(p.z-P[j+1].z)*5>P[j+1].x-p.x);if(i<0)return null;
  const a=P[i],b=P[i+1],c=side(D,k);return{edge:P[0],brow:a,m:Math.round((b.x-a.x)/(a.z-b.z)*20)/20,ditch:c?c.z:null,w:c?c.w:null}}
function read(E){
  const lines=E.filter(e=>e.pts&&e.pts.length>1);
  return sections(E).map(s=>{
    const A=slope(s.design,-1),B=slope(s.design,1),ax=s.design.find(p=>p.x===0);if(!A||!B||!ax)return{station:s.station,bad:true};
    const d={station:s.station,axis:ax.z,ground:s.ground};
    for(const[q,k]of[[A,'L'],[B,'R']]){d['half'+k]=q.edge.x;d['edge'+k]=q.edge.z;d['brow'+k]=q.brow.x;d['browZ'+k]=q.brow.z;d['m'+k]=Math.min(5,Math.max(.5,q.m));if(q.ditch!==null){d['ditch'+k]=q.ditch;d['ditchW'+k]=q.w}}
    // заложение откоса по самой линии чертежа, если она есть: подписи бывают грубее
    for(const[q,k]of[[A,-1],[B,1]]){let b=0;for(const e of lines)if(Math.abs(e.pts[0][0]-s.x0)<32&&e.pts[0][1]>s.y&&e.pts[0][1]<s.y+45)for(let i=1;i<e.pts.length;i++)for(const[a,c]of[[e.pts[i-1],e.pts[i]],[e.pts[i],e.pts[i-1]]]){const u=k*(a[0]-s.x0),v=k*(c[0]-s.x0),h=a[1]-c[1];if(near(u,q.brow.x)&&v>u+.1&&h>.15&&h*5>v-u&&h>b){b=h;d['m'+(k<0?'L':'R')]=Math.min(5,Math.max(.5,Math.round((v-u)/h*20)/20));d.mf=1}}}
    // у трубы откос всегда 1:1,5; откос из файла (m0) остаётся для подошвы насыпи и показа
    for(const k of['L','R']){d['m0'+k]=d['m'+k];d['m'+k]=1.5}
    // край и бровка совпали: в поперечнике одна ширина на всё
    for(const k of['L','R'])if(d['brow'+k]-d['half'+k]<.01){d['brow'+k]=r2(d['half'+k]+.01)}
    const x=p=>p[0]-s.x0,inb=p=>Math.abs(x(p))<32&&p[1]>s.y&&p[1]<s.y+45;let y0=null;
    for(const e of lines)if(y0===null&&/Design/i.test(e.layer)&&e.pts.every(inb))for(const p of e.pts)if(y0===null&&Math.abs(x(p))<.03)y0=p[1];
    const pv=E.filter(e=>e.t==='SOLID'&&/^K_.*Cross_Section/.test(e.layer)&&e.pts.every(inb)).flatMap(e=>e.pts).filter(p=>Math.abs(x(p))<.03).map(p=>p[1]);
    if(pv.length&&y0!==null){const t=r2(y0-Math.min(...pv));if(t>.1&&t<2)d.pav=t}
    if(!d.pav&&y0!==null){const t=pavH(E,s,y0);if(t>.1&&t<2)d.pav=t}
    return{station:s.station,d,ex:{},plan:pipe(plan(E,lines.filter(e=>!/^(Yamac|Yol_Tokme)/i.test(e.layer)),s,d))||planAt(E,lines,s,d)}}).sort((a,b)=>a.station-b.station)}

const KEYS=['axis','edgeL','edgeR','halfL','halfR','browZL','browZR','browL','browR','mL','mR'],COM={slope:1,ts:'clay',soilM:.5,work:.6};
const at=(G,x)=>{const P=[...G].sort((a,b)=>a.x-b.x);if(x<=P[0].x)return P[0].z;for(let i=1;i<P.length;i++)if(x<=P[i].x)return P[i].x>P[i-1].x?P[i-1].z+(P[i].z-P[i-1].z)*(x-P[i-1].x)/(P[i].x-P[i-1].x):P[i].z;return P[P.length-1].z};
/* где откос из файла приходит на землю (или дно кювета): начальная отметка лотка */
const foot=(d0,k)=>{const d={...d0,['m'+k]:d0['m0'+k]??d0['m'+k]};if(isFinite(d['ditch'+k]))return d['ditch'+k];const s=k==='L'?-1:1;for(let x=d['brow'+k];x<60;x+=.05){const g=at(d.ground,s*x);if(d['browZ'+k]-(x-d['brow'+k])/d['m'+k]<=g){let a=Math.max(d['brow'+k],x-.05),b=x;for(let i=0;i<12;i++){const c=(a+b)/2;d['browZ'+k]-(c-d['brow'+k])/d['m'+k]<=at(d.ground,s*c)?b=c:a=c}return r3(at(d.ground,s*b))}}return r3(at(d.ground,s*60))};
const wide=d=>{const{station,...x}=d;return x};
/* кюветы: дно z, ширина w, на плане направление u от трубы (вдоль и поперёк оси трубы, слева направо), уклон i %, начало off, бровка edge; along: вдоль дороги */
const ditches=(d,p)=>{const o={};for(const k of['L','R'])if(isFinite(d['ditch'+k])){const c=o[k]={z:d['ditch'+k],w:d['ditchW'+k]||.4},e=p?.['end'+k];if(e){const D=p.dir;c.u=[r3(e.u[0]*D[0]+e.u[1]*D[1]),r3(-e.u[0]*D[1]+e.u[1]*D[0])];if(Math.abs(e.i)<=10)c.i=e.i;c.off=p['off'+k];if(e.edge)c.edge=e.edge;c.along=Math.abs(e.u[0]*p.t[0]+e.u[1]*p.t[1])>.9}else c.along=true}
  return o.L||o.R?o:null};
/* дорога из файла */
function fromDxf(it){const d=it.d,zl=foot(d,'L'),zr=foot(d,'R'),r={...COM,station:d.station,dir:zl>=zr?'LR':'RL',zl,zr,zOut:Math.min(zl,zr),pav:d.pav??.55,noPav:!d.pav,ground:d.ground.map(p=>({x:p.x,z:p.z})),file:true,kv:ditches(d,it.plan)};
  for(const k of KEYS)r[k]=d[k];for(const k of['m0L','m0R'])if(Math.abs(d[k]-1.5)>.01)r[k]=d[k];return r}
/* дороги нет: обычная насыпь, отметки условные */
const hand=h=>({...COM,station:100,dir:'LR',zOut:r3(99.87-h),pav:.55,axis:100,edgeL:99.93,edgeR:99.93,halfL:3.5,halfR:3.5,browZL:99.87,browZR:99.87,browL:5,browR:5,mL:1.5,mR:1.5,ground:[],auto:true});
const top=r=>Math.max(num(r.browZL),num(r.browZR)),H=r=>top(r)-num(r.zOut);
/* на сколько верх дороги отличается от 0,3 м над бровкой, как в серии; толщина одежды */
const dh=r=>{const v=top(r)+.3-Math.max(num(r.axis),num(r.edgeL),num(r.edgeR));return isFinite(v)?v:0};
const autoG=(r,d)=>{const o=d.dir==='RL'?-1:1,k=o>0?'R':'L',x0=d['brow'+k]+d['m'+k]*Math.max(0,d['browZ'+k]-d.zOut),i=d.slope/100;return[-60,-30,-10,0,10,30,60].map(x=>({x,z:r3(d.zOut+i*(x0-o*x))}))};
const LIM={station:[0,1e6],zOut:[-500,5000],slope:[.05,15],pav:[.1,2],soilM:[0,3],work:[0,2],axis:[-500,5000],edgeL:[-500,5000],edgeR:[-500,5000],browZL:[-500,5000],browZR:[-500,5000],halfL:[1,30],halfR:[1,30],browL:[1,40],browR:[1,40],mL:[.5,5],mR:[.5,5]};
/* экран -> числа; err: {поле: 'num' | [от, до]} */
function data(q){const r=q.r||{},d={t:q.t,dn:q.d,w:q.w,o:q.o,o2:q.o2,dir:r.dir,soil:r.ts},err={};
  for(const k in LIM){const v=d[k]=num(r[k]),[a,b]=LIM[k];if(k==='soilM'&&r.ts!=='own'){if(!isFinite(v))d[k]=.5;continue}if(!isFinite(v))err[k]='num';else if(v<a||v>b)err[k]=[a,b]}
  for(const k of['L','R'])if(!err['brow'+k]&&!err['half'+k]&&d['brow'+k]<d['half'+k])err['brow'+k]=[d['half'+k],40];
  if(r.auto)d.ground=autoG(r,d);else{d.ground=(r.ground||[]).map((p,i)=>{const g={x:num(p.x),z:num(p.z)};if(!isFinite(g.x)||!isFinite(g.z))err['g'+i]='num';return g});if(d.ground.length<2)err.ground='min2'}
  // откос из файла и подошва старой насыпи t0: от бровки по прежнему откосу до земли
  for(const k of['L','R'])if(r['m0'+k]&&Math.abs(r['m0'+k]-d['m'+k])>.01){d['m0'+k]=r['m0'+k];d['t0'+k]=d['brow'+k]+r['m0'+k]*Math.max(0,d['browZ'+k]-(k==='L'?r.zl:r.zr))}
  if(r.kv)d.kv=r.kv;
  return{d,err}}
/* полка над оголовком b, м; если она шире 0,8 м из-за целых звеньев, на какой отметке выхода она станет ровно 0,8 */
function shelf(q,r){const b=[r.bL,r.bR],e=b[0]+b[1]-1.606,z0=num(q.r.zOut),z=r3(z0-Math.floor(e/(r.m[0]+r.m[1])*1000)/1000),o={b:Math.max(...b),fix:null};
  if(e>.03&&z<z0){const c=calc({...q,r:{...q.r,zOut:z}},1);if(!c.error)o.fix=['zOut',z,Math.round((z0-z)*100)]}return o}
const ready=q=>!!(q.r&&q.t&&q.d&&q.w&&q.o&&q.o2);
const calc=(q,chk)=>{if(!ready(q))return{error:['Выбраны не все данные.','Bütün məlumatlar seçilməyib.','Not all data is chosen.'],need:1};const{d,err}=data(q);if(Object.keys(err).length)return{error:['Исправьте отмеченные поля.','Qeyd olunan sahələri düzəldin.','Correct the marked fields.'],err};
  const r=window.RASCHET2.calc(d,chk);if(!r.error&&!chk){r.d=d;if(q.r.auto)r.warn.unshift(['Линии земли нет: принята ровная, на уровне дна трубы. Объёмы земли примерные.','Torpaq xətti yoxdur: borunun dibi səviyyəsində düz qəbul edilib. Torpaq işlərinin həcmi təxminidir.','There is no ground line: a flat one is used, at the level of the pipe bottom. The earthwork volumes are approximate.']);
    {const L=[d.m0L,d.m0R].filter(Boolean),t=[...new Set(L)].map(v=>'1:'+String(v).replace('.',',')).join(', '),n=[...new Set([d.mL,d.mR])].map(v=>'1:'+String(v).replace('.',',')).join(', ');
      if(L.length){const fl=Math.max(...L)>1.5;r.warn.unshift([`Откос из файла (${t}) у трубы заменён на ${n}. Прежний показан на чертеже штрихами.${fl?' Старую насыпь перед оголовками надо срезать раструбом, как на плане. Эта земля входит в котлован.':''}`,`Fayldakı yamac (${t}) boru yanında ${n} ilə əvəz edilib. Əvvəlki yamac çertyojda qırıq xətlə göstərilib.${fl?' Başlıqların qarşısında köhnə tökmə planda göstərilən kimi kəsilməlidir, bu torpaq xəndəyin həcminə daxildir.':''}`,`The slope from the file (${t}) is replaced with ${n} at the pipe. The previous one is shown on the drawing with dashes.${fl?' The old embankment in front of the headwalls must be cut back in a flare, as on the plan. This soil is included in the excavation.':''}`])}}
    for(const o of r.kv||[])if(o)r.warn.unshift(...o.warn);if(q.r.ditch&&!q.r.kv)r.warn.unshift(['На этом пикете есть кюветы, но объект сохранён до того, как сайт научился их чертить. Загрузите DXF заново, и они появятся на листах.','Bu piketdə kanallar var, amma obyekt sayt onları çəkməyi öyrənməmişdən əvvəl saxlanıb. DXF-i yenidən yükləyin, kanallar vərəqlərdə görünəcək.','There are ditches at this station, but the object was saved before the site learned to draw them. Upload the DXF again and they will appear on the sheets.'])}return r};
/* что поменять, чтобы труба встала: [[вид, значение], ...] */
function fixes(q){const o=[],z0=num(q.r.zOut),s0=num(q.r.slope),ok=x=>!calc({...q,r:{...q.r,...x}},1).error;if(!isFinite(z0)||!isFinite(s0))return o;
  for(let i=1;i<=60;i++){const z=r3(z0-i*.05);if(ok({zOut:z})){o.push(['zOut',z,i*5]);break}}
  for(const s of[2,1,.8,.5,.3,.2,.1])if(s<s0&&ok({slope:s})){o.push(['slope',s]);break}
  if(!o.length)for(let i=1;i<=60;i++){const z=r3(z0+i*.05);if(ok({zOut:z})){o.push(['zOut',z,-i*5]);break}}return o}

const AZ={'m³':'м³','m²':'м²','kq':'кг','m':'м','ədəd':'шт.','t':'т'};
/* английские названия строк ведомости: по азербайджанскому названию из ROWS2, на листах DXF текст остаётся азербайджанским */
const EN={'kq':'kg','ədəd':'pcs',
 'Xəndəyin qazılması':'Excavation of the pit',
 'Yığma d/beton halqalar B30, F200, W6':'Precast reinforced concrete rings B30, F200, W6',
 'Yığma d/beton divarlar B20, F200':'Precast reinforced concrete walls B20, F200',
 'Özülün yığma blokları B20':'Precast foundation blocks B20',
 'Armatur A-I':'Steel bars A-I',
 'Armatur A-II':'Steel bars A-II',
 'Armatur A-III':'Steel bars A-III',
 'Monolit özülün betonu B20':'Cast-in-place foundation, concrete B20',
 'Novun monolit betonu B20, F200, W6':'Invert, cast-in-place concrete B20, F200, W6',
 'Sement məhlulu M150':'Cement mortar M150',
 'Çınqıl-qum qarışığı':'Gravel and sand mix',
 'Çınqıl yaxud qırmadaş hazırlığı':'Gravel or crushed stone, 10 cm base layer',
 'Sürtmə hidroizolyasiya':'Bitumen waterproofing',
 'Yapışdırma hidroizolyasiya (tikişlər)':'Sheet waterproofing (joints)',
 'Bitumlu pakla':'Tarred oakum',
 'Xəndəyin doldurulması':'Backfill of the pit',
 'Boru üstünə qoruyucu tökmə (qeyd 4)':'Protective fill above the pipe (part of the road fill)',
 'Boru yanında kanalların qazılması (vərəq 9)':'Ditches at the pipe: excavation (sheet 9)',
 'Kanalların üzlüyü, beton B20, F200':'Ditch lining, concrete B20, F200',
 'Üzlüyün altında qırmadaş, 10 sm':'Crushed stone under the lining, 10 cm',
 'Üzlüyün armaturu A-I':'Lining steel bars A-I'};
const val=s=>{const t=String(s).replace(/[\s\u00a0]/g,'').replace(',','.');return/^-?\d+(\.\d+)?$/.test(t)?[+t,(t.split('.')[1]||'').length]:null};
function bill(r){const R=window.ROWS2(r),g=(t,i,total)=>({title:t,total,rows:R.map(x=>[[x[0],x[1],EN[x[1]]],[AZ[x[2]]||x[2],x[2],EN[x[2]]||x[2]],val(x[i])]).filter(x=>x[2]&&x[2][0]>0).map(x=>[x[0],x[1],...x[2]])});
  const bl=(t,L)=>({title:t,rows:L.map(b=>[[`${b.m} (${b.doc})`.replace('interpolyasiya','интерполяция').replace('hissə','часть').replace('bur.','вып.').replace('vərəq','лист'),`${b.m} (${b.doc})`,`${b.m} (${b.doc})`.replace('interpolyasiya','interpolation').replace('hissə','part').replace('bur.','issue').replace('vərəq','sheet')],['шт.','ədəd','pcs'],b.n,0])}),sum=[];for(const h of r.hd)for(const b of h.blocks){const z=sum.find(x=>x.m===b.m);z?z.n+=b.n:sum.push({...b})}
  return[g(['Тело трубы','Borunun gövdəsi','Pipe body'],3),g(['Оголовки, 2 шт.','Başlıqlar, 2 ədəd','Headwalls, 2 pcs'],4),bl(['Блоки тела трубы','Borunun gövdəsinin blokları','Blocks of the pipe body'],[...r.body,...r.fnd]),bl(['Блоки оголовков','Başlıqların blokları','Blocks of the headwalls'],sum),g(['Всего','Cəmi','Total'],5,true)]}
const con=V=>V.ring+V.found+V.hRing+V.hWall+V.hFound+V.mono+V.hMono+V.hLot;
const keys=r=>[[['Длина трубы','Borunun uzunluğu','Pipe length'],r.LEN.toFixed(2),['м','m','m']],[['Лоток на входе','Girişdə nov','Invert at the inlet'],r.ZL.toFixed(3)],[['Лоток на выходе','Çıxışda nov','Invert at the outlet'],r.ZR.toFixed(3)],[['Бетон, всего','Beton, cəmi','Concrete, total'],con(r.V).toFixed(2),['м³','m³','m³']]];
const name=q=>{const k=(q.d%1?String(q.d):q.d+'.0').replace('.',','),v=q.r?num(q.r.station):NaN,s=q.r?String(q.r.station).replace('.',','):'',p=v>=1000?window.PKT(v):'';return p?[`Труба ${q.t} ${k} м на ПК ${p}`,`PK ${p}-də ${q.t} ${k} m boru`,`Pipe ${q.t} ${k} m at Sta. ${p}`]:[`Труба ${q.t} ${k} м на ${s} м`,`${s} m-də ${q.t} ${k} m boru`,`Pipe ${q.t} ${k} m at ${s} m`]};
const LAT={Т:'T',О:'O'},file=q=>`Boru_${String(q.t).replace(/[ТО]/g,c=>LAT[c])}_${Math.round(q.d*1000)}mm_${String(num(q.r?.station)||0).replace('.','_')}m`;
window.VVOD2={shelf,read,found,fromDxf,hand,H,dh,num,data,calc,fixes,ready,name,keys,top};
Object.assign(window.WORKS.find(w=>w.id==='rabota-2'),{calc,keys,bill,fileName:file,objName:name,template:'works/rabota-1-shablon.txt',
  pack:(E,it)=>{const src=window.WORKS.find(w=>w.id==='rabota-1').pack(E,it);if(!src.plan)return src;const c=src.plan.c;      // добавить штрихи откосов и длинные линии дороги, у которых концы далеко
    for(const e of E){if(!e.pts||e.pts.length!==2)continue;const[a,b]=e.pts,L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,r=p=>Math.hypot(p[0]-c[0],p[1]-c[1]),t=Math.max(0,Math.min(1,((c[0]-a[0])*(b[0]-a[0])+(c[1]-a[1])*(b[1]-a[1]))/L/L)),m=r([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
      if(e.layer==='Yamac'&&m<35||/^(Plan_Layihe|Yol_)/.test(e.layer)&&m<40&&Math.min(r(a),r(b))>=60)src.E.push([e.layer,e.t,...[a,b].flatMap(p=>[r3(p[0]-c[0]),r3(p[1]-c[1])])])}
    return src},
  make:(q,r,src,tpl)=>window.BUILD2(r.d||data(q).d,r,tpl,src?.plan?{plan:src.plan,E:window.UNPACK1(src)}:{})});
}

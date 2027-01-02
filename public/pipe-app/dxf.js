/* DXF: чтение и запись. Общий файл для всех работ, про трубы ничего не знает. */
{
/* ---------- чтение ---------- */
function decode(buf){
  const u=new Uint8Array(buf), head=new TextDecoder('latin1').decode(u.subarray(0,20000));
  if(head.startsWith('AutoCAD Binary DXF'))throw Error('binary');
  if(/^AC10\d\d/.test(head))throw Error('dwg');
  if(!/\bSECTION\b/.test(head))throw Error('notdxf');
  const ver=/\$ACADVER\s+1\s+AC(\d+)/.exec(head)?.[1]|0, cp=/\$DWGCODEPAGE\s+3\s+(\S+)/.exec(head)?.[1]||'';
  let enc='utf-8';if(ver<1021){const n=/(\d{3,4})$/.exec(cp)?.[1];enc=n?'windows-'+n:'windows-1254'}
  try{return new TextDecoder(enc).decode(u)}catch{return new TextDecoder('windows-1254').decode(u)}}
const plain=s=>s.replace(/\\U\+([0-9A-Fa-f]{4})/g,(_,h)=>String.fromCharCode(parseInt(h,16))).replace(/\\P/g,' ').replace(/\\[ACFHQTWfp][^;]*;/g,'').replace(/\\[LlOoKk]/g,'').replace(/[{}]/g,'').replace(/%%[ uo]/g,'').trim();
function parse(text){                                   // -> список объектов модели
  const L=text.split(/\r\n|\n|\r/), out=[], layers={};
  let i=0,sec='',cur=null,poly=null;
  const push=e=>{if(!e)return;
    if(sec==='TABLES'){if(e.t==='LAYER')layers[e.g[2]]=e.g[62]|0;return}
    if(sec!=='ENTITIES'||e.g[67]=='1')return;
    if(e.t==='POLYLINE'){poly=e;e.v=[];out.push(e);return}
    if(e.t==='VERTEX'){poly?.v.push([+e.g[10],+e.g[20],+(e.g[42]||0)]);return}
    if(e.t==='SEQEND'){poly=null;return}
    out.push(e)};
  for(;i+1<L.length;i+=2){const c=+L[i],v=L[i+1];
    if(c===0){push(cur);cur=null;const t=v.trim();
      if(t==='SECTION'){sec=L[i+3]?.trim();i+=2;continue}
      if(t==='ENDSEC'){sec='';continue}
      if(sec==='ENTITIES'||sec==='TABLES')cur={t,g:{},p:[]};continue}
    if(!cur)continue;
    if(cur.t==='LWPOLYLINE'){if(c===10)cur.p.push([+v,0,0]);else if(c===20)cur.p[cur.p.length-1][1]=+v;else if(c===42&&cur.p.length)cur.p[cur.p.length-1][2]=+v}
    else if(cur.t==='HATCH'){if(c===91)cur.h=1;else if(c===75)cur.h=0;else if(cur.h){if(c===10||c===11)cur.p.push([+v,0]);else if((c===20||c===21)&&cur.p.length)cur.p[cur.p.length-1][1]=+v}}
    if(c===3&&cur.t==='MTEXT')cur.g[3]=(cur.g[3]||'')+v;
    else if(!(c in cur.g))cur.g[c]=c===1||c===3||c===2||c===8?v.trimEnd():v.trim()}
  push(cur);
  return{layers,ents:out.map(e=>{const g=e.g,n=k=>+(g[k]||0), W=ocs(n(210),n(220),g[230]===undefined?1:n(230)), r={t:e.t,layer:g[8]||'0',color:g[62]===undefined?256:+g[62]};
    if(r.color===256)r.color=layers[r.layer]||7;
    if(e.t==='LINE')r.pts=[[n(10),n(20)],[n(11),n(21)]];
    else if(e.t==='LWPOLYLINE'||e.t==='POLYLINE'){const v=e.t==='POLYLINE'?e.v:e.p;r.pts=flat(v,(n(70)&1)===1).map(p=>e.t==='POLYLINE'&&(n(70)&8)?p:W(p,n(38)))}
    else if(e.t==='ARC'||e.t==='CIRCLE')r.pts=arc(n(10),n(20),n(40),e.t==='ARC'?n(50):0,e.t==='ARC'?n(51):360).map(p=>W(p,n(30)));
    else if(e.t==='HATCH')r.hp=e.p.map(p=>W(p,n(30)));      // контур заливки: отдельно от линий
    else if(e.t==='SOLID')r.pts=[10,11,12,13].map(k=>W([n(k),n(k+10)],n(30)));
    else if(e.t==='TEXT'||e.t==='MTEXT'){r.text=plain((g[3]||'')+(g[1]||''));[r.x,r.y]=e.t==='MTEXT'?[n(10),n(20)]:W([n(10),n(20)],n(30));r.rot=e.t==='MTEXT'&&g[11]!==undefined?Math.atan2(n(21),n(11))*180/Math.PI:n(50)}
    return r})}}
function ocs(x,y,z){                                      // система координат объекта -> мировая, вид сверху
  if(Math.abs(x)<1e-12&&Math.abs(y)<1e-12)return z<0?(p=>[-p[0],p[1]]):(p=>[p[0],p[1]]);
  const U=v=>{const l=Math.hypot(...v);return v.map(a=>a/l)},C=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n=U([x,y,z]),ax=U(Math.abs(n[0])<1/64&&Math.abs(n[1])<1/64?C([0,1,0],n):C([0,0,1],n)),ay=C(n,ax);
  return(p,h=0)=>[ax[0]*p[0]+ay[0]*p[1]+n[0]*h,ax[1]*p[0]+ay[1]*p[1]+n[1]*h]}
function arc(cx,cy,r,a,b){if(b<=a)b+=360;const s=Math.max(2,Math.ceil((b-a)*Math.PI/180/Math.max(.02,2*Math.acos(Math.max(-1,1-.01/Math.max(r,.02)))))),o=[];for(let i=0;i<=s;i++){const q=(a+(b-a)*i/s)*Math.PI/180;o.push([cx+r*Math.cos(q),cy+r*Math.sin(q)])}return o}
function flat(v,close){const o=[],n=v.length;for(let i=0;i<n;i++){const a=v[i];o.push([a[0],a[1]]);if(i===n-1&&!close)break;const b=v[(i+1)%n];
    if(a[2]){const t=4*Math.atan(a[2]),dx=b[0]-a[0],dy=b[1]-a[1],c=1/Math.tan(t/2),cx=(a[0]+b[0]-dy*c)/2,cy=(a[1]+b[1]+dx*c)/2,r=Math.hypot(a[0]-cx,a[1]-cy),s=Math.atan2(a[1]-cy,a[0]-cx),k=Math.max(2,Math.ceil(Math.abs(t)/(2*Math.acos(Math.max(-1,1-.01/Math.max(r,.02))))));for(let j=1;j<k;j++)o.push([cx+r*Math.cos(s+t*j/k),cy+r*Math.sin(s+t*j/k)])}}
  if(close&&n)o.push([v[0][0],v[0][1]]);return o}

/* ---------- запись: шаблон AutoCAD 2013 с листами, слоями и стилями + объекты ---------- */
const N=v=>{const s=String(+(+v).toFixed(9));return s.includes('.')||s.includes('e')?s:s+'.0'};
const LTS={DASHDOT:.5,DASHED:.5};
const ARC_=[[50,0,0,.1457477352,-.0127512684,.01524,-.16764],[355,0,0,-.0281947371,.1528454762,.012192,-.1341124673],[100.4514447,.0121456056,-.0010626028,.1175529977,.1400942015,.012952007,-.1424721957],[46.1842,0,.04064,.2168632327,-.0336338623,.02286,-.25146],[96.63555761,.01807192,.0378372,.1899233072,.1979408997,.0194280185,-.2137084865],[351.18415117,0,.04064,.1899233073,.1979408997,.0182879737,-.2011677855],[21,.02032,.03048,.121291513,-.0818121585,.01524,-.16764],[326,.02032,.03048,.0494416227,.1473503729,.012192,-.134112],[71.451445,.0304276261,.0236623201,.1707331354,.0655382151,.012952007,-.1424719501],[37.5,0,0,.0024708826,.0676440311,0,-.1324864,0,-.136144,0,-.13462],[7.5,0,0,.05345573,.0801444599,0,-.0776224,0,-.1294384,0,-.051308],[-32.5,-.0453136,0,.1084724761,-.0045829952,0,-.0508,0,-.158496,0,-.210312],[-42.5,-.0656336,0,.1185033451,.0203411928,0,-.06604,0,-.1052576,0,-.149352]];  // при масштабе 0.0008
class Writer{
  constructor(tpl){this.tpl=tpl.replace(/\r/g,'');this.h=parseInt(/\$HANDSEED\n\s*5\n(\w+)/.exec(this.tpl)[1],16);this.ms=/BLOCK_RECORD\n\s*5\n(\w+)\n330\n\w+\n100\nAcDbSymbolTableRecord\n100\nAcDbBlockTableRecord\n\s*2\n\*Model_Space/.exec(this.tpl)[1];this.br=/TABLE\n\s*2\nBLOCK_RECORD\n\s*5\n(\w+)/.exec(this.tpl)[1];this.ent=[];this.blk=[];this.rec=[];this.nd=0;this.list=[]}
  id(){return(this.h++).toString(16).toUpperCase()}
  e(type,layer,extra,sub,own,to){(to||this.ent).push('0',type,'5',this.id(),'330',own||this.ms,'100','AcDbEntity','8',layer,...extra.map(String),'100',sub[0],...sub.slice(1).map(String))}
  lt(l){return l?[6,l,...(LTS[l]?[48,LTS[l]]:[])]:[]}
  line(a,b,layer,lt,own,to){this.e('LINE',layer,this.lt(lt),['AcDbLine',10,N(a[0]),20,N(a[1]),30,'0.0',11,N(b[0]),21,N(b[1]),31,'0.0'],own,to)}
  poly(pts,layer,close,lt){this.e('LWPOLYLINE',layer,this.lt(lt),['AcDbPolyline',90,pts.length,70,close?1:0,...pts.flatMap(p=>[10,N(p[0]),20,N(p[1])])])}
  circle(c,r,layer,lt){this.e('CIRCLE',layer,lt?[6,lt]:[],['AcDbCircle',10,N(c[0]),20,N(c[1]),30,'0.0',40,N(r)])}
  text(t,x,y,o={}){const{h=.25,al='BOTTOM_CENTER',rot=0,style='YAZI_I',layer='YAZI',w=1}=o,[v,a]=al.split('_');
    this.e('TEXT',layer,[],['AcDbText',10,N(x),20,N(y),30,'0.0',40,N(h),1,t,...(rot?[50,N(rot)]:[]),...(w!==1?[41,N(w)]:[]),7,style,72,{LEFT:0,CENTER:1,RIGHT:2}[a],11,N(x),21,N(y),31,'0.0',100,'AcDbText',73,{BOTTOM:1,MIDDLE:2,TOP:3}[v]])}
  mtext(t,x,y,h,w,o={}){const{style='YAZI',layer='YAZI',at=1,ls=1.05,rot=0,own,to,mask}=o,ch=[...Array(Math.ceil(t.length/250)||1)].map((_,i)=>t.slice(i*250,i*250+250));
    this.e('MTEXT',layer,[],['AcDbMText',10,N(x),20,N(y),30,'0.0',40,N(h),...(w?[41,N(w)]:[]),71,at,...ch.flatMap((c,i)=>[i<ch.length-1?3:1,c]),7,style,...(rot?[50,N(rot)]:[]),...(ls?[44,N(ls)]:[]),...(mask?[90,3,63,256,45,'1.1',441,0]:[])],own,to)}
  hatch(paths,pat,sc,layer,color,angle=0){const ar=pat==='AR-CONC',k=sc/.0008,rows=ar?ARC_.map(r=>[r[0],...r.slice(1).map(v=>v*k)]):[[45+angle,0,0,-3.175*sc*Math.SQRT1_2*Math.cos(angle*Math.PI/180)*1-3.175*sc*Math.SQRT1_2*Math.sin(angle*Math.PI/180),3.175*sc*Math.SQRT1_2*Math.cos(angle*Math.PI/180)-3.175*sc*Math.SQRT1_2*Math.sin(angle*Math.PI/180)]];
    this.e('HATCH',layer,color?[62,color]:[],['AcDbHatch',10,'0.0',20,'0.0',30,'0.0',210,'0.0',220,'0.0',230,'1.0',2,pat,70,0,71,0,91,paths.length,...paths.flatMap(p=>[92,3,72,0,73,1,93,p.length,...p.flatMap(q=>[10,N(q[0]),20,N(q[1])]),97,0]),75,1,76,1,52,N(angle),41,N(sc),77,0,78,rows.length,...rows.flatMap(r=>[53,N(r[0]),43,N(r[1]),44,N(r[2]),45,N(r[3]),46,N(r[4]),79,r.length-5,...r.slice(5).flatMap(v=>[49,N(v)])]),98,0])}
  dim(p1,p2,base,ang,style,lfac,text='<>',layer='OLCU'){            // размер с готовым блоком, засечки 1,2 мм
    const a=ang*Math.PI/180,u=[Math.cos(a),Math.sin(a)],n=[-u[1],u[0]],pr=p=>{const t=(p[0]-base[0])*u[0]+(p[1]-base[1])*u[1];return[base[0]+u[0]*t,base[1]+u[1]*t]},s=pr(p1),e=pr(p2);
    let L=Math.hypot(e[0]-s[0],e[1]-s[1]),d=L>1e-9?[(e[0]-s[0])/L,(e[1]-s[1])/L]:u;
    const m=[(s[0]+e[0])/2-d[1]*.205,(s[1]+e[1])/2+d[0]*.205],name='*D'+ ++this.nd,rec=this.id(),B=this.blk,P=(p,q,k)=>[p[0]+q[0]*k,p[1]+q[1]*k];
    this.rec.push('0','BLOCK_RECORD','5',rec,'330',this.br,'100','AcDbSymbolTableRecord','100','AcDbBlockTableRecord','2',name,'340','0','70','0','280','1','281','0');
    B.push('0','BLOCK','5',this.id(),'330',rec,'100','AcDbEntity','8','0','100','AcDbBlockBegin','2',name,'70','1','10','0.0','20','0.0','30','0.0','3',name,'1','');
    for(const[p,q]of[[p1,s],[p2,e]]){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),v=l>1e-9?[(q[0]-p[0])/l,(q[1]-p[1])/l]:n;this.line(P(p,v,.12),P(q,v,.12),'0','',rec,B)}
    for(const q of[s,e])this.e('INSERT',layer,[],['AcDbBlockReference',2,'_OBLIQUE',10,N(q[0]),20,N(q[1]),30,'0.0',41,'0.24',42,'0.24',...(ang?[50,N(ang)]:[])],rec,B);
    this.line(P(s,d,-.12),P(e,d,.12),'0','',rec,B);
    this.mtext(text==='<>'?String(Math.round(L*lfac)):text,m[0],m[1],.25,0,{at:5,ls:0,rot:ang,layer,own:rec,to:B,mask:1});
    for(const q of[s,p1,p2])this.e('POINT','Defpoints',[],['AcDbPoint',10,N(q[0]),20,N(q[1]),30,'0.0'],rec,B);
    B.push('0','ENDBLK','5',this.id(),'330',rec,'100','AcDbEntity','8','0','100','AcDbBlockEnd');
    this.e('DIMENSION',layer,[],['AcDbDimension',280,0,2,name,3,style,10,N(s[0]),20,N(s[1]),30,'0.0',11,N(m[0]),21,N(m[1]),31,'0.0',70,32,71,5,1,text,100,'AcDbAlignedDimension',13,N(p1[0]),23,N(p1[1]),33,'0.0',14,N(p2[0]),24,N(p2[1]),34,'0.0',50,N(ang),100,'AcDbRotatedDimension'])}
  save(repl){                                            // repl: [что в шаблоне, на что]
    let t=this.tpl;for(const[a,b]of repl)t=t.replace(a,()=>b);
    const put=(mark,after,rows)=>{const i=t.indexOf(mark);if(i<0)throw Error('template');const j=after?i+mark.length:i;t=t.slice(0,j)+rows.join('\n')+(rows.length?'\n':'')+t.slice(j)};
    put('\nENTITIES\n',true,this.ent);
    const b=t.indexOf('\nBLOCKS\n'),be=t.indexOf('\n  0\nENDSEC\n',b)+1;t=t.slice(0,be)+this.blk.join('\n')+(this.blk.length?'\n':'')+t.slice(be);
    const r=t.indexOf('\nBLOCK_RECORD\n'),re=t.indexOf('\n  0\nENDTAB\n',r)+1;t=t.slice(0,re)+this.rec.join('\n')+(this.rec.length?'\n':'')+t.slice(re);
    return t.replace(/(\$HANDSEED\n\s*5\n)\w+/,(_,a)=>a+this.id())}
}
/* ---------- ZIP: для DXF на claude.ai и для файла Excel; сжимает сам браузер ---------- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^c>>>1:c>>>1;t[n]=c>>>0}return t})();
/* files: [[имя, текст], ...] */
async function zip(files,type='application/zip'){
  const enc=new TextEncoder(),H=(n,f)=>{const b=new DataView(new ArrayBuffer(n));let p=0;f((v,k)=>{k===4?b.setUint32(p,v,true):b.setUint16(p,v,true);p+=k});return b.buffer},out=[],dir=[];let off=0,dl=0;
  for(const[name,text]of files){
    const data=enc.encode(text),nm=enc.encode(name);let c=~0;for(const b of data)c=CRC[(c^b)&255]^c>>>8;c=~c>>>0;
    const pk=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
    const same=w=>{w(20,2);w(0x800,2);w(8,2);w(0,2);w(33,2);w(c,4);w(pk.length,4);w(data.length,4);w(nm.length,2);w(0,2)},at=off;
    out.push(H(30,w=>{w(0x04034b50,4);same(w)}),nm,pk);off+=30+nm.length+pk.length;
    dir.push(H(46,w=>{w(0x02014b50,4);w(20,2);same(w);w(0,2);w(0,2);w(0,2);w(0,4);w(at,4)}),nm);dl+=46+nm.length}
  return new Blob([...out,...dir,H(22,w=>{w(0x06054b50,4);w(0,2);w(0,2);w(files.length,2);w(files.length,2);w(dl,4);w(off,4);w(0,2)})],{type})}
window.DXF={decode,parse,Writer,zip};
}

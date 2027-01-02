/* Работа 1: что спросить после чтения DXF. Спрашиваем только то, чего нет в файле. Тексты: [русский, азербайджанский]. */
{
const W=window.WORKS.find(w=>w.id==='rabota-1'), r2=v=>Math.round(v*100)/100, r3=v=>Math.round(v*1000)/1000, f3=v=>(+v).toFixed(3);
W.accept=['Нужен DXF, где есть план и поперечник дороги с кюветами с двух сторон.','Plan və hər iki tərəfdə kanalı olan yol eninə kəsiyi olan DXF lazımdır.','You need a DXF with the plan and a road cross-section that has ditches on both sides.'];
W.none=['На этом поперечнике нет кювета с двух сторон, поэтому труба с кюветом по нему не считается.','Bu kəsikdə hər iki tərəfdə kanal yoxdur, ona görə kanallı boru hesablanmır.','This cross-section does not have ditches on both sides, so a pipe with a ditch cannot be calculated from it.'];
W.pick=['На каком пикете труба?','Boru hansı piketdədir?','At which station is the pipe?'];
W.pickName=s=>[`${s.station} м`,`${s.station} m`,`${s.station} m`];

/* нужная часть плана в коротком виде, чтобы хранить вместе с объектом */
W.pack=(E,it)=>{const src={ex:it.ex,plan:it.plan,E:[]};if(!it.plan)return src;const c=it.plan.c,v=(a,i)=>r3(a-c[i%2]);
  src.E=E.filter(e=>(e.pts&&e.t!=='SOLID'&&/^(_0|Line|Plan_Layihe|Yol_)/.test(e.layer)||e.text&&e.layer==='Yol_Ox_Text')&&(e.pts||[[e.x,e.y]]).some(p=>Math.hypot(p[0]-c[0],p[1]-c[1])<60)).map(e=>e.pts?[e.layer,e.t,...e.pts.flat().map(v)]:[e.layer,'#',e.text,v(e.x,0),v(e.y,1),r3(e.rot||0)]);return src};
const unpack=src=>{const c=src?.plan?.c;return c?src.E.map(a=>{if(a[1]==='#')return{t:'TEXT',layer:a[0],text:a[2],x:c[0]+a[3],y:c[1]+a[4],rot:a[5]};const pts=[];for(let i=2;i<a.length;i+=2)pts.push([c[0]+a[i],c[1]+a[i+1]]);return{t:a[1],layer:a[0],pts}}):[]};
window.UNPACK1=unpack;
W.make=(d,r,src,tpl)=>W.build(d,r,src?.ex,src?.plan,unpack(src),tpl);
W.fileName=d=>`Boru_${d.dn||500}mm_${String(d.station).replace('.','_')}m`;
W.objName=d=>+d.dn>500?[`Труба ${d.dn} мм на ${d.station} м`,`${d.station} m-də ${d.dn} mm boru`,`Pipe ${d.dn} mm at ${d.station} m`]:[`Труба на ${d.station} м`,`${d.station} m-də boru`,`Pipe at ${d.station} m`];
W.template='works/rabota-1-shablon.txt';
W.noPlan=['План дороги в DXF упрощён, потому что в исходных данных нет линии трубы на плане.','DXF-də yolun planı sadələşdirilib, çünki ilkin məlumatda planda boru xətti yoxdur.','The road plan in the DXF is simplified, because the source data has no pipe line on the plan.'];
W.ready=src=>src?.plan?null:W.noPlan;

/* данные, которые зависят от направления воды */
// земля за кюветом, если её отметки в файле нет: по линии земли, но не выше бровки
const M0=(d,k)=>d['m0'+k]??d['m'+k];
const outer=(d,k)=>{const x=(d['brow'+k]+M0(d,k)*(d['browZ'+k]-d['ditch'+k])+d.ditchW+1.5)*(k==='L'?-1:1),P=[...d.ground].sort((a,b)=>a.x-b.x);if(!P.length)return d['browZ'+k];
  let z=x<=P[0].x?P[0].z:P[P.length-1].z;for(let i=1;i<P.length;i++)if(P[i-1].x<=x&&x<=P[i].x&&P[i].x>P[i-1].x)z=P[i-1].z+(P[i].z-P[i-1].z)*(x-P[i-1].x)/(P[i].x-P[i-1].x);
  return r3(Math.min(d['browZ'+k],Math.max(d['ditch'+k]+.3,z)))};
const fit=(d,src)=>{const k=d.dir==='LR'?'L':'R',o=d.dir==='LR'?'R':'L',e=src.plan?.['end'+k],t=src.plan?.t,along=!e||Math.abs(e.u[0]*t[0]+e.u[1]*t[1])>.9,z=src.ex?.['out'+k]??outer(d,k);
  d.zOut=d['ditch'+o];
  if(along){d.head=r2(d['brow'+k]+M0(d,k)*(d['browZ'+k]-d['ditch'+k]));d.headZ=z;d.ditchI=0}
  else{d.head=src.plan['off'+k];d.headZ=e.edge??z;d.ditchI=Math.abs(e.i)<=10?e.i:0}return d};
W.fill=it=>{const s=W.sample.data,d={...s,...it.d,dir:it.d.ditchL>=it.d.ditchR?'LR':'RL',slope:.8,soil:'clay',lining:true};if(!it.d.pav)d.pav=s.pav;return fit(d,it)};

/* подбор рабочих ответов: выход не выше дна кювета, вода течёт в трубу, кожух под дорожной одеждой */
const{maxOut,maxSlope,bad,geom}=window.RASCHET1, pc=v=>String(v).replace('.',',')+'%', deep=(d,z)=>d['ditch'+(d.dir==='LR'?'R':'L')]-z;
const digs=(d,z)=>{const h=deep(d,z);return h>.0005?[`, кювет на выходе углубить на ${Math.round(h*100)} см`,`, çıxışda kanalı ${Math.round(h*100)} sm dərinləşdirmək`,`, deepen the outlet ditch by ${Math.round(h*100)} cm`]:[', как дно кювета',', kanalın dibi kimi',', same as the ditch bottom']};
const side=x=>x==='LR'?['слева направо','soldan sağa','left to right']:['справа налево','sağdan sola','right to left'];
/* что предложить, когда ответы не дают рабочей трубы: [[надпись, новые данные], ...] */
W.fixes=(d,src)=>{const o=[],z=maxOut(d),alt=fit({...d,dir:d.dir==='LR'?'RL':'LR'},src||{}),za=maxOut(alt);
  const A=z===null?null:[z,[`Поставить выход на ${f3(z)}`,`Çıxışı ${f3(z)} qoymaq`,`Set the outlet at ${f3(z)}`],{...d,zOut:z}],B=za===null?null:[za,[`Пустить воду ${side(alt.dir)[0]}, выход на ${f3(za)}`,`Suyu ${side(alt.dir)[1]} axıtmaq, çıxış ${f3(za)}`,`Let the water flow ${side(alt.dir)[2]}, outlet at ${f3(za)}`],{...alt,zOut:za}];
  if(A)o.push([A[1].map((t,i)=>t+digs(d,z)[i]),A[2]]);
  if(B&&(!A||deep(alt,za)+.1<deep(d,z)))o.unshift([B[1].map((t,i)=>t+digs(alt,za)[i]),B[2]]);
  const k=maxSlope(d);if(k&&k<d.slope)o.push([[`Оставить выход ${f3(d.zOut)}, уклон сделать ${pc(k)}`,`Çıxışı ${f3(d.zOut)} saxlamaq, mailliyi ${pc(k)} etmək`,`Keep the outlet at ${f3(d.zOut)} and make the slope ${pc(k)}`],{...d,slope:k}]);
  return o};

/* встанет ли труба с кожухом на этом поперечнике: null или причина. Диаметр спрашивает первый экран (работа 2) */
W.fits=(it,dn)=>{const d={...W.fill(it),dn:String(dn)};if(W.fixes({...d,slope:.1},it).length)return null;const z=W.why(d);return z.length?z:[{h:['Труба не помещается под дорогой','Boru yolun altına yerləşmir','The pipe does not fit under the road'],rows:[],p:['При любой отметке выхода и любом направлении воды кожух заходит в дорожную одежду или вода не войдёт в трубу.','Çıxışın istənilən yüksəkliyində və suyun istənilən istiqamətində köynək yol geyiminə daxil olur və ya su boruya girmir.','At any outlet level and any flow direction, the casing enters the pavement or water does not enter the pipe.'],src:null,own:OWN}]};

/* все причины сразу для окна «?»: те же проверки, что в bad */
const OWN=['это проверка сайта по отметкам дороги и кюветов. Документа к ней нет.','Bu, saytın yol və kanal yüksəklikləri üzrə yoxlamasıdır. Ona aid sənəd yoxdur.','this is the check the site makes from the road and ditch levels. There is no document for it.'],zz=v=>{const s=v.toFixed(3).replace('.',',');return[s,s,s]},cmm=v=>[`${Math.ceil(v*100-1e-6)} см`,`${Math.ceil(v*100-1e-6)} sm`,`${Math.ceil(v*100-1e-6)} cm`];
W.why=d=>{const g=geom(d),o=[],add=(h,rows,p)=>o.push({h,rows,p,src:null,own:OWN});
  if(g.error){add(['Труба не помещается под дорогой','Boru yolun altına yerləşmir','The pipe does not fit under the road'],/^Верх/.test(g.error[0])?[[['Верх кожуха на выходе','Çıxışda köynəyin üstü','Top of the casing at the outlet'],zz(d.zOut+window.RASCHET1.size(d.dn).JT)],[['Бровка дороги','Yolun qaşı','Road shoulder'],zz(d.dir==='LR'?d.browZR:d.browZL)]]:[],g.error);return o}
  if(g.ZR>g.old[1]+.0005)add(['Выход выше дна кювета','Çıxış kanalın dibindən yuxarıdır','The outlet is above the ditch bottom'],[[['Выход трубы','Borunun çıxışı','Pipe outlet'],zz(g.ZR)],[['Дно кювета на выходе','Çıxışda kanalın dibi','Ditch bottom at the outlet'],zz(g.old[1])],[['Выше на','Yuxarıdır','Higher by'],cmm(g.ZR-g.old[1])]],['Вода падала бы из трубы на дно кювета и размывала его.','Su borudan kanalın dibinə düşüb onu yuyardı.','Water would fall from the pipe onto the ditch bottom and wash it out.']);
  if(g.ZL>g.zi0+.0005)add(['Вода не войдёт в трубу','Su boruya girməyəcək','Water will not enter the pipe'],[[['Вход трубы','Borunun girişi','Pipe inlet'],zz(g.ZL)],[['Дно кювета на входе','Girişdə kanalın dibi','Ditch bottom at the inlet'],zz(g.zi0)],[['Выше на','Yuxarıdır','Higher by'],cmm(g.ZL-g.zi0)]],['Дно трубы на входе выше дна кювета, вода будет стоять перед ней. Опустите выход или уменьшите уклон.','Girişdə borunun dibi kanalın dibindən yuxarıdır, su onun qarşısında qalacaq. Çıxışı aşağı salın və ya mailliyi azaldın.','The pipe bottom at the inlet is above the ditch bottom, so water will stand in front of it. Lower the outlet or reduce the slope.']);
  if(g.cm<-.0005)add(['Кожух заходит в дорожную одежду','Köynək yol geyiminə daxil olur','The casing enters the pavement'],[[['Заходит на','Daxil olur','Enters by'],cmm(-g.cm)],[['Дорожная одежда','Yol geyimi','Pavement'],[`${f3(d.pav).replace(/0$/,'').replace('.',',')} м`,`${f3(d.pav).replace(/0$/,'').replace('.',',')} m`,`${f3(d.pav).replace(/0$/,'').replace('.',',')} m`]]],['Над трубой нельзя сделать дорожную одежду на полную толщину. Опустите трубу.','Borunun üstündə yol geyimini tam qalınlıqda düzəltmək olmaz. Borunu aşağı salın.','The pavement cannot be built to its full thickness above the pipe. Lower the pipe.']);
  return o};

const SL=[.8,.5,1];
W.ask=(d,src)=>{const L=f3(d.ditchL),R=f3(d.ditchR),lr=d.ditchL>=d.ditchR,out=d.dir==='LR'?d.ditchR:d.ditchL,q=[];
  // при обратном направлении сразу показываем, сколько придётся копать
  const far=x=>{const g=fit({...d,dir:x},src),z=maxOut({...g,slope:1}),h=z===null?0:deep(g,z);return h>.1?[`, кювет на выходе придётся углубить на ${Math.ceil(h*100)} см`,`, çıxışda kanalı ${Math.ceil(h*100)} sm dərinləşdirmək lazım olacaq`,`, the outlet ditch will have to be deepened by ${Math.ceil(h*100)} cm`]:['','','']};
  const op=x=>{const n=side(x),h=far(x);return[x,n.map((t,i)=>t[0].toUpperCase()+t.slice(1)+h[i])]},a=op('LR'),b=op('RL');
  q.push({id:'dir',q:['Куда течёт вода?','Su hansı tərəfə axır?','Which way does the water flow?'],hint:[`Дно левого кювета ${L}, правого ${R}.`,`Sol kanalın dibi ${L}, sağ kanalın dibi ${R}.`,`Left ditch bottom ${L}, right ditch bottom ${R}.`],opts:lr?[a,b]:[b,a],after:x=>fit(x,src)});
  if(src.askPav)q.push({id:'pav',q:['Какая толщина дорожной одежды?','Yol geyiminin qalınlığı nə qədərdir?','How thick is the pavement?'],hint:['В файле её нет.','Faylda yoxdur.','It is not in the file.'],opts:[[.55,['0,55 м','0,55 m','0.55 m']]],own:true});
  // готовые отметки проходят при любом готовом уклоне
  const top=maxOut({...d,slope:Math.max(...SL)})??out, lim=maxOut({...d,slope:.1})??out, zs=[top,r3(top-.05)];
  const why=lim<out-.0005?[` Выше ${f3(lim)} нельзя: вода не войдёт в трубу или кожух зайдёт в дорожную одежду.`,` ${f3(lim)}-dən yuxarı olmaz: su boruya girməz və ya köynək yol geyiminə daxil olar.`,` It cannot be above ${f3(lim)}: water would not enter the pipe or the casing would enter the pavement.`]:['','',''];
  q.push({id:'zOut',q:['На какой отметке выход трубы?','Borunun çıxışı hansı yüksəklikdədir?','What is the level of the pipe outlet?'],hint:['Это низ трубы внутри, там где вода выходит в кювет.'+why[0],'Bu, suyun kanala çıxdığı yerdə borunun daxili dibidir.'+why[1],'This is the inside bottom of the pipe, where the water leaves into the ditch.'+why[2]],
    opts:zs.map(z=>[z,digs(d,z).map(t=>f3(z)+t)]),own:true,max:lim,over:[`Нельзя выше ${f3(lim)}: труба не будет работать.`,`${f3(lim)}-dən yuxarı olmaz: boru işləməyəcək.`,`It cannot be above ${f3(lim)}: the pipe will not work.`]});
  const ms=maxSlope(d)??.1,sl=SL.filter(v=>v<=ms);if(!sl.length)sl.push(ms);
  q.push({id:'slope',q:['Какой уклон трубы?','Borunun mailliyi nə qədərdir?','What is the pipe slope?'],opts:sl.map(v=>[v,[pc(v),pc(v),pc(v)]]),own:true,max:ms,over:[`При выходе ${f3(d.zOut)} уклон не больше ${pc(ms)}.`,`Çıxış ${f3(d.zOut)} olanda maillik ${pc(ms)}-dən çox olmaz.`,`With the outlet at ${f3(d.zOut)} the slope must not exceed ${pc(ms)}.`]});
  q.push({id:'soil',q:['Какой грунт?','Qrunt hansıdır?','What is the soil?'],hint:['От грунта зависит откос траншеи.','Xəndəyin yamacı qruntdan asılıdır.','The trench slope depends on the soil.'],opts:W.groups.flatMap(g=>g.fields).find(f=>f.id==='soil').opts.filter(o=>o[0]!=='own')});
  q.push({id:'lining',q:['Укрепить кювет на входе бетоном?','Girişdə kanalı betonla üzləmək?','Line the inlet ditch with concrete?'],hint:['У трубы кювет углубляется. Бетон защищает его от размыва.','Boru yanında kanal dərinləşir. Beton onu yuyulmadan qoruyur.','The ditch gets deeper next to the pipe. Concrete protects it from erosion.'],opts:[[true,['Да, на длине 5 м','Bəli, 5 m uzunluqda','Yes, 5 m long']],[false,['Нет','Xeyr','No']]]});
  return q};
}

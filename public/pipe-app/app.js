/* Оболочка сайта: меню работ, форма, сохранение, языки. О самих работах ничего не знает. */
{
const WORKS=window.WORKS, $=i=>document.getElementById(i), esc=t=>String(t).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const LANGS=['RU','AZ','EN'],CODES=['ru','az','en'], UI={
  site:['Дорожные расчёты','Yol hesablamaları','Road calculations'],homet:['Что будем чертить?','Nə çəkirik?','What shall we draw?'],homen:['Выберите сооружение. Сайт прочитает ваш DXF с дорогой, рассчитает размеры и отдаст готовый чертёж с объёмами.','Qurğunu seçin. Sayt yolun DXF faylını oxuyacaq, ölçüləri hesablayacaq və həcmlərlə hazır çertyoj verəcək.','Choose a structure. The site reads your DXF with the road, works out the sizes and returns a finished drawing with quantities.'],
  back:['Все сооружения','Bütün qurğular','All structures'],backp:['Назад к вопросам: диаметр, материал, кожух','Suallara qayıt: diametr, material, köynək','Back to the questions: diameter, material, casing'],jac:['бетон, с бетонным кожухом','beton, beton köynəkli','concrete, with a concrete casing'],begun:['Начато, можно продолжить','Başlanıb, davam etmək olar','Started, you can continue'],kept:['Сохранено объектов:','Saxlanmış obyektlər:','Saved objects:'],goin:['Открыть','Aç','Open'],soon:['Раздел готовится','Bölmə hazırlanır','This section is being prepared'],name:['Название объекта','Obyektin adı','Object name'],
  save:['Сохранить','Saxla','Save'],copy:['Сохранить как новый','Yeni kimi saxla','Save as new'],del:['Удалить','Sil','Delete'],del2:['Удалить','Silinsin:','Delete'],yes:['Да, удалить','Bəli, sil','Yes, delete'],no:['Отмена','Ləğv et','Cancel'],ren:['Переименовать','Adını dəyiş','Rename'],renamed:['Переименовано.','Adı dəyişdirildi.','Renamed.'],
  list:['Сохранённые объекты','Saxlanmış obyektlər','Saved objects'],empty:['Список пуст. Сохраните готовый чертёж, и он появится здесь.','Siyahı boşdur. Hazır çertyoju saxlayın, burada görünəcək.','The list is empty. Save a finished drawing and it will appear here.'],load:['Загружаю список…','Siyahı yüklənir…','Loading the list…'],now:['открыт сейчас','indi açıqdır','open now'],delfail:['Не получилось удалить. Повторите.','Silmək alınmadı. Təkrar edin.','Could not delete. Try again.'],xls:['Скачать ведомость в Excel','Cədvəli Excel-də yüklə','Download the bill of quantities in Excel'],cols:[['Наименование','Adı','Item'],['Единица','Ölçü vahidi','Unit'],['Количество','Miqdar','Quantity']],noxls:['Не удалось скачать файл Excel. Повторите.','Excel faylını yükləmək alınmadı. Təkrar edin.','Could not download the Excel file. Try again.'],
  saved:['Сохранено.','Saxlanıldı.','Saved.'],deleted:['Удалено.','Silindi.','Deleted.'],dirty:['Есть несохранённые изменения.','Saxlanmamış dəyişikliklər var.','There are unsaved changes.'],
  opened:['Открыт объект','Açıldı:','Opened'],fail:['Не удалось сохранить. Проверьте связь и повторите.','Saxlamaq alınmadı. Əlaqəni yoxlayın və təkrar edin.','Could not save. Check the connection and try again.'],
  nodb:['Сохранение сейчас недоступно. Ввод запоминается в этом браузере.','Saxlama indi mümkün deyil. Məlumatlar bu brauzerdə qalır.','Saving is not available now. Your input is kept in this browser.'],needname:['Напишите название объекта.','Obyektin adını yazın.','Enter the object name.'],
  bad:['Исправьте отмеченные поля, показан прежний расчёт.','Qeyd olunan sahələri düzəldin, əvvəlki hesab göstərilir.','Correct the marked fields. The previous calculation is shown.'],num:['Нужно число','Rəqəm lazımdır','A number is needed'],from:['от','ən az','from'],to:['до','ən çox','to'],
  add:['Добавить точку','Nöqtə əlavə et','Add a point'],rm:['Убрать точку','Nöqtəni sil','Remove the point'],min2:['Нужно минимум 2 точки','Ən az 2 nöqtə lazımdır','At least 2 points are needed'],check:['Обратите внимание','Diqqət edin','Please note'],bill:['Ведомость объёмов работ','İş həcmləri cədvəli','Bill of quantities'],
  steps:[['Загрузить DXF','DXF yüklə','Upload DXF'],['Ответить на вопросы','Suallara cavab ver','Answer the questions'],['Скачать готовый DXF','Hazır DXF-i yüklə','Download the finished DXF']],
  drop:['Выберите файл DXF','DXF faylı seçin','Choose a DXF file'],drag:['или перетащите его сюда','və ya bura sürüşdürün','or drag it here'],reading:['Читаю файл…','Fayl oxunur…','Reading the file…'],
  manual:['Ввести размеры вручную','Ölçüləri əl ilə daxil et','Enter the sizes by hand'],open:['Открыть','Aç','Open'],
  dwg:['Это файл DWG, его сайт прочитать не может. В AutoCAD выберите «Сохранить как» и тип DXF, потом загрузите новый файл.','Bu DWG faylıdır, sayt onu oxuya bilmir. AutoCAD-də «Save As» və DXF növünü seçin, sonra yeni faylı yükləyin.','This is a DWG file, the site cannot read it. In AutoCAD choose “Save As” and the DXF type, then upload the new file.'],
  binary:['Это двоичный DXF. В AutoCAD сохраните его как обычный DXF (ASCII).','Bu ikilik DXF-dir. AutoCAD-də onu adi DXF (ASCII) kimi saxlayın.','This is a binary DXF. In AutoCAD save it as a regular DXF (ASCII).'],
  notdxf:['Это не DXF. Выберите файл с окончанием .dxf.','Bu DXF deyil. Sonu .dxf olan faylı seçin.','This is not a DXF. Choose a file that ends with .dxf.'],
  nosec:['В файле не найден поперечник дороги.','Faylda yolun eninə kəsiyi tapılmadı.','No road cross-section was found in the file.'],
  qn:['Вопрос','Sual','Question'],of:['из','/','of'],backq:['Назад','Geri','Back'],next:['Дальше','Davam','Next'],own:['Другое значение','Başqa qiymət','Another value'],def:['по умолчанию','standart','default'],
  ready:['Чертёж готов: оглавление и 8 листов','Çertyoj hazırdır: cədvəl və 8 vərəq','Drawing ready: contents and 8 sheets'],get:['Скачать DXF','DXF-i yüklə','Download DXF'],making:['Готовлю файл…','Fayl hazırlanır…','Preparing the file…'],
  file:['Скачается файл','Yüklənəcək fayl:','File to download:'],exp:['Сохранить список в файл','Siyahını fayla saxla','Save the list to a file'],imp:['Загрузить список из файла','Siyahını fayldan yüklə','Load the list from a file'],
  move:['Чтобы перенести объекты на другой компьютер, сохраните список в файл и загрузите его там.','Obyektləri başqa kompüterə köçürmək üçün siyahını fayla saxlayın və orada yükləyin.','To move the objects to another computer, save the list to a file and load it there.'],here:['Объекты хранятся только в этом браузере.','Obyektlər yalnız bu brauzerdə saxlanır.','The objects are kept only in this browser.'],
  impok:['Добавлено объектов:','Əlavə olunan obyektlər:','Objects added:'],impsame:['Уже были в списке:','Siyahıda artıq var idi:','Already in the list:'],impbad:['В этом файле нет списка объектов.','Bu faylda obyekt siyahısı yoxdur.','There is no list of objects in this file.'],
  zip:['Придёт ZIP. Распакуйте его, внутри файл','ZIP gələcək. Onu açın, içində fayl:','You will get a ZIP. Unpack it, the file inside is'],got:['Файл передан на скачивание.','Fayl yükləməyə verildi.','Download started.'],
  nodl:['Скачать не получилось. Откройте сайт на claude.ai под своим именем и повторите.','Yükləmək alınmadı. Saytı claude.ai-da öz adınızla açın və təkrar edin.','Could not download. Open the site on claude.ai under your own name and try again.'],
  no:['Такую трубу построить нельзя','Belə boru qurmaq olmaz','This pipe cannot be built'],pickfix:['Выберите рабочий вариант:','İşlək variantı seçin:','Choose an option that works:'],nofix:['Проверьте отметки дороги и кюветов в разделе «Подробно».','«Ətraflı» bölməsində yol və kanal yüksəkliklərini yoxlayın.','Check the road and ditch levels under “Details”.'],openfix:['Откройте объект, там есть рабочие варианты.','Obyekti açın, orada işlək variantlar var.','Open the object to see the options that work.'],
  whyq:['Почему не подходит','Niyə uyğun deyil','Why it does not fit'],whyn:['Причин:','Səbəblərin sayı:','Number of reasons:'],whysrc:['Откуда правило:','Qayda haradandır:','Where the rule comes from:'],whyown:['Не из нормы:','Normadan deyil:','Not from a standard:'],whyalt:['Что взять вместо','Əvəzinə nə götürmək','What to use instead'],close:['Закрыть','Bağla','Close'],
  nomake:['Не удалось собрать DXF. Проверьте размеры в разделе «Подробно».','DXF yığılmadı. «Ətraflı» bölməsində ölçüləri yoxlayın.','Could not build the DXF. Check the sizes under “Details”.'],
  answers:['Изменить ответы','Cavabları dəyiş','Change the answers'],anew:['Новый файл','Yeni fayl','New file'],more:['Подробно: все размеры и объёмы','Ətraflı: bütün ölçülər və həcmlər','Details: all sizes and quantities'],
  foot:['Расчёт учебный, не для строительства. Перед работой его проверяет ответственный инженер.','Hesablama tədris üçündür, tikinti üçün deyil. İşdən əvvəl məsul mühəndis yoxlamalıdır.','Training calculation, not for construction. A responsible engineer must check it before any work.']};
/* работы с pipe это одна труба: вход у них общий, экран работы с main. Других сооружений пока нет, поэтому сайт сразу открывается на нём, без меню */
const PIPE=WORKS.filter(w=>w.pipe),MAIN=PIPE.find(w=>w.main),CARDS=WORKS.filter(w=>!w.pipe||w.main),LAND=CARDS.length===1&&MAIN;let fed=null;   // fed: файл, по которому открыта труба с кожухом
const HOME={id:'',home:true,soon:true,title:UI.homet,note:UI.homen};   // стартовая страница: её рисует home(), карточки берутся из WORKS
const S={lang:0,work:'',at:'',clean:1,drafts:{}};                     // drafts[work]={id,name,data} (числа хранятся как введённый текст)
const T=a=>S.lang===2?String(a[2]??a[0]).replace(/(\d),(?=\d)/g,'$1.'):a[S.lang]??a[0], U=k=>T(UI[k]), quo=s=>S.lang===2?`“${s}”`:`«${s}»`;   // в английском дробная часть после точки
const upd=x=>{const w=WORKS.find(w=>w.id===x.work);return w?.migrate?w.migrate(x):x};      // старые записи -> новый вид
let items=null,ents=null,msg='',tpl={};                 // прочитанный файл живёт до выбора пикета
let db=null,dl=null,docs=[],W,D,last=null,loaded=false;
const clone=o=>JSON.parse(JSON.stringify(o)), fields=(w=W)=>(w.groups||[]).flatMap(g=>g.fields);
const num=v=>{const t=String(v??'').replace(/[\s\u00a0]/g,'').replace(',','.').replace('−','-');return /^-?(\d+\.?\d*|\.\d+)$/.test(t)?+t:NaN};
const show=(f,d)=>!f.when||f.when(d);

function parse(){                                        // текст формы -> числа и ошибки
  if(W.screen)return{d:D.data,err:{}};
  const d={},err={};
  for(const f of fields()){const v=D.data[f.id];
    if(f.kind==='select'||f.kind==='check')d[f.id]=v;
    else if(f.kind==='points'){d[f.id]=v.map(p=>({x:num(p.x),z:num(p.z)}));d[f.id].forEach((p,i)=>{if(!isFinite(p.x)||!isFinite(p.z))err[f.id+i]=U('num')});if(v.length<2)err[f.id]=U('min2')}
    else d[f.id]=num(v)}
  for(const f of fields())if(!f.kind&&show(f,d)){const v=d[f.id];
    if(!isFinite(v))err[f.id]=U('num');else if(v<f.min||v>f.max)err[f.id]=`${U('from')} ${f.min} ${U('to')} ${f.max}`}
  for(const f of fields())if(!f.kind&&!show(f,d)&&!isFinite(d[f.id]))d[f.id]=W.sample.data[f.id];
  return{d,err}}
const canon=v=>Array.isArray(v)?v.map(canon):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>[k,canon(v[k])])):v;
const norm=()=>JSON.stringify(W.screen?canon(D.data):parse().d)+D.name;
const fresh=w=>({id:'',name:T(w.sample.name),data:clone(w.sample.data),step:w.ask?'file':'done',qi:0,src:null});
const wipe=(s,out)=>{for(const w of WORKS)if(w.rest&&s.drafts?.[w.id])w.rest(s.drafts[w.id],out);return s};   // данные дороги (поперечник, насыпь) на компьютере не храним
function keep(){try{localStorage.setItem('road-v1',JSON.stringify(wipe(clone(S))))}catch{}}

/* ---------- вывод ---------- */
function nav(){
  document.documentElement.lang=CODES[S.lang];window.LANG=S.lang;
  $('site').textContent=U('site');$('back').textContent=U(W.pipe&&!W.main?'backp':'back');$('back').hidden=!!W.home||W===LAND;
  // пункты меню: работы с одинаковым menu лежат в одном всплывающем списке
  const M=new Map;for(const w of LAND?[]:CARDS){const k=w.menu||w.title;if(!M.has(k[0]))M.set(k[0],{t:k,L:[]});M.get(k[0]).L.push(w)}
  $('nav').innerHTML=[...M.values()].map(({t,L},i)=>`<div class="mn"><button type="button" aria-expanded="false" aria-controls="mn${i}"${L.includes(W)?' class="cur"':''}>${esc(T(t))}</button><ol id="mn${i}" hidden>${L.map(w=>`<li><a href="#${w.id}"${w===W?' aria-current="page"':''}><span>${esc(T(w.title))}${w.soon&&!w.screen?`<small>${U('soon')}</small>`:''}</span></a></li>`).join('')}</ol></div>`).join('');
  $('langs').innerHTML=LANGS.map((l,i)=>`<button type="button" data-l="${i}" aria-pressed="${i===S.lang}">${l}</button>`).join('');
  $('title').textContent=T((W.page||W).title);$('note').textContent=T((W.page||W).note);
  $('l-more').textContent=U('more');$('l-name').textContent=U('name');$('foot').textContent=U('foot');
  $('l-list').textContent=U('list');for(const k of['save','copy','xls'])$(k).textContent=U(k)}
let edit=null;                                          // {id,mode:'ren'|'del',text}: строка списка, которую сейчас меняют
const mate=x=>x.work===W.id||!!W.pipe&&PIPE.some(w=>w.id===x.work), mine=()=>docs.filter(mate).sort((a,b)=>String(b.at||'').localeCompare(String(a.at||''))), stamp=a=>{const d=new Date(a);return a&&!isNaN(d)?d.toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric'})+', '+d.toTimeString().slice(0,5):''};
function list(){
  if(W.home)return home();
  if(W.soon)return;
  $('bar').hidden=D.step!=='done'||!!W.screen&&!last;$('lib').hidden=D.step==='ask'||D.step==='pick';$('save').disabled=$('copy').disabled=!db||!loaded;
  const my=mine();if(edit&&!my.some(x=>x.id===edit.id))edit=null;
  const b=(a,t,c='')=>`<button type="button" data-a="${a}" class="${c}">${esc(t)}</button>`;
  $('list').innerHTML=my.map(x=>{const e=edit?.id===x.id?edit.mode:'',sub=[x.id===D.id&&D.step==='done'?U('now'):'',stamp(x.at)].filter(Boolean).join(' · ');
    return`<li data-id="${esc(x.id)}"${x.id===D.id&&D.step==='done'?' class="on"':''}>`+(e==='ren'?`<form class="ren"><input id="ren" maxlength="80" autocomplete="off" aria-label="${U('name')}" value="${esc(edit.text)}"><button>${U('save')}</button>${b('no',U('no'))}</form>`
      :e==='del'?`<div class="nm"><b>${U('del2')} ${esc(quo(x.name))}?</b></div>${b('yes',U('yes'),'bad')}${b('no',U('no'))}`
      :`<div class="nm"><b>${esc(x.name)}</b><small>${sub}</small></div>${b('open',U('open'))}${WORKS.find(w=>w.id===x.work).make?b('get',U('get')):''}${b('ren',U('ren'))}${b('del',U('del'))}`)+'</li>'}).join('')||(loaded?`<li class="mut">${U('empty')}</li>`:db?`<li class="mut">${U('load')}</li>`:'');
  $('exp').textContent=U('exp');$('impl').textContent=U('imp');$('move').textContent=(dl?.direct?U('here')+' ':'')+U('move');$('exp').disabled=!dl||!my.length;$('imp').disabled=!db||!loaded;
  const f=$('ren');if(f){f.focus();f.setSelectionRange(f.value.length,f.value.length)}}
$('list').addEventListener('input',e=>{if(e.target.id==='ren')edit.text=e.target.value});
$('list').addEventListener('keydown',e=>{if(e.key==='Escape'&&edit){const id=edit.id;edit=null;list();back(id)}});
const back=(id,a='open')=>$('list').querySelector(`[data-id="${CSS.escape(id)}"] [data-a=${a}]`)?.focus();
$('list').addEventListener('submit',async e=>{e.preventDefault();const id=edit.id,name=edit.text.trim();if(!name){status(U('needname'));return}
  try{const x=docs.find(q=>q.id===id);await db.doc('objects/'+id).update(W.migrate&&x?{name,data:x.data}:{name});if(D.id===id){D.name=name;$('name').value=name;keep()}edit=null;list();back(id,'ren');status(U('renamed'))}catch{status(U('fail'))}});
$('list').addEventListener('click',async e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a,id=b.closest('li').dataset.id,x=docs.find(q=>q.id===id);if(!x)return;
  if(a==='open')openDoc(x);
  else if(a==='ren'){edit={id,mode:'ren',text:x.name};status('');list()}
  else if(a==='del'){edit={id,mode:'del'};status('');list();back(id,'no')}
  else if(a==='no'){edit=null;list();back(id)}
  else if(a==='yes'){b.disabled=true;try{await db.doc('objects/'+id).delete();if(D.id===id){D.id='';keep()}edit=null;list();status(U('deleted'))}catch{b.disabled=false;status(U('delfail'))}}
  else if(a==='get'){b.disabled=true;const w=WORKS.find(w=>w.id===x.work),d=num2(x.data,w),r=w.calc(d);if(r.error)status(`${x.name}: ${T(r.error)} ${U('openfix')}`);else await give(d,r,srcOf(x),status,w);b.disabled=false}});
/* перенос на другой компьютер: весь список работы одним файлом */
$('exp').onclick=async()=>{const o=mine().map(({id,...x})=>x),n='obyektler_'+new Date().toISOString().slice(0,10)+'.json';
  try{await dl.save({filename:n,data:new Blob([JSON.stringify({road:1,objects:o})],{type:'application/json'})});status(U('got'))}catch(e){if(e?.code!=='declined')status(U('nodl'))}};
$('imp').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let L;
  try{L=JSON.parse(await f.text()).objects.filter(x=>x&&WORKS.some(w=>w.id===x.work)&&typeof x.name==='string'&&x.data&&typeof x.data==='object').map(upd);if(!L.length)throw 0}catch{status(U('impbad'));return}
  const key=x=>JSON.stringify([x.work,x.name,x.at]),have=new Set(docs.map(key));let a=0,b=0;
  try{for(const x of L){if(have.has(key(x))){b++;continue}have.add(key(x));await db.collection('objects').doc().set({work:x.work,name:x.name.slice(0,80),data:x.data,src:typeof x.src==='string'?x.src:'null',at:String(x.at||'')});a++}}catch{status(U('fail'));return}
  status(`${U('impok')} ${a}.${b?` ${U('impsame')} ${b}.`:''}`)});
const num2=(v,w=W)=>{if(w.screen)return v;const d={};for(const f of fields(w)){const q=v?.[f.id]??w.sample.data[f.id];d[f.id]=f.kind==='points'?q.map(p=>({x:num(p.x),z:num(p.z)})):f.kind?q:num(q)}return d};
const srcOf=x=>{try{return JSON.parse(x.src||'null')}catch{return null}};

/* ---------- три шага ---------- */
const big=(k,t,sub,cls='')=>`<button type="button" class="opt ${cls}" data-o="${k}">${esc(t)}${sub?`<small>${esc(sub)}</small>`:''}</button>`;
/* карточка работы: about короткое описание (если нет, берётся note) */
const begun=w=>{const d=S.drafts[w.id];return!!d&&(w.screen?!!d.data?.t:d.step==='ask'||!!d.src||!!d.id||d.step==='done'&&!!w.ask)};
function home(){
  const M=new Map;for(const w of CARDS){const k=w.menu||w.title;if(!M.has(k[0]))M.set(k[0],{t:k,L:[]});M.get(k[0]).L.push(w)}
  const h=[...M.values()].map(({t,L})=>(M.size>1?`<h2>${esc(T(t))}</h2>`:'')+`<div class="cards">${L.map(w=>{const n=docs.filter(x=>x.work===w.id).length,off=w.soon&&!w.screen,s=off?U('soon'):[begun(w)?U('begun'):'',n?`${U('kept')} ${n}`:''].filter(Boolean).join(' · ');
    return`<a class="work" href="#${w.id}"><span class="wt"><b>${esc(T(w.title).replace(/ (мм|mm)/g,'\u00a0$1'))}</b><span>${esc(T(w.about||w.note))}</span>${s?`<small>${esc(s)}</small>`:''}<i>${U('goin')}</i></span></a>`}).join('')}</div>`).join('');
  if($('wiz').dataset.h!==h||!$('wiz').querySelector('.cards')){const f=document.activeElement?.closest?.('a.work')?.hash;$('wiz').innerHTML=h;$('wiz').dataset.h=h;if(f)$('wiz').querySelector(`a[href="${f}"]`)?.focus({preventScroll:true})}}
function wiz(){
  if(W.home){for(const k of['steps','out','bar','lib'])$(k).hidden=true;$('note').hidden=false;home();return}
  if(W.soon){for(const k of['steps','note','out','bar','lib'])$(k).hidden=true;
    $('wiz').innerHTML=`<div class="soon"><h2>${U('soon')}</h2><p>${esc(T(W.note).replace(/^[^.]*\.\s*/,''))}</p></div>`;return}
  if(W.screen){$('steps').hidden=$('out').hidden=true;$('note').hidden=false;const X=D;      // работа рисует экран сама, оболочка хранит и отдаёт файлы
    W.screen($('wiz'),{T,U:k=>UI[k],D,keep,esc,file:fl,xls,load:()=>load(),ask:askWhy,qb,jacket,done:(r,nm)=>{if(D!==X)return;last=r;if(r&&(!D.name||D.name===D.an)){D.name=D.an=nm;$('name').value=nm}list();if(!saving)dirty();keep()}});return}
  const n={file:0,pick:1,ask:1,done:2}[D.step], e=$('wiz');if(W.pipe&&LAND){$('title').textContent=`${T(W.page.title)} ${D.data.dn} ${T(['мм','mm','mm'])}`}
  $('steps').hidden=!W.ask;$('steps').innerHTML=UI.steps.map((t,i)=>`<li${i===n?' aria-current="step"':i<n?' class="ok"':''}>${esc(T(t))}</li>`).join('');
  $('out').hidden=D.step!=='done';$('note').hidden=D.step!=='file';
  const err=msg?`<p class="warn e" role="alert">${esc(T(W[msg]||UI[msg]))}</p>`:'';
  if(D.step==='file'){
    e.innerHTML=`${err}<label class="drop" id="drop"><input type="file" id="file" accept=".dxf"><b>${U('drop')}</b><span>${U('drag')}</span><span>${esc(T(W.accept))}</span></label>
      <div class="row">${big('manual',U('manual'),'','sm')}</div>`}
  else if(D.step==='pick'){
    e.innerHTML=`<h2>${esc(T(W.pick))}</h2><div class="opts">${(items||[]).map((x,i)=>x.bad?'':big(i,T(W.pickName(x)))).join('')}</div><div class="row"><button type="button" data-o="back">${U('backq')}</button></div>`}
  else if(D.step==='ask'){const{d}=parse(),Q=W.ask(d,D.src||{}),i=Math.min(D.qi,Q.length-1),q=Q[i],f=fields().find(f=>f.id===q.id),on=D.seen?.includes(q.id)?JSON.stringify(d[q.id]):'',hit=q.opts.some(o=>JSON.stringify(o[0])===on);
    e.innerHTML=`<p class="mut">${U('qn')} ${i+1} ${U('of')} ${Q.length}</p><h2>${esc(T(q.q))}</h2>${q.hint?`<p class="mut">${esc(T(q.hint))}</p>`:''}
      <div class="opts">${q.opts.map((o,k)=>big(k,T(o[1]),k?'':U('def'),JSON.stringify(o[0])===on?'on':'')).join('')}</div>
      ${q.own?`<form class="own" id="own"><label><span>${U('own')}${f.unit?', '+T(f.unit):''}</span><input id="ownv" inputmode="decimal" value="${on&&!hit?esc(D.data[q.id]):''}"></label><button>${U('next')}</button><em id="owne" role="alert"></em></form>`:''}
      <div class="row"><button type="button" data-o="back">${U('backq')}</button></div>`}
  else{const note=W.ready?.(D.src);
    e.innerHTML=!W.ask?'':`<div id="stop" hidden></div><div class="get"><div><h2>${U('ready')}</h2><p class="mut" id="getn">${fl()} ${esc(W.fileName(parse().d))}.dxf</p>${note?`<p class="mut">${esc(T(note))}</p>`:''}</div><button type="button" class="go" id="get">${U('get')}</button></div>
      <div class="row">${D.src?`<button type="button" data-o="again">${U('answers')}</button>`:''}<button type="button" data-o="new">${U('anew')}</button></div>`;
    load()}}
/* знак «?» и окно «почему не подходит». items: [{h, rows:[[что, сколько]], p, src, own}], alt: готовый html с тем, что взять вместо; on: нажатия на кнопки внутри */
const qb=k=>`<button type="button" class="q" data-q="${esc(k)}" aria-haspopup="dialog" aria-label="${U('whyq')}" title="${U('whyq')}"><span>?</span></button>`;
function askWhy({name,items:R,alt,on}){const e=$('why'),b=document.activeElement;
  e.innerHTML=`<div class="wh"><div class="whh"><h2 id="whyt">${U('whyq')}</h2><button type="button" data-x aria-label="${U('close')}">×</button></div>${name?`<p class="nm2">${esc(name)}</p>`:''}${R.length>1?`<p class="mut">${U('whyn')} ${R.length}</p>`:''}`
    +R.map((r,i)=>`<section><h3>${R.length>1?i+1+'. ':''}${esc(T(r.h))}</h3>${r.rows.length?`<dl>${r.rows.map(a=>`<div><dt>${esc(T(a[0]))}</dt><dd>${esc(T(a[1]))}</dd></div>`).join('')}</dl>`:''}<p>${esc(T(r.p))}</p>${r.src?`<p class="mut"><b>${U('whysrc')}</b> ${esc(T(r.src))}.</p>`:''}${r.own?`<p class="mut"><b>${U('whyown')}</b> ${esc(T(r.own))}</p>`:''}</section>`).join('')
    +(alt?`<section><h3>${U('whyalt')}</h3>${alt}</section>`:'')+`<button type="button" class="go" data-x>${U('close')}</button></div>`;
  e.onclick=z=>{if(z.target===e||z.target.closest('[data-x],a')){e.close();return}if(z.target.closest('[data-k]')){e.close();on?.(z)}};
  e.onclose=()=>{if(b?.isConnected)b.focus({preventScroll:true})};e.showModal();e.scrollTop=0}
const fl=()=>U(dl?.direct?'file':'zip');
function load(w=W){if(window.SHABLON?.[w.template])return window.SHABLON[w.template];if(w.template&&!tpl[w.id])tpl[w.id]=fetch(w.template).then(r=>{if(!r.ok)throw 0;return r.text()}).catch(()=>{tpl[w.id]=null;return''});return tpl[w.id]}
function step(s){msg='';D.step=s;edit=null;status('');if(s==='done')all();else{wiz();list()}keep();const h=$('wiz').querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}scrollTo(0,0)}
async function take(file){
  if(!file)return;msg='';$('wiz').innerHTML=`<p class="drop"><b>${U('reading')}</b></p>`;await new Promise(r=>setTimeout(r,30));
  try{ents=DXF.parse(DXF.decode(await file.arrayBuffer())).ents;items=W.read(ents)}
  catch(e){msg=['dwg','binary','notdxf'].includes(e.message)?e.message:'notdxf';return wiz()}
  const ok=items.filter(x=>!x.bad);if(!ok.length){msg=items.length?'none':'nosec';return wiz()}
  if(ok.length===1)use(ok[0]);else step('pick')}
/* труба с кожухом: работа 1 с файлом первого экрана, DXF второй раз не спрашиваем. Если файл тот же, прежние ответы остаются */
function jacket(d,E,st){const w=PIPE.find(w=>!w.main),dn=String(Math.round(d*1000)),old=S.drafts[w.id];if(E&&fed===E&&old?.src){move(w.id);setDn(dn);return}
  const D1=S.drafts[w.id]=fresh(w);D1.data.dn=dn;fed=E;move(w.id);if(!E)return;
  ents=E;items=W.read(E);const i=items.find(x=>!x.bad&&Math.abs(x.station-st)<.5);if(i)use(i);else{msg='none';wiz()}}
function setDn(v){if(D.data.dn===v)return;const n=T(W.objName(parse().d));D.data.dn=v;if(!D.id&&D.name===n)D.name=T(W.objName(parse().d));if(D.step==='done')all();else step(D.step)}
function use(it){const d=W.fill(it);d.dn=D.data.dn;const src=W.pack(ents,it);src.askPav=!it.d.pav;
  D=S.drafts[W.id]={id:'',name:T(W.objName(d)),data:text(d),step:'ask',qi:0,src,seen:[]};step('ask')}
const text=d=>{const o={};for(const f of fields())o[f.id]=f.kind==='points'?d[f.id].map(p=>({x:p.x,z:p.z})):d[f.id];return o};
function answer(v){const{d}=parse(),Q=W.ask(d,D.src||{}),q=Q[D.qi];
  if(q.after&&(JSON.stringify(d[q.id])!==JSON.stringify(v)||!D.seen.includes(q.id))){D.data=text(q.after({...d,[q.id]:v}));D.seen=[]}else D.data[q.id]=v;
  if(!D.id&&W.objName(d).includes(D.name))D.name=T(W.objName({...d,[q.id]:v}));   // имя по умолчанию следует за ответами
  if(!D.seen.includes(q.id))D.seen.push(q.id);
  if(++D.qi>=W.ask(parse().d,D.src).length){D.qi=0;step('done')}else step('ask')}
$('wiz').addEventListener('change',e=>{if(e.target.id==='file')take(e.target.files[0])});
for(const k of['dragover','drop','dragleave'])$('wiz').addEventListener(k,e=>{const z=$('drop');if(!z)return;e.preventDefault();z.classList.toggle('over',k==='dragover');if(k==='drop')take(e.dataTransfer.files[0])});
$('wiz').addEventListener('submit',e=>{e.preventDefault();const q=W.ask(parse().d,D.src)[D.qi],f=fields().find(f=>f.id===q.id),v=num($('ownv').value);
  if(isFinite(v)&&v>(q.max??1/0)+1e-9){$('owne').innerHTML=`<span>${esc(T(q.over))}</span>${W.why?qb('s'):''}`;const z=$('owne').querySelector('.q');if(z)z.onclick=()=>askWhy({name:'',items:W.why({...parse().d,[q.id]:v}),alt:`<p>${esc(T(q.over))}</p>`});$('ownv').focus()}else if(!isFinite(v)||v<f.min||v>f.max){$('owne').textContent=isFinite(v)?`${U('from')} ${f.min} ${U('to')} ${f.max}`:U('num');$('ownv').focus()}else answer(v)});
$('wiz').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='get')return get();const o=b.dataset.o;if(o===undefined)return;
  if(o==='manual')step('done');else if(o==='new'){if(W.pipe&&LAND)anew();else{D=S.drafts[W.id]=fresh(W);step('file')}}else if(o==='again'){D.qi=0;step('ask')}
  else if(o==='back'){if(D.step==='ask'&&D.qi>0){D.qi--;step('ask')}else if(D.step==='ask'&&W.pipe&&LAND)move('');else step(D.step==='ask'&&items?.filter(x=>!x.bad).length>1?'pick':'file')}
  else if(D.step==='pick')use(items[+o]);else answer(W.ask(parse().d,D.src)[D.qi].opts[+o][0])});
async function get(){
  const b=$('get'),say=t=>{const n=$('getn');if(n)n.textContent=t};if(!update()){say(U('nomake'));return}
  b.disabled=true;await give(parse().d,last,D.src,say);b.disabled=false}
async function give(d,r,src,say,w=W){                       // собрать DXF и отдать в ZIP
  say(U('making'));await new Promise(q=>setTimeout(q,30));
  try{const t=await load(w);if(!t)throw Error('tpl');const n=w.fileName(d),x=w.make(d,r,src,t),z=dl?.direct?new Blob([x],{type:'application/dxf'}):await DXF.zip([[n+'.dxf',x]]),zip=`${fl()} ${n}.dxf`;
    if(!dl)say(U('nodl'));else try{await dl.save({filename:n+(dl.direct?'.dxf':'.zip'),data:z});say(dl.direct?`${U('got')} ${n}.dxf`:`${U('got')} ${zip}`)}catch(e){say(/declin|cancel|denied/i.test(e?.code||e?.name||e?.message||'')?zip:U('nodl'))}}
  catch(e){console.error(e);say(U('nomake'))}}
function field(f){
  const l=`<span>${esc(T(f.label))}</span>`, v=D.data[f.id];
  if(f.kind==='select')return`<label class="wide" data-f="${f.id}">${l}<select id="f-${f.id}">${f.opts.map(o=>`<option value="${o[0]}"${o[0]===v?' selected':''}>${esc(T(o[1]))}</option>`).join('')}</select></label>`;
  if(f.kind==='check')return`<label class="wide chk" data-f="${f.id}"><input type="checkbox" id="f-${f.id}"${v?' checked':''}>${l}</label>`;
  if(f.kind==='points')return`<div class="wide" data-f="${f.id}"><p>${l}</p><div class="pt">${f.cols.map(c=>`<span>${T(c)}</span>`).join('')}</div>`+v.map((p,i)=>`<div class="pt" data-f="${f.id}${i}"><input id="f-${f.id}-${i}-x" aria-label="${T(f.cols[0])}" value="${esc(p.x)}"><input id="f-${f.id}-${i}-z" inputmode="decimal" aria-label="${T(f.cols[1])}" value="${esc(p.z)}"><button type="button" data-rm="${i}" data-p="${f.id}" aria-label="${U('rm')}">×</button></div>`).join('')+`<button type="button" data-add="${f.id}">${U('add')}</button></div>`;
  return`<label data-f="${f.id}"${f.wide?' class="wide"':''}>${l}<div class="u"><input id="f-${f.id}" ${f.min<0?'':'inputmode="decimal" '}value="${esc(v)}">${f.unit?`<i>${T(f.unit)}</i>`:''}</div></label>`}
function form(){
  const open=[...$('form').querySelectorAll('details')].map(x=>x.open), same=$('form').dataset.w===W.id;$('form').dataset.w=W.id;
  $('form').innerHTML=W.groups.map((g,i)=>`<details${(same?open[i]:g.open)?' open':''}><summary>${T(g.title)}</summary><div class="f">${g.fields.map(field).join('')}</div></details>`).join('');$('name').value=D.name}
function draw(){
  if(!last||W.screen)return;const r=last;
  $('keys').innerHTML=W.keys(r).map(k=>`<div>${T(k[0])}<b>${k[1]}${k[2]?` <small>${T(k[2])}</small>`:''}</b></div>`).join('');
  const pic=(g,box,min)=>{const q=g.draw(r,Math.max(min,box),T);return`<div class="scroll"><svg width="${q.w}" height="${q.h.toFixed(0)}" viewBox="0 0 ${q.w} ${q.h.toFixed(1)}" role="img" aria-label="${T(g.title)}">${q.o}</svg></div>`};
  const wide=e=>{const c=getComputedStyle(e);return Math.floor(e.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight))};
  const A=W.drawings.filter(g=>g.main), B=W.drawings.filter(g=>!g.main);
  $('main').innerHTML=A.map(g=>`<h2>${T(g.title)}</h2>`+pic(g,wide($('main')),760)).join('');
  const rows=g=>g.rows.map(x=>`<tr><td>${T(x[0])}</td><td>${T(x[1])}</td><td>${x[2].toFixed(x[3])}</td></tr>`).join('');
  $('warn').innerHTML=r.warn.length?`<div class="warn"><strong>${U('check')}</strong><ul>${r.warn.map(x=>`<li>${T(x)}</li>`).join('')}</ul></div>`:'';
  $('res').innerHTML=`<div><h2>${U('bill')}</h2></div>`
    +[...W.bill(r)].sort((a,b)=>!!b.total-!!a.total).map(g=>`<div class="${g.total?'total':''}"><table><caption>${T(g.title)}</caption><tbody>${rows(g)}</tbody></table></div>`).join('')
    +W.info(r).map(x=>`<p>${T(x)}</p>`).join('')+B.map(g=>`<div><h2>${T(g.title)}</h2>${pic(g,Math.min(620,wide($('res'))),300)}</div>`).join('')}
function update(){
  if(W.screen){const r=W.calc(D.data);last=r.error?null:r;return!!last}
  const{d,err}=parse();let bad=Object.keys(err).length,msg=bad?U('bad'):'';
  for(const e of $('form').querySelectorAll('[data-f]')){const k=e.dataset.f,x=err[k];e.classList.toggle('bad',!!x);
    let m=[...e.children].find(c=>c.tagName==='EM');if(x){if(!m)e.append(m=document.createElement('em'));m.textContent=x}else m?.remove()}
  for(const f of fields()){const e=$('form').querySelector(`[data-f="${f.id}"]`);if(f.when)e.hidden=!show(f,d)}
  if(!bad){const r=W.calc(d);if(r.error){bad=1;msg=T(r.error)}else{last=r;draw()}stop(r.error&&W.fixes?r.error:null,d)}else stop(null)
  for(const i of['keys','warn','main','res'])$(i).classList.toggle('stale',!!bad);
  $('xls').disabled=!!bad;if($('get'))$('get').disabled=!!bad;if(bad&&D.step==='done')$('more').open=true;let e=$('err');if(msg){if(!e){e=document.createElement('p');e.id='err';e.className='warn e';e.setAttribute('role','alert');$('form').prepend(e)}e.textContent=msg}else e?.remove();
  return!bad}
/* ответы не дают рабочей трубы: вместо скачивания причина и кнопки с рабочими вариантами */
function stop(err,d){const e=$('stop');if(!e)return;e.hidden=!err;$('wiz').querySelector('.get').hidden=!!err;e.innerHTML='';if(!err)return;
  const o=W.fixes(d,D.src);e.innerHTML=`<h2>${U('no')} ${W.why?qb('s'):''}</h2><p>${esc(T(err))}</p><p class="mut">${U(o.length?'pickfix':'nofix')}</p><div class="opts">${o.map(([t],i)=>big('fix'+i,T(t))).join('')}</div>`;
  const z=e.querySelector('.q');if(z)z.onclick=()=>askWhy({items:W.why(d),alt:`<p>${U(o.length?'pickfix':'nofix')}</p><ul>${o.map(([t])=>`<li>${esc(T(t))}</li>`).join('')}</ul>`});
  e.querySelectorAll('.opts button').forEach((b,i)=>b.addEventListener('click',ev=>{ev.stopPropagation();D.data=text(o[i][1]);step('done')}))}
function status(t){$('status').textContent=t||''}
function dirty(){if(W.soon)return status('');if(nd)return status(U('nodb'));const x=docs.find(q=>q.id===D.id);if(x)status(JSON.stringify(x.data)&&norm()!==JSON.stringify(order(x.data))+x.name?U('dirty'):'');else status('')}
const order=d=>{if(W.screen)return canon(d);const o={};for(const f of fields())o[f.id]=f.kind==='points'?(d[f.id]||[]).map(p=>({x:p.x,z:p.z})):d[f.id];return o};
function all(){nav();if(W.soon){last=null;wiz();keep();return}last=null;if(W.screen){$('name').value=D.name;wiz();list();return keep()}form();$('res').innerHTML=$('main').innerHTML=$('keys').innerHTML=$('warn').innerHTML='';wiz();list();if(D.step==='done')update();keep()}
let nd=false;const noDb=()=>{nd=true;status(U('nodb'))};
/* адрес без #работы это стартовая страница; сайт всегда начинается с неё */
function go(to){const id=to??location.hash.slice(1);W=WORKS.find(w=>w.id===id)||LAND||HOME;if(S.at!==W.id&&!(W.pipe&&PIPE.some(w=>w.id===S.at)))wipe(S,1);S.at=W.id;edit=null;if(W.soon){D={id:'',name:'',data:{},step:'soon'};return all()}
  S.work=W.id;if(W.screen){D=S.drafts[W.id]||{id:'',name:'',data:S.screens?.[W.id]||{},step:'done',src:null};D=S.drafts[W.id]=W.migrate?W.migrate(D):D;return all()}
  D=S.drafts[W.id]||=fresh(W);msg='';if(!D.step||D.step==='pick'||D.step==='ask'&&!D.src)D.step=W.ask?'file':'done';
  for(const f of fields())if(D.data[f.id]===undefined||D.data[f.id]===null)D.data[f.id]=clone(W.sample.data[f.id]);all()}   // новые поля у старых записей

/* ---------- действия ---------- */
let t=0;const soon=()=>{clearTimeout(t);t=setTimeout(()=>{update();keep();dirty();if($('getn'))$('getn').textContent=`${fl()} ${W.fileName(parse().d)}.dxf`},160)};
$('form').addEventListener('submit',e=>e.preventDefault());
$('form').addEventListener('input',e=>{const a=e.target.id.slice(2).split('-');
  if(a.length===3)D.data[a[0]][a[1]][a[2]]=e.target.value;else D.data[a[0]]=e.target.type==='checkbox'?e.target.checked:e.target.value;soon()});
$('form').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.add){const p=D.data[b.dataset.add];p.push({x:'',z:''});form();$(`f-${b.dataset.add}-${p.length-1}-x`).focus()}
  else if(b.dataset.rm){D.data[b.dataset.p].splice(+b.dataset.rm,1);form()}
  soon()});
$('name').addEventListener('input',e=>{D.name=e.target.value;keep();dirty()});
$('langs').addEventListener('click',e=>{const l=e.target.dataset.l;if(l){S.lang=+l;all();dirty()}});
addEventListener('hashchange',()=>{go();dirty()});
/* всплывающее меню: нажатие открывает и закрывает, закрывают также Esc, нажатие мимо и выбор пункта */
const menu=(b,on)=>{for(const x of $('nav').querySelectorAll('.mn>button')){const y=on&&x===b;x.setAttribute('aria-expanded',y);x.nextElementSibling.hidden=!y}};
const move=id=>{if(id===W.id)return;try{history.pushState(null,'','#'+id)}catch{}go(id);dirty();scrollTo(0,0)},plain=e=>!e.ctrlKey&&!e.metaKey&&!e.shiftKey;
/* начать сначала: дорога и ответы стираются, сохранённые объекты остаются */
function anew(){wipe(S,1);for(const w of PIPE)if(!w.main)delete S.drafts[w.id];fed=ents=items=null;msg='';if(location.hash.length>1)try{history.pushState(null,'','#')}catch{}go('');dirty();scrollTo(0,0)}
$('site').addEventListener('click',e=>{if(plain(e)){e.preventDefault();LAND?anew():move('')}});
$('back').addEventListener('click',e=>{if(plain(e)){e.preventDefault();move('')}});
$('wiz').addEventListener('click',e=>{const a=e.target.closest('a.work');if(a&&plain(e)){e.preventDefault();move(a.hash.slice(1));$('back').focus({preventScroll:true})}});
$('nav').addEventListener('click',e=>{const b=e.target.closest('.mn>button'),a=e.target.closest('a');
  if(b)menu(b,b.getAttribute('aria-expanded')!=='true');
  else if(a&&plain(e)){e.preventDefault();const id=a.hash.slice(1);if(id===W.id){menu();return}move(id);$('nav').querySelector('.cur')?.focus({preventScroll:true})}});
document.addEventListener('click',e=>{if(!e.target.closest('#nav'))menu()});
addEventListener('popstate',()=>{go();dirty()});
$('nav').addEventListener('keydown',e=>{const b=e.target.closest('.mn')?.firstElementChild;if(!b)return;
  if(e.key==='Escape'){menu();b.focus()}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(b.getAttribute('aria-expanded')!=='true')menu(b,true);const L=[...b.nextElementSibling.querySelectorAll('a')],i=L.indexOf(e.target);L[(i+(e.key==='ArrowDown'?1:i<0?0:-1)+L.length)%L.length].focus()}});
$('nav').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('nav').contains(e.relatedTarget))menu()});
function openDoc(x){if(!x)return;if(x.work!==W.id)move(x.work===LAND.id?'':x.work);W.rest?.({},1);fed=null;const src=srcOf(x);
  D=S.drafts[W.id]={id:x.id,name:x.name,data:{...clone(W.sample?.data||{}),...clone(x.data)},step:'done',qi:0,src,seen:src&&W.ask?W.ask(x.data,src).map(q=>q.id):[]};step('done');status(`${U('opened')} ${quo(x.name)}.`)}
$('more').addEventListener('toggle',()=>{if(D.step==='done')draw()});
let saving=false;
async function save(asNew){
  const name=D.name.trim();if(!name){status(U('needname'));$('name').focus();return}
  if(!update()){status(U('bad'));return}
  const X=D,wk=W.id;saving=true;$('save').disabled=$('copy').disabled=true;
  try{const ref=!asNew&&docs.some(q=>q.id===X.id)?db.doc('objects/'+X.id):db.collection('objects').doc();
    await ref.set({work:wk,name,data:order(parse().d),src:JSON.stringify(D.src||null),at:new Date().toISOString()});X.id=ref.id;X.name=name;keep();status(U('saved'))}
  catch{status(U('fail'))}
  saving=false;list()}
$('save').onclick=()=>save(false);$('copy').onclick=()=>save(true);
$('xls').onclick=()=>xls();
async function xls(){const L=[{k:'title',c:[D.name.trim()||T(W.title)]},{k:'sub',c:[T(W.title)]},{k:'gap'}],row=(k,n,u,v,d)=>L.push({k,c:[n,u,[v,d]]});
  const num=s=>[+s,(String(s).split('.')[1]||'').length],cols=()=>L.push({k:'head',c:UI.cols.map(T)});
  cols();for(const k of W.keys(last))row('row',T(k[0]),k[2]?T(k[2]):'',...num(k[1]));
  L.push({k:'gap'},{k:'sub',c:[U('bill')]});cols();
  for(const g of W.bill(last)){L.push({k:'group',c:[T(g.title)]});for(const x of g.rows)row(g.total?'sum':'row',T(x[0]),T(x[1]),x[2],x[3])}
  L.push({k:'gap'},{k:'note',c:[U('foot')]});
  try{await dl.save({filename:(D.name.replace(/[\\/:*?"<>|]/g,' ').trim()||W.id)+'.xlsx',data:await EXCEL.book(U('bill'),L)})}catch(e){if(e?.code!=='declined')status(U('noxls'))}}
let rw=0;const ro=new ResizeObserver(()=>{const w=$('main').clientWidth;if(w&&w!==rw){rw=w;draw()}});

async function connect(){
  const C=window.claude?.use?window.claude:window.MESTO;if(!C?.use){noDb();return}
  C.use('downloads').then(x=>{dl=x;$('xls').hidden=!x;list();if(D.step==='done')wiz()});
  db=await C.use('db');if(!db){noDb();list();return}
  const tm=setTimeout(()=>noDb(),10000);
  db.collection('objects').onSnapshot(s=>{docs=s.docs.map(x=>upd({...x.data(),id:x.id}));
    if(!s.metadata.fromCache){clearTimeout(tm);nd=false;if(!loaded){loaded=true;dirty()}}list()},()=>{clearTimeout(tm);db=null;noDb();list()})}
/* страница внутри другого сайта (FlowMaster): ?embed=1&lang=en. Своей шапки нет, язык задаёт внешний сайт: в адресе и потом сообщением {lang:'en'} */
const EMB=new URLSearchParams(location.search),setLang=c=>{const i=CODES.indexOf(String(c).slice(0,2));if(i<0||i===S.lang)return;S.lang=i;if(W){all();dirty()}};
if(EMB.has('embed')){addEventListener('message',e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.lang)setLang(e.data.lang)})}
function start(h){
  let o=h;if(!o?.drafts)try{o=JSON.parse(localStorage.getItem('road-v1'))}catch{}
  if(o?.drafts)Object.assign(S,o!==h||!o.clean?wipe(o,1):o,{clean:1});if(LAND&&!h&&location.hash.slice(1)!==PIPE.find(w=>!w.main)?.id)for(const w of PIPE)if(!w.main)delete S.drafts[w.id];if(EMB.has('embed'))setLang(EMB.get('lang'));go(location.hash.slice(1)||(h?.drafts?S.at||'':''));ro.observe($('main'));connect()}
const hot=window.claude?.hot;hot?.snapshot?.(()=>S);
hot?.ready?hot.ready(start):start(hot?.data);
}

/* Обычный сайт без claude.ai: объекты хранятся в этом браузере, файлы скачиваются напрямую. */
{
const KEY='road-objects-v1',subs=new Set();
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}};
const write=(o,tell=true)=>{localStorage.setItem(KEY,JSON.stringify(o));if(tell)fire()};
const fire=()=>{const o=read(),s={docs:Object.entries(o).map(([id,v])=>({id,data:()=>v})),metadata:{fromCache:false}};for(const f of subs)f(s)};
const doc=id=>({id,set:async v=>{const o=read();o[id]=v;write(o)},update:async v=>{const o=read();o[id]={...o[id],...v};write(o)},delete:async()=>{const o=read();delete o[id];write(o)}});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
addEventListener('storage',e=>{if(e.key===KEY||e.key===null)fire()});
const db={doc:p=>doc(p.split('/')[1]),collection:()=>({doc:()=>doc(uid()),onSnapshot:f=>{subs.add(f);setTimeout(fire)}})};
const downloads={direct:true,save:async({filename,data})=>{const u=URL.createObjectURL(data),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}};
window.MESTO={use:async k=>{if(k==='db'){try{localStorage.setItem(KEY+'-t','1');localStorage.removeItem(KEY+'-t');return db}catch{return null}}return k==='downloads'?downloads:null}};
}

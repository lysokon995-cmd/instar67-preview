(async function(){
'use strict';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const number=n=>n.toLocaleString('ru-RU');
const escapeText=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root=document.body.dataset.home;
const header=$('#header'), hamburger=$('.hamb'), drawer=$('#drawer');
const nav=$('.catalog-nav'), panel=$('#departments'), toggle=$('.drop-toggle'), glass=$('.menu .glass');
const field=$('main input[name=q]'),up=$('.up');
const quick=$('#header-search'),query=$('#header-query');
const mobile=matchMedia('(max-width: 980px)'),closeMenu=$('.drawer-close');
const searchHint=query.placeholder;
const hero=document.body.classList.contains('home');
function showSearch(open,restore=false){
 if(mobile.matches)return;
 if(open){
  categories(false);
  query.value=field?.value||'';
 }
 quick.hidden=!open;
 glass.setAttribute('aria-expanded',String(open));
 if(open)query.focus({preventScroll:true});
 else if(restore)glass.focus({preventScroll:true});
}
glass.addEventListener('click',event=>{
 if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 event.preventDefault();showSearch(quick.hidden);
});
quick.querySelector('.search-close').onclick=()=>showSearch(false,true);
document.addEventListener('click',event=>{
 if(!quick.hidden&&!quick.contains(event.target)&&!glass.contains(event.target))showSearch(false);
});
document.addEventListener('focusin',event=>{
 if(!quick.hidden&&!quick.contains(event.target)&&!glass.contains(event.target))showSearch(false);
});
quick.addEventListener('submit',e=>{
 if(mobile.matches)menu(false);
 if(field?.id!=='q'||!$('#lookup').onsubmit)return;
 e.preventDefault();
 field.value=query.value.trim();
 showSearch(false);$('#lookup').requestSubmit();
 $('#total').setAttribute('tabindex','-1');
 $('#total').focus({preventScroll:true});
 $('#catalog .bar').scrollIntoView({block:'start'});
});
let menuTimer;
function categories(show){
 if(show)showSearch(false);
 clearTimeout(menuTimer);
 panel.hidden=!show;
 toggle.setAttribute('aria-expanded',String(show));
}
nav.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')categories(true)});
nav.addEventListener('pointerleave',()=>{menuTimer=setTimeout(()=>categories(false),160)});
nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget))categories(false)});
toggle.onclick=()=>categories(panel.hidden);
nav.addEventListener('keydown',e=>{
 if(e.key==='ArrowDown'){e.preventDefault();categories(true);panel.querySelector('a').focus()}
 if(e.key==='Escape'){categories(false);toggle.focus()}
});
document.addEventListener('click',e=>{if(!nav.contains(e.target))categories(false)});
function menu(open,restore=false){
 if(drawer.hidden===!open)return;
 header.classList.remove('away');
 hamburger.setAttribute('aria-expanded', String(open));
 drawer.hidden=!open;
 quick.hidden=!open;
 header.classList.toggle('expanded',open);
 if(open){
  drawer.scrollTop=0;
  query.value=field?.value||'';
  closeMenu.focus({preventScroll:true});
 }else if(restore)hamburger.focus({preventScroll:true});
}
hamburger.addEventListener('click',()=>menu(true));
closeMenu.addEventListener('click',()=>menu(false,true));
document.addEventListener('click',event=>{if(!event.target.closest('header')||event.target.closest('a'))menu(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(!drawer.hidden)menu(false,true);
  else if(!quick.hidden)showSearch(false,true);
  categories(false);
 }
});
document.addEventListener('focusin',e=>{if(!header.contains(e.target))menu(false)});
header.addEventListener('focusin',()=>header.classList.remove('away'));
let lastY=scrollY;
function layoutSearch(){
 menu(false);
 categories(false);
 quick.hidden=true;
 glass.setAttribute('aria-expanded','false');
 if(mobile.matches)drawer.prepend(quick);
 else header.append(quick);
 query.placeholder=mobile.matches?'Артикул или название':searchHint;
 header.classList.remove('away');
 lastY=scrollY;
 adjust();
}
function adjust(){
 const y=Math.max(0,scrollY);
 header.classList.toggle('solid',y>36);
 if(up)up.hidden=y<160;
 if(mobile.matches){
  glass.hidden=true;
  // Ignore rubber-band overscroll and accumulate small swipes between direction changes.
  const top=Math.min(y,Math.max(0,document.documentElement.scrollHeight-innerHeight));
  if(top<=header.offsetHeight||!drawer.hidden){
   header.classList.remove('away');
   lastY=top;
  }else if(Math.abs(top-lastY)>=10){
   header.classList.toggle('away',top>lastY);
   lastY=top;
  }
 }else{
  const visible=hero&&field&&field.getBoundingClientRect().bottom>header.offsetHeight;
  if(visible&&!quick.hidden)showSearch(false);
  glass.hidden=!!visible;
 }
}
window.addEventListener('scroll',adjust,{passive:true});
window.addEventListener('resize',adjust);
window.addEventListener('pageshow',adjust);
mobile.addEventListener('change',layoutSearch);
layoutSearch();
const slider=$('.shelf .products');
if(slider?.firstElementChild){
 $('#next').onclick=()=>slider.append(slider.firstElementChild);
 $('#prev').onclick=()=>slider.prepend(slider.lastElementChild);
}
for(const thumb of $$('[data-photo]')){
 thumb.onclick=()=>{
  const main=$('.big-photo');
  main.href=thumb.dataset.photo;
  main.querySelector('img').src=main.href;
  $$('[data-photo]').forEach(el=>el.setAttribute('aria-pressed',String(el===thumb)));
 };
}
const box=$('#lightbox'),stage=box.querySelector('.viewer'),picture=stage.querySelector('img'),magnify=box.querySelector('[data-magnify]');
let photos=[],position=0,startX;
function enlarge(larger){
 stage.classList.toggle('large',larger);
 magnify.textContent=larger?'−':'+';
 magnify.setAttribute('aria-label',larger?'Уменьшить фото':'Увеличить фото');
 if(larger)stage.scrollTo((stage.scrollWidth-stage.clientWidth)/2,(stage.scrollHeight-stage.clientHeight)/2);
}
function displayPhoto(index){
 position=(index+photos.length)%photos.length;
 picture.src=photos[position].url;
 picture.alt=photos[position].alt;
 box.querySelector('.viewer-bar span').textContent=(position+1)+' / '+photos.length;
 box.querySelectorAll('[data-step]').forEach(b=>b.hidden=photos.length<2);
 enlarge(false);
}
for(const el of $$('[data-zoom]')){
 el.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  photos=el.matches('.big-photo')&&$('[data-photo]')?
   $$('[data-photo]').map(t=>({url:t.dataset.photo,alt:t.querySelector('img').alt})):
   $$('[data-zoom]').map(t=>({url:t.href,alt:t.querySelector('img')?.alt||t.parentNode.textContent}));
  displayPhoto(Math.max(0,photos.findIndex(p=>new URL(p.url,location.href).href===el.href)));
  box.showModal();
 });
}
for(const b of box.querySelectorAll('[data-step]'))b.onclick=()=>displayPhoto(position+Number(b.dataset.step));
magnify.onclick=picture.onclick=()=>enlarge(!stage.classList.contains('large'));
box.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();displayPhoto(position+(e.key==='ArrowRight'?1:-1))}
 if(e.key==='+'||e.key==='-')enlarge(e.key==='+');
});
stage.addEventListener('touchstart',e=>startX=e.touches.length===1?e.touches[0].clientX:null,{passive:true});
stage.addEventListener('touchend',e=>{
 if(startX==null||stage.classList.contains('large'))return;
 const dx=e.changedTouches[0].clientX-startX;
 if(Math.abs(dx)>55)displayPhoto(position+(dx<0?1:-1));
 startX=null;
},{passive:true});
stage.addEventListener('click',e=>{if(e.target===stage)box.close()});
let level=0;
for(const el of $$('[data-zoom-map]')){
 el.onclick=()=>{
  level=Math.max(0,Math.min(3,level+Number(el.dataset.zoomMap)));
  $('.mapbox img').style.transform='scale('+(1+level*.45)+')';
  for(const c of $$('[data-zoom-map]'))c.disabled=Number(c.dataset.zoomMap)<0?level===0:level===3;
 };
 if(el.dataset.zoomMap==='-1')el.disabled=true;
}
for(const el of $$('[data-close]'))el.onclick=()=>el.closest('dialog').close();
for(const dlg of $$('dialog')){
 dlg.addEventListener('click',e=>{
  if(e.target!==dlg)return;
  const b=dlg.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close();
 });
}
const cookieName='instar67_consent_v2', storage='instar67_viewed_v1';
const decision=()=>document.cookie.split('; ').find(s=>s.startsWith(cookieName+'='))?.split('=')[1];
const banner=$('.cookies'),prefs=$('#prefs');
function remember(){
 const product=$('[data-product]');
 try{
  const history=$('#history');
  if(history){history.hidden=true;history.replaceChildren()}
  if(decision()!=='both'){localStorage.removeItem(storage);return}
  const now=Date.now();
  let list=JSON.parse(localStorage.getItem(storage)||'[]').filter(row=>row&&typeof row.url==='string'&&now>=row.time&&now-row.time<2592000000&&row.url.startsWith(root)&&/^[-a-zA-Z0-9_/]+\.html$/.test(row.url.slice(root.length))).slice(0,6);
  if(product)list=[{url:location.pathname,time:now,label:$('h1').textContent},...list.filter(x=>x.url!==location.pathname)].slice(0,6);
  if(list.length)localStorage.setItem(storage,JSON.stringify(list));else localStorage.removeItem(storage);
  if(history&&list.length){
   const title=document.createElement('h2');title.textContent='Недавно смотрели';history.append(title);
   const clear=document.createElement('button');clear.type='button';clear.textContent='Очистить';
   clear.onclick=()=>{localStorage.removeItem(storage);history.hidden=true;history.replaceChildren()};
   history.append(clear);
   const links=document.createElement('div');links.className='pills';
   list.forEach(item=>{
    const link=document.createElement('a');
    link.href=item.url;if(link.origin!==location.origin)return;link.textContent=item.label;links.append(link);
   });
   history.append(links);history.hidden=false;
  }
 }catch{}
}
function cookies(choice){
 document.cookie=cookieName+'='+choice+'; Max-Age=15552000; Path='+root+'; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');
 banner.hidden=true;document.body.style.removeProperty('--banner');
 prefs.close();remember();
}
$$('[data-cookie]').forEach(btn=>btn.onclick=()=>{
 const choice=btn.dataset.cookie;
 const enabled=choice==='yes'||(choice==='save'&&$('#analytics').checked);
 cookies(enabled?'both':'no');
});
$$('[data-prefs]').forEach(btn=>btn.onclick=()=>{
 $('#analytics').checked=decision()==='both';
 prefs.showModal();
});
// An older partial choice never grants permission for the combined option.
banner.hidden=['both','no'].includes(decision());
new ResizeObserver(()=>document.body.style.setProperty('--banner',banner.offsetHeight+'px')).observe(banner);
remember();
const dialog=$('#rfq'), form=$('.enquiry'),outcome=$('.outcome'),letter=$('.letter'),endpoint=document.body.dataset.api;
const recipient='instarsmol@instar67.ru';
let waiting=false;
function ask(item=''){
 if(waiting){if(!dialog.open)dialog.showModal();return}
 menu(false);
 form.reset();form.elements.namedItem('item').value=item;
 form.elements.phone.setCustomValidity('');form.elements.namedItem('item').setCustomValidity('');form.elements.person.setCustomValidity('');
 outcome.textContent='';letter.hidden=true;
 form.querySelector('.send').disabled=false;
 if(endpoint){
  form.querySelector('.send').textContent='Отправить заявку';
 }
 dialog.showModal();
 if(item && matchMedia('(pointer:fine)').matches)form.elements.person.focus({preventScroll:true});
 dialog.scrollTop=0;
}
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-ask]');
 if(trigger)ask(trigger.dataset.ask||$('.item-summary [data-ask]')?.dataset.ask||'');
});
function validate(){
 const f=form.elements;
 const val=k=>f.namedItem(k).value.trim();
 f.phone.setCustomValidity(!val('phone')&&!val('email')?'Укажите телефон или электронную почту.':val('phone')&&(!/^[+0-9() -]+$/.test(val('phone'))||!/^\d{7,15}$/.test(val('phone').replace(/\D/g,'')))?'Проверьте номер телефона.':'');
 for(const key of ['item','person'])f.namedItem(key).setCustomValidity(val(key)?'':'Заполните поле.');
}
form.addEventListener('input',()=>{validate();outcome.textContent='';letter.hidden=true});
$('.copy').onclick=async()=>{
 const text=letter.querySelector('textarea');text.select();
 try{await navigator.clipboard.writeText(text.value);outcome.textContent='Текст скопирован.'}catch{outcome.textContent='Текст выделен. Скопируйте его в письмо.'}
};
form.onsubmit=async event=>{
 event.preventDefault();validate();
 if(waiting||!form.reportValidity())return;
 const v=Object.fromEntries([...new FormData(form)].map(([k,x])=>[k,x.trim()]));
 if(v.website||v.agree!=='on'||v.read!=='on')return;
 const msg=['Заявка на подбор',v.item,'Имя — '+v.person,v.phone?'Телефон — '+v.phone:'',v.email?'Почта — '+v.email:'',location.origin+location.pathname,'Даю согласие на обработку персональных данных. С политикой ознакомлен. Редакция 22.12.2026.'].filter(Boolean).join('\r\n');
 function manual(open){
  letter.querySelector('textarea').value=msg;letter.hidden=false;
  outcome.textContent=(open?'Подтвердите отправку в своей почте. Если приложение не открылось, скопируйте текст ниже.':'Не удалось подтвердить приём. Можно отправить текст по электронной почте.');
  outcome.scrollIntoView({block:'nearest'});
  if(open)location.href='mailto:'+recipient+'?subject='+encodeURIComponent('Подбор оборудования INSTAR')+'&body='+encodeURIComponent(msg);
 }
 if(!endpoint){manual(true);return}
 waiting=true;form.querySelector('.send').disabled=true;outcome.textContent='Передаём заявку…';
 try{
  const api=new URL(endpoint,location.origin);
  if(api.origin!==location.origin)throw Error();
  const call=async(data)=>{
   const resp=await fetch(api,{method:'POST',body:new URLSearchParams(data),headers:{'X-Instar-Request':'1'},cache:'no-store',signal:AbortSignal.timeout(15000)});
   if(!resp.ok)throw Error();
   return resp.json();
  };
  const token=await call({action:'instar67_token'});if(!token.success)throw Error();
  const result=await call({...v,action:'instar67_send',nonce:token.data,source:location.pathname});
  if(!result.success)throw Error();
  form.reset();outcome.textContent='Заявка передана в почтовую службу INSTAR.';
 }catch{manual(false);form.querySelector('.send').disabled=false}
 finally{waiting=false;outcome.scrollIntoView({block:'nearest'})}
};

for(const tabs of $$('[data-tabs]')){
 const list=tabs.querySelector('nav'),links=Array.from(list.querySelectorAll('a'));
 list.setAttribute('role','tablist');
 list.setAttribute('aria-label','Информация о товаре');
 function select(link,update=false){
  for(const item of links){
   const pane=tabs.querySelector(item.hash),active=item===link;
   item.setAttribute('role','tab');
   item.setAttribute('aria-controls',pane.id);
   item.setAttribute('aria-selected',String(active));
   item.tabIndex=active?0:-1;
   pane.setAttribute('role','tabpanel');
   pane.tabIndex=0;
   pane.hidden=!active;
  }
  if(update)history.replaceState(history.state,'',link.hash);
 }
 const sync=()=>select(links.find(el=>el.hash===location.hash)||links[0]);
 links.forEach((item,i)=>{
  item.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();select(item,true);
  });
  item.addEventListener('keydown',e=>{
   const key={Home:0,End:links.length-1,ArrowRight:(i+1)%links.length,ArrowLeft:(i+links.length-1)%links.length}[e.key];
   if(key===undefined)return;
   e.preventDefault();select(links[key],true);links[key].focus({preventScroll:true});
  });
 });
 sync();
 window.addEventListener('hashchange',sync);
}

try{
 const res=await fetch(root+'static/data.json?v=332b',{cache:'no-store'});
 if(!res.ok)throw Error('HTTP '+res.status);
 const entries=await res.json();
const norm=s=>String(s??"").toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]/g,'');
const facets={g:'Категория',type:'Вид позиции',b:'Бренд',equip:'Для техники',m:'Материал кольца',d1:'Внешний диаметр, мм',d2:'Внутренний диаметр, мм',h:'Высота, мм',bos:'Предварительный тип Bosch',series:'Серия Bosch по обозначению',vehicle:'Транспорт по описанию',w:'Мощность фар'};
const db=entries.map((r,i)=>{
  const [g,code,title,brand,equip,material,dims,kind,image,link,short,alias,uid,power]=r;
  const key=norm(code||r[17]||''), alt=norm(alias);
  const text=[g,g==="Фары рабочего света"?"instar lights instarlights":"",...(r[19]||[]),r[20],code,title,r[15],r[16],r[17],brand,...equip,material,kind,short,alias,...dims,power, g==='Доуконы'||g==='Доуконы HDDF'?'дуокон доукон duocone':'',g==='Bosch Rexroth'?'Бош Рексрот':''].filter(Boolean).map(norm).join(' ');
  const f={g:r[19]||g,type:(r[18]??!image)?'Справочники':'Товары'};
  if(brand)f.b=brand;
  if(equip.length)f.equip=[...new Set(equip.flatMap(v=>v.split(/,\s*/)))];
  if(material)f.m=material;
  if(dims.length)[f.d1,f.d2,f.h]=dims;
  if(kind)f[image?'vehicle':'series']=kind;
  if(r[15])f.bos=r[15];
  if(power)f.w=power+' Вт';
  return {i,key,alt,f,text};
});
const q=$('#q'),groups=$('#groups'),filters=$('#filters'),results=$('#results');
let applied={},draft={},found=[],matches=[],limit=25,timer;
function search(){
  const key=norm(q.value),words=q.value.toLowerCase().split(/\s+/).map(norm).filter(Boolean);
  if(!key){found=db;return}
  const tiers=[[],[],[],[]];
  for(const t of db){
    if(t.key===key)tiers[0].push(t);
    else if(t.alt===key)tiers[1].push(t);
    else if(t.key.startsWith(key)||t.alt.startsWith(key))tiers[2].push(t);
    else if(t.text.includes(key)||words.length&&words.every(w=>t.text.includes(w)))tiers[3].push(t);
  }
  found=tiers.flat();
}
function accepts(t,selected){
  return selected.every(([k,v])=>Array.isArray(t.f[k])?t.f[k].some(x=>v.includes(x)):v.includes(t.f[k]));
}
function refreshFacets(){
  const open=new Set([...groups.querySelectorAll('details[open]')].map(el=>el.dataset.group));
  const first=groups.childElementCount===0;
  const focus=document.activeElement?.dataset?.key,activeValue=document.activeElement?.value;
  const saved=Object.fromEntries([...groups.querySelectorAll('.options')].map(el=>[el.parentElement.dataset.group,[el.scrollTop,el.previousElementSibling?.value||'']]));
  const selected=Object.entries(draft);
  const counts=Object.fromEntries(Object.keys(facets).map(k=>[k,new Map()]));
  let valid=0;
  for(const t of found){
    let failed=null,other=false;
    for(const [k,v]of selected){
      const val=t.f[k];
      if(Array.isArray(val)?val.some(x=>v.includes(x)):v.includes(val))continue;
      if(failed){other=true;break}
      failed=k;
    }
    if(other)continue;
    if(!failed)valid++;
    for(const k in t.f){
      if(failed&&failed!==k)continue;
      const list=counts[k],v=t.f[k];
      if(Array.isArray(v))for(const value of new Set(v))list.set(value,(list.get(value)||0)+1);
      else list.set(v,(list.get(v)||0)+1);
    }
  }
  const fieldOrder=location.search.includes('pick=dimensions')?{d1:facets.d1,d2:facets.d2,h:facets.h,m:facets.m,...facets}:facets;
  groups.innerHTML=Object.entries(fieldOrder).map(([k,title])=>{
    const vals=counts[k],current=draft[k]||[];
    for(const x of current)if(!vals.has(x))vals.set(x,0);
    if(!vals.size||(!current.length&&vals.size===1&&[...vals.values()][0]===valid&&['b','g','type'].includes(k)))return '';
    const rows=[...vals].sort(([a,i],[b,j])=>['d1','d2','h'].includes(k)?Number(a)-Number(b):j-i||a.localeCompare(b,'ru'));
    const show=open.has(k)||first&&(['g','type'].includes(k)||current.length>0)||current.length>0&&!saved[k];
    return '<details data-group="'+k+'" '+(show?'open':'')+'><summary>'+title+(current.length?' ('+current.length+')':'')+'</summary>'+
    (rows.length>20?'<input type="search" aria-label="Искать в фильтре" placeholder="Поиск по значениям">':'')+
    '<div class="options">'+rows.map(([value,n])=>'<label><input type="checkbox" data-key="'+k+'" value="'+escapeText(value)+'" '+(current.includes(value)?'checked':'')+'>'+escapeText(value)+'<small>'+number(n)+'</small></label>').join('')+'</div></details>';
  }).join('');
  for(const box of groups.querySelectorAll('details')){
    const [scroll,val]=saved[box.dataset.group]||[0,''],field=box.querySelector('input[type=search]');
    if(field&&val){field.value=val;filterList(field)}
    box.querySelector('.options').scrollTop=scroll;
  }
  if(focus)Array.from(groups.querySelectorAll('input[type=checkbox]')).find(el=>el.dataset.key===focus&&el.value===activeValue)?.focus({preventScroll:true});
  $('#apply').textContent='Показать '+number(valid);
}
function filterList(field){
  for(const label of field.nextElementSibling.children) label.hidden=!label.querySelector('input').value.toLowerCase().includes(field.value.trim().toLowerCase());
}
groups.oninput=e=>{if(e.target.type==='search')filterList(e.target)};
groups.onchange=e=>{
  if(e.target.type!=='checkbox')return;
  const k=e.target.dataset.key,set=new Set(draft[k]||[]);
  if(e.target.checked)set.add(e.target.value);else set.delete(e.target.value);
  if(set.size)draft[k]=[...set];else delete draft[k];
  refreshFacets();
  if(!filters.classList.contains('visible'))apply('replace');
};
function line(t){
  const [g,code,title,brand,equip,material,dims,kind,image,link,short,alias,uid,power]=entries[t.i];
  const tentative=entries[t.i][15];
  const article=code||entries[t.i][17];
  const sub=[g,(entries[t.i][18]??!image)?'Справочная позиция':'Товар',article&&!(title||'').includes(article)?article:'',tentative?'Предварительно':''].filter(Boolean);
  const extra=entries[t.i][18]?'Исполнение требует уточнения':image?[...equip,material,dims.length?dims.join(' × ')+' мм':'',power?power+' Вт':'',code==='IN-0807-120FL'?'Мощность требует проверки':''].filter(Boolean).join(' · '):g==='Bosch Rexroth'?(tentative?'Тип определён по серии '+kind+'. Точное исполнение нужно проверить.':'Обозначение из перечня. Уточните исполнение и совместимость.'):(!code||!title)?'Неполная строка из перечня. Нужна сверка.':'Цена и применимость по запросу';
  const label=escapeText(tentative?tentative+' · '+title:title||code||'Уточнить позицию');
  return '<article>'+(image?'<a class="thumb" href="'+escapeText(link)+'"><img loading="lazy" src="'+escapeText(image)+'" alt="'+label+'"></a>':'')+'<div><div class="meta">'+escapeText(sub.join(' · '))+'</div><h3>'+(link?'<a href="'+escapeText(link)+'">'+label+'</a>':label)+'</h3><p>'+escapeText(extra||short.slice(0,125))+'</p></div><button class="link" data-id="'+t.i+'">'+((entries[t.i][18]??!image)?'Уточнить':'Запросить')+'</button></article>';
}
function render(){
  const active=$('#active');active.replaceChildren();
  for(const [key,values]of Object.entries(applied))for(const value of values){
    const button=document.createElement('button');button.textContent=facets[key]+' · '+value+' ×';
    button.onclick=()=>{draft=structuredClone(applied);draft[key]=draft[key].filter(x=>x!==value);if(!draft[key].length)delete draft[key];refreshFacets();apply()};
    active.append(button);
  }
  $('#reset').hidden=!Object.keys(applied).length&&!q.value;
  $('#total').textContent='Найдено '+number(matches.length);
  results.innerHTML=matches.slice(0,limit).map(line).join('')||'<p class="empty">Совпадений нет. Уберите один из фильтров или оставьте нам маркировку детали.</p><button id="empty" class="btn">Составить заявку</button>';
  if($('#empty'))$('#empty').onclick=()=>ask(q.value);
  $('#more').hidden=matches.length<=limit;
}
results.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.hidden=true},true);
results.onclick=e=>{
  const id=e.target.closest('[data-id]')?.dataset.id;if(id===undefined)return;
  const [group,code,title]=entries[id];ask([group,code&&title.includes(code)?'':code||entries[id][17],title].filter(Boolean).join(' · '));
};
function apply(mode='push'){
  clearTimeout(timer);limit=25;
  applied=structuredClone(draft);
  const selected=Object.entries(applied);
  matches=selected.length?found.filter(t=>accepts(t,selected)):found;
  if(mode){
    const params=new URLSearchParams();if(q.value.trim())params.set('q',q.value.trim());
    for(const [k,vals]of selected)for(const x of vals)params.append(k,x);
    const target=location.pathname+(params.size?'?'+params:'');
    if(target!==location.pathname+location.search){
      try{history[mode+'State']({},'',target)}catch{location.search=params.toString()}
    }
  }
  filters.classList.remove('visible');render();$('#mobile').setAttribute('aria-expanded','false');
}
function restore(){
  const params=new URLSearchParams(location.search);
  q.value=(params.get('q')||'').slice(0,130);draft={};
  for(const k in facets)if(params.has(k))draft[k]=[...new Set(params.getAll(k))];
  search();refreshFacets();apply(false);
  if(params.get('pick')==='dimensions'){
    for(const el of groups.querySelectorAll('details'))el.open=el.dataset.group==='d1';
    if(matchMedia('(max-width:860px)').matches)$('#mobile').click();
    else document.querySelector('.bar').scrollIntoView({behavior:'instant'});
  }
}
window.onpopstate=restore;
$('#apply').onclick=()=>{search();apply();$('.bar').scrollIntoView()};
$('#clear').onclick=$('#reset').onclick=()=>{draft={};q.value='';search();groups.innerHTML='';refreshFacets();apply()};
$('#mobile').onclick=()=>{filters.classList.add('visible');$('#mobile').setAttribute('aria-expanded','true');$('#closeFilters').focus()};
$('#closeFilters').onclick=()=>{draft=structuredClone(applied);refreshFacets();filters.classList.remove('visible');$('#mobile').setAttribute('aria-expanded','false');$('#mobile').focus()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&filters.classList.contains('visible'))$('#closeFilters').click()});
$('#more').onclick=()=>{limit+=25;render()};
$('#examples').onclick=e=>{if(e.target.tagName==='BUTTON'){q.value=e.target.innerText;draft={};search();refreshFacets();apply()}};
$('#lookup').onsubmit=e=>{e.preventDefault();search();refreshFacets();apply()};
q.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{search();refreshFacets();apply('replace')},240)};
restore();
filters.addEventListener('keydown',e=>{
 if(e.key!=='Tab'||!filters.classList.contains('visible'))return;
 const nodes=[...filters.querySelectorAll('button,input,summary')].filter(t=>t.getClientRects().length);
 if(e.shiftKey&&e.target===nodes[0]){e.preventDefault();nodes.at(-1).focus()}
 else if(!e.shiftKey&&e.target===nodes.at(-1)){e.preventDefault();nodes[0].focus()}
});
matchMedia('(max-width:860px)').addEventListener('change',()=>{if(filters.classList.contains('visible'))$('#closeFilters').click()});
if(location.hash==='#find')q.focus();

}catch(error){
 console.error(error);
 document.querySelector('#total').textContent='Не удалось загрузить каталог. Обновите страницу.';
}
})();
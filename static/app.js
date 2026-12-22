'use strict';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const number=n=>n.toLocaleString('ru-RU');
const escapeText=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root=document.body.dataset.home;
const header=$('#header'), hamburger=$('.hamb'), drawer=$('#drawer');
function menu(open){
  hamburger.setAttribute('aria-expanded', String(open));
  drawer.hidden=!open;
  header.classList.toggle('expanded',open);
}
hamburger.addEventListener('click',()=>menu(drawer.hidden));
document.addEventListener('click',event=>{if(!event.target.closest('header')||event.target.closest('a'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!drawer.hidden){menu(false);hamburger.focus()}});
window.addEventListener('resize',()=>{if(innerWidth>730)menu(false)});
let prev=scrollY;
function adjust(){
 const y=Math.max(0,scrollY);
 header.classList.toggle('solid',y>36);
 if(y<110||!drawer.hidden)header.classList.remove('away');
 else if(Math.abs(y-prev)>6)header.classList.toggle('away',y>prev);
 if(Math.abs(y-prev)>6)prev=y;
}
window.addEventListener('scroll',adjust,{passive:true});
header.addEventListener('focusin',()=>header.classList.remove('away'));
adjust();
const selected=$('.ribbon [aria-current]');
if(selected)selected.parentElement.scrollLeft=selected.offsetLeft-22;
const slider=$('.shelf .products');
if(slider){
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
for(const el of $$('[data-zoom]')){
 el.addEventListener('click',e=>{
  e.preventDefault();
  const box=$('#lightbox'),img=box.querySelector('img');
  img.src=el.href;img.alt=el.querySelector('img').alt;
  box.showModal();
 });
}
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
const cookieName='instar67_consent_v1', storage='instar67_viewed_v1';
const decision=()=>document.cookie.split('; ').find(s=>s.startsWith(cookieName+'='))?.split('=')[1];
const banner=$('.cookies'),prefs=$('#prefs');
function remember(){
 const product=$('[data-product]');
 try{
  if(decision()!=='yes'){localStorage.removeItem(storage);return}
  const now=Date.now();
  let list=JSON.parse(localStorage.getItem(storage)||'[]').filter(row=>now-row.time<2592000000&&String(row.url).startsWith(root)&&!String(row.url).startsWith('//'));
  if(product)list=[{url:location.pathname,time:now,label:$('h1').textContent},...list.filter(x=>x.url!==location.pathname)].slice(0,6);
  if(list.length)localStorage.setItem(storage,JSON.stringify(list));else localStorage.removeItem(storage);
  const history=$('#history');
  if(history&&list.length){
   history.replaceChildren();
   const title=document.createElement('h2');title.textContent='Недавно смотрели';history.append(title);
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
 if(choice==='no'&&$('#history'))$('#history').hidden=true;
 banner.hidden=true;document.body.style.removeProperty('--banner');
 prefs.close();remember();
}
$$('[data-cookie]').forEach(btn=>btn.onclick=()=>cookies(btn.dataset.cookie==='save'?($('#remember').checked?'yes':'no'):btn.dataset.cookie));
$$('[data-prefs]').forEach(btn=>btn.onclick=()=>{$('#remember').checked=decision()==='yes';prefs.showModal()});
banner.hidden=['yes','no'].includes(decision());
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
  form.querySelector('.method').textContent='Заявка будет передана в ООО «Инстар».';
  form.querySelector('.send').textContent='Отправить заявку';
 }
 dialog.showModal();
 if(item)form.elements.person.focus({preventScroll:true});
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
 const msg=['Заявка на подбор',v.item,'Количество — '+v.qty,v.machine?'Техника — '+v.machine:'','Имя — '+v.person,v.phone?'Телефон — '+v.phone:'',v.email?'Почта — '+v.email:'',v.comment,location.origin+location.pathname,'Даю согласие на обработку персональных данных. С политикой ознакомлен. Редакция 22.12.2026.'].filter(Boolean).join('\r\n');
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

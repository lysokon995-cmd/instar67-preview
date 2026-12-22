const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]/g,'');
const facets={g:'Раздел',type:'Тип записи',b:'Бренд',equip:'Для техники',m:'Материал кольца',d1:'Внешний диаметр, мм',d2:'Внутренний диаметр, мм',h:'Высота, мм',bos:'Предварительный тип Bosch',series:'Серия Bosch по обозначению',vehicle:'Транспорт по описанию',w:'Фары, Вт по описанию'};
const db=entries.map((r,i)=>{
  const [g,code,title,brand,equip,material,dims,kind,image,link,short,alias,uid,power]=r;
  const key=norm(code||r[17]||''), alt=norm(alias);
  const text=[g,code,title,r[15],r[16],r[17],brand,...equip,material,kind,short,alias,...dims,power, g==='Доуконы'||g==='Доуконы HDDF'?'дуокон доукон duocone':'',g==='Bosch Rexroth'?'Бош Рексрот':''].filter(Boolean).map(norm).join(' ');
  const f={g,type:image?'Карточки с фото':'Справочники'};
  if(brand)f.b=brand;else if(g==='Фары INSTAR LIGHTS')f.b='INSTAR LIGHTS';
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
};
function line(t){
  const [g,code,title,brand,equip,material,dims,kind,image,link,short,alias,uid,power]=entries[t.i];
  const tentative=entries[t.i][15];
  const sub=[g,image?'Товар':'Перечень',code||entries[t.i][17],tentative?'Предварительно':''].filter(Boolean);
  const extra=image?[...equip,material,dims.length?dims.join(' × ')+' мм':'',power?power+' Вт':'',code==='IN-0807-120FL'?'Мощность требует проверки':''].filter(Boolean).join(' · '):g==='Bosch Rexroth'?(tentative?'Тип определён по серии '+kind+'. Точное исполнение нужно проверить.':'Обозначение из перечня. Уточните исполнение и совместимость.'):(!code||!title)?'Неполная строка из перечня. Нужна сверка.':'Цена и применимость по запросу';
  const label=escapeText(tentative?tentative+' · '+title:title||code||'Уточнить позицию');
  return '<article>'+(image?'<a class="thumb" href="'+escapeText(link)+'"><img loading="lazy" src="'+escapeText(image)+'" alt="'+label+'"></a>':'')+'<div><div class="meta">'+escapeText(sub.join(' · '))+'</div><h3>'+(link?'<a href="'+escapeText(link)+'">'+label+' ↗</a>':label)+'</h3><p>'+escapeText(extra||short.slice(0,125))+'</p></div><button class="link" data-id="'+t.i+'">'+(image?'Запросить':'Уточнить')+'</button></article>';
}
function render(){
  const active=$('#active');active.replaceChildren();
  for(const [key,values]of Object.entries(applied))for(const value of values){
    const button=document.createElement('button');button.textContent=facets[key]+' · '+value+' ×';
    button.onclick=()=>{draft=structuredClone(applied);draft[key]=draft[key].filter(x=>x!==value);if(!draft[key].length)delete draft[key];refreshFacets();apply()};
    active.append(button);
  }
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
  filters.classList.remove('visible');render();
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
$('#mobile').onclick=()=>{filters.classList.add('visible');$('#closeFilters').focus()};
$('#closeFilters').onclick=()=>{draft=structuredClone(applied);refreshFacets();filters.classList.remove('visible');$('#mobile').focus()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&filters.classList.contains('visible'))$('#closeFilters').click()});
$('#more').onclick=()=>{limit+=25;render()};
$('#examples').onclick=e=>{if(e.target.tagName==='BUTTON'){q.value=e.target.innerText;draft={};search();refreshFacets();apply()}};
$('#lookup').onsubmit=e=>{e.preventDefault();search();refreshFacets();apply()};
q.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{search();refreshFacets();apply('replace')},240)};
restore();
if(location.hash==='#find')q.focus();

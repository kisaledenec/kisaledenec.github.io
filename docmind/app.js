const $=s=>document.getElementById(s),paths={
sun:'M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
moon:'M20 16A9 9 0 0 1 9 3A9.1 9.1 0 1 0 20 16Z',arrow:'M12 20V4M5 11L12 4 19 11',
home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
docs:'M5 2h10l4 4v16H5z M14 2v5h5 M9 12h6 M9 16h6',
copy:'M9 8h12v13H9z M5 16H3V3h12v2',
compare:'M3 8h17l-4-4 M21 16H4l4 4',
ai:'M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3Z M19 2v6 M16 5h6',
up:'M12 16V3m-5 5 5-5 5 5 M4 15v6h16v-6',
export:'M12 3v13m-5-5 5 5 5-5 M4 16v5h16v-5',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
filter:'M3 7h3m4 0h11 M3 17h11m4 0h3 M10 7a2 2 0 1 0-4 0 2 2 0 1 0 4 0 M18 17a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
plus:'M5 12h14M12 5v14',swap:'M8 9l4-4 4 4M8 15l4 4 4-4',
ok:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M8 12l3 3 5-6',
time:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M12 6v6l4 2',
right:'M9 6l6 6-6 6',close:'M6 6l12 12M6 18L18 6'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('em[data-icon]').forEach(x=>x.innerHTML=icon(x.dataset.icon))
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),money=n=>n==null?'Нет суммы':n.toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽'
let groups=[],rows=[],page=0,filter=0,demo=true,auth=false,busy=false,toastTimer
const pages=['Обзор','Все счета','Дубликаты','Сравнение цен','Ассистент'],icons=['home','docs','copy','compare','ai'],dlg=$('dialog')
function toast(s){clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=s;toastTimer=setTimeout(()=>$('toast').hidden=true,5000)}
const exampleData={"rows":[{"file":"Счёт № 1248.pdf","supplier":"Север Строй","date":"23.12.2026","number":"1248","total":58800,"items":[{"name":"Цемент М500, 50 кг","qty":120,"price":420},{"name":"Песок, 25 кг","qty":40,"price":210}],"text":"Счёт № 1248 от 23.12.2026\nПоставщик: Север Строй\nЦемент М500, 50 кг  120 × 420 ₽\nПесок, 25 кг  40 × 210 ₽\nИтого: 58800 ₽","checked":true,"id":7,"duplicate":true},{"file":"Счёт № 0835.xlsx","supplier":"Альфа Снаб","date":"22.12.2026","number":"0835","total":57320,"items":[{"name":"Цемент М500, 50 кг","qty":120,"price":396},{"name":"Песок, 25 кг","qty":40,"price":245}],"text":"Счёт № 0835 от 22.12.2026\nПоставщик: Альфа Снаб\nЦемент М500, 50 кг  120 × 396 ₽\nПесок, 25 кг  40 × 245 ₽\nИтого: 57320 ₽","checked":false,"id":6,"duplicate":false},{"file":"Счёт № 472.pdf","supplier":"Маяк","date":"21.12.2026","number":"472","total":63400,"items":[{"name":"Цемент М500, 50 кг","qty":120,"price":455},{"name":"Песок, 25 кг","qty":40,"price":220}],"text":"Счёт № 472 от 21.12.2026\nПоставщик: Маяк\nЦемент М500, 50 кг  120 × 455 ₽\nПесок, 25 кг  40 × 220 ₽\nИтого: 63400 ₽","checked":true,"id":5,"duplicate":false},{"file":"Счёт № 1248 (копия).pdf","supplier":"Север Строй","date":"23.12.2026","number":"1248","total":58800,"items":[{"name":"Цемент М500, 50 кг","qty":120,"price":420},{"name":"Песок, 25 кг","qty":40,"price":210}],"text":"Счёт № 1248 от 23.12.2026\nПоставщик: Север Строй\nЦемент М500, 50 кг  120 × 420 ₽\nПесок, 25 кг  40 × 210 ₽\nИтого: 58800 ₽","checked":false,"id":4,"duplicate":false},{"file":"Счёт № 256.docx","supplier":"Гранит","date":"19.12.2026","number":"256","total":59600,"items":[{"name":"Цемент М500, 50 кг","qty":120,"price":410},{"name":"Песок, 25 кг","qty":40,"price":260}],"text":"Счёт № 256 от 19.12.2026\nПоставщик: Гранит\nЦемент М500, 50 кг  120 × 410 ₽\nПесок, 25 кг  40 × 260 ₽\nИтого: 59600 ₽","checked":true,"id":3,"duplicate":false},{"file":"Счёт № 586.xlsx","supplier":"СтройМаркет","date":"18.12.2026","number":"586","total":60600,"items":[{"name":"Цемент М500, 50 кг","qty":120,"price":430},{"name":"Песок, 25 кг","qty":40,"price":225}],"text":"Счёт № 586 от 18.12.2026\nПоставщик: СтройМаркет\nЦемент М500, 50 кг  120 × 430 ₽\nПесок, 25 кг  40 × 225 ₽\nИтого: 60600 ₽","checked":false,"id":2,"duplicate":false},{"file":"Счёт № 324.pdf","supplier":"Форма","date":"17.12.2026","number":"324","total":66400,"items":[{"name":"Цемент М500, 50 кг","qty":120,"price":470},{"name":"Песок, 25 кг","qty":40,"price":250}],"text":"Счёт № 324 от 17.12.2026\nПоставщик: Форма\nЦемент М500, 50 кг  120 × 470 ₽\nПесок, 25 кг  40 × 250 ₽\nИтого: 66400 ₽","checked":true,"id":1,"duplicate":false}],"groups":[{"name":"Цемент М500, 50 кг","offers":[{"name":"Цемент М500, 50 кг","price":410,"id":3,"supplier":"Гранит","number":"256","date":"19.12.2026","diff":0},{"name":"Цемент М500, 50 кг","price":455,"id":5,"supplier":"Маяк","number":"472","date":"21.12.2026","diff":45},{"name":"Цемент М500, 50 кг","price":470,"id":1,"supplier":"Форма","number":"324","date":"17.12.2026","diff":60}],"suppliers":3,"spread":60},{"name":"Песок, 25 кг","offers":[{"name":"Песок, 25 кг","price":220,"id":5,"supplier":"Маяк","number":"472","date":"21.12.2026","diff":0},{"name":"Песок, 25 кг","price":250,"id":1,"supplier":"Форма","number":"324","date":"17.12.2026","diff":30},{"name":"Песок, 25 кг","price":260,"id":3,"supplier":"Гранит","number":"256","date":"19.12.2026","diff":40}],"suppliers":3,"spread":40}],"auth":false}
async function api(path,method,body){
 if(path==='list')return exampleData
 if(path==='ask'){await new Promise(r=>setTimeout(r,390));return sampleReply(body)}
 throw Error('Эта функция доступна на локальном сервере')
}
function modal(title,body){dlg.classList.remove('thinking');dlg.scrollTop=0;dlg.innerHTML='<div class="line"><h3 id="modalName">'+esc(title)+'</h3><button aria-label="Закрыть" id="close">'+icon('close')+'</button></div>'+body+'<div class="err" id="error" role="alert"></div>';$('close').onclick=()=>dlg.close();if(!dlg.open)dlg.showModal()}
function fail(e){if(dlg.open)$('error').textContent=e.message;else toast(e.message)}

async function load(){try{const d=await api('list');rows=d.rows;groups=d.groups||[];auth=d.auth;$('who').textContent=demo?'Демоверсия':auth?d.user:'Мои документы';$('avatar').textContent=$('who').textContent[0].toUpperCase();render()}catch(e){fail(e)}}
function go(n){if(n===4)return ask();page=n;window.scrollTo(0,0);filter=0;$('filters').hidden=true;$('search').value='';render()}
const state=d=>d.duplicate?3:d.checked?1:2
function render(){
 let counts=[rows.length,...[1,2,3].map(n=>rows.filter(d=>state(d)===n).length)]
 document.title='DocMind · '+pages[page];document.body.dataset.view=page;$('title').textContent=pages[page];$('space').textContent=demo?'Демоданные':'Рабочая база'
 $('menu').innerHTML=pages.map((p,i)=>'<button data-page="'+i+'" class="'+(page===i?'on':'')+'"'+(i===page?' aria-current="page"':'')+'>'+icon(icons[i])+'<span>'+p+'</span><span class="short">'+['Обзор','Счета','Дубли','Цены','Спросить'][i]+'</span>'+(i===2&&counts[3]?'<b>'+counts[3]+'</b>':'')+'</button>').join('')
 $('hero').hidden=$('stats').hidden=page!==0
 $('stats').innerHTML=['Всего счетов','Проверено','На проверке','Дубликаты'].map((s,i)=>'<button data-state="'+i+'" style="--delay:'+i*50+'ms"><em>'+icon(['docs','ok','time','copy'][i])+'</em><div><span>'+s+'</span><b>'+counts[i]+'</b></div>'+icon('right')+'</button>').join('')
 $('label').textContent=['Последние счета','Реестр счетов','Возможные дубли','Цены поставщиков'][page]
 $('filter').hidden=page>1;$('plus').hidden=!page
 $('footer').textContent=(demo?'Демо · Данные вымышлены. Поиск работает без подключения к модели.':'Рабочая база · Проверяйте извлечённые данные по оригиналу.')+(page===3?' Только проверенные счета без дублей. Перед заказом сверьте марки, единицы и условия поставки.':'')
 grid()
}
function grid(){
 $('filter').setAttribute('aria-expanded',!$('filters').hidden);$('filter').classList.toggle('on',filter!==0||!$('filters').hidden)
 let q=$('search').value.toLowerCase().trim()
 $('filters').innerHTML=['Все','Проверено','На проверке','Дубликаты'].map((x,i)=>'<button data-filter="'+i+'" class="'+(filter===i?'on':'')+'">'+x+'</button>').join('')
 let ds=rows.filter(d=>(page!==2||d.duplicate)&&(!filter||state(d)===filter)&&[d.file,d.supplier,d.number,d.date].join(' ').toLowerCase().includes(q))
 let heads=['Документ','Поставщик','Дата счёта','Сумма','Статус','']
 let html=ds.map(d=>{let ext=d.file.split('.').pop().toLowerCase(),s=state(d)
 return '<tr tabindex="0" data-id="'+d.id+'"><td><span class="file '+esc(ext)+'">'+esc(ext==='jpeg'?'JPG':ext.toUpperCase())+'</span>'+esc(d.number?'Счёт № '+d.number:d.file)+'</td><td>'+esc(d.supplier||'Не указан')+'</td><td>'+esc(d.date)+'</td><td class="money">'+money(d.total)+'</td><td><span class="tag '+['','','wait','dup'][s]+'">'+['','Проверен','На проверке','Дубликат'][s]+'</span></td><td>'+icon('right')+'</td></tr>'}).join('')
 if(page===3){showGroups(q);return}
 $('grid').innerHTML=html?'<table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+html+'</tbody></table>':'<div class="empty">'+(q||filter?'Ничего не найдено':page===2?'Возможных дублей нет':page===3?'Проверьте позиции в счетах, чтобы сравнить цены.':'Загрузите первый счёт для разбора')+'</div>'
}
$('menu').onclick=e=>{let b=e.target.closest('button');if(b){let idx=+b.dataset.page;go(idx);if(idx!==4)$('menu').querySelector('[data-page="'+idx+'"]').focus({preventScroll:true})}}
$('filter').onclick=()=>{$('filters').hidden=!$('filters').hidden;grid()}
$('filters').onclick=e=>{if(e.target.dataset.filter){filter=+e.target.dataset.filter;grid()}}
$('search').oninput=grid
$('grid').onclick=e=>{let tr=e.target.closest('[data-id]');if(tr)detail(+tr.dataset.id)}
$('grid').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('tr[data-id]')){e.preventDefault();e.target.click()}}
function sampleReply({q,id}){
 const norm=s=>s.toLowerCase().replace(/ё/g,"е").replace(/[^а-яa-z0-9]/g,'')
 const phrase=norm(q)
 const matched=rows.filter(d=>phrase.includes(norm(d.supplier).slice(0,4))||phrase.includes(d.number))
 const pool=id?rows.filter(d=>d.id===id):matched.length?matched:rows
 const response=(str,docs=[])=>({reply:str,ids:docs.map(d=>d.id)})
 const dup=pool.filter(x=>x.duplicate)
 if(/дубл|копи|повтор/.test(phrase)){
  if(!dup.length)return response('Среди этих счетов возможных дублей нет.',pool)
  let d=dup[0]
  return response(`Дважды встречается счёт № ${d.number} от «${d.supplier}» на ${money(d.total)}. Проверьте копию перед оплатой.`,pool.filter(r=>r.number===d.number))
 }
 let index=/цемент|м500|m500/.test(phrase)?0:/пес(ок|к)|песч/.test(phrase)?1:-1
 const list=pool.filter(d=>id||(!d.duplicate&&(d.checked||matched.length)))
 if(index>=0&&list.length){
   const sorted=list.slice().sort((a,b)=>a.items[index].price-b.items[index].price)
   const d=/дорог|выше|максим/.test(phrase)?sorted.at(-1):sorted[0],x=d.items[index]
   const unit=index?'песка (25 кг)':'цемента М500 (50 кг)'
   if(/количеств|сколько(меш|штук)|сколько.*закуп/.test(phrase)){
     return response(`В счёте № ${d.number} от «${d.supplier}» указано ${x.qty} мешков по ${money(x.price)}. Всего ${money(x.qty*x.price)}.`,[d])
   }
   if(sorted.length===1)return response(`У поставщика «${d.supplier}» мешок ${unit} стоит ${money(x.price)}.`+(!d.checked?' Счёт ещё не проверен.':''),[d])
   return response(`Мешок ${unit}. Цены за штуку по проверенным счетам от меньшей к большей.\n${sorted.map(a=>`«${a.supplier}» · ${money(a.items[index].price)}`).join('\n')}`,sorted)
 }
 if((matched.length||id)&&list.length){
  const d=list[0]
  return response(`Счёт № ${d.number} от «${d.supplier}» на ${money(d.total)}. В нём ${d.items[0].qty} мешков цемента М500 и ${d.items[1].qty} мешков песка.`,[d])
 }
 if(/сумм|скольковсего|итог|общая|сколькосчет/.test(phrase))return response(`Проверено ${list.length} из ${rows.length} счетов. Сумма проверенных без дублей составляет ${money(list.reduce((s,d)=>s+d.total,0))}.`,list)
 return response('В демо можно найти цену цемента или песка, проверить общую сумму и дубли. Попробуйте один из примеров под вопросом.')
}
function detail(id){
 let d=rows.find(x=>x.id===id);if(!d)return
 modal(d.file,`<p class="hint">${d.duplicate?'Возможный дубль. Проверьте номер и поставщика.':d.checked?'Проверенный счёт':'Счёт ещё не проверен'}</p><div class="sheet"><p>${esc(d.supplier)}</p><small>Счёт № ${esc(d.number)} от ${esc(d.date)}</small>${d.items.map(it=>`<div><span>${esc(it.name)}<small>${it.qty} × ${money(it.price)}</small></span><b>${money(it.qty*it.price)}</b></div>`).join('')}<div><span>Итого</span><strong>${money(d.total)}</strong></div></div><details><summary>Исходный текст</summary><pre>${esc(d.text)}</pre></details><div class="actions"><button id="question" class="primary">${icon('ai')}Спросить по счёту</button><button id="rates">Сравнить цены</button></div>`)
 $('question').onclick=()=>ask(id)
 $('rates').onclick=()=>{dlg.close();go(3)}
}
function examples(d){
 const queries=d?['Сколько стоит цемент?','Сколько мешков песка?','Какая сумма?']:['Сколько стоит цемент у Маяка?','У кого дешевле песок?','Какие счета повторяются?','Общая сумма']
 return '<div class="suggestions">'+queries.map(x=>'<button type="button">'+x+'</button>').join('')+'</div>'
}
$('profile').onclick=$('space').onclick=()=>{
 modal('О демоверсии','<p class="hint">Семь вымышленных счетов. Можно сравнивать цены, проверять совпадения и скачивать таблицу. Поиск по примерам работает прямо в браузере.</p><p class="hint">В полной версии сервер распознаёт сканы и фото. Локальная модель отвечает на вопросы по загруженным файлам.</p><div class="actions"><button id="goBack">К портфолио</button><button id="tryNow" class="primary">Посмотреть ответ</button></div>')
 $('goBack').onclick=()=>location.href='../index.html#docmind'
 $('tryNow').onclick=()=>ask(null,'Сколько стоит цемент у Маяка?')
}
$('download').onclick=()=>{const a=document.createElement('a');a.href='DocMind.xlsx';a.download='DocMind.xlsx';a.click()}
$('upload').onclick=()=>ask(null,'Сколько стоит цемент у Маяка?')
$('plus').onclick=()=>ask()

const phone=matchMedia('(max-width:760px)')
const fullHint=$('query').placeholder
function hint(){ $('query').placeholder=phone.matches?'Спросить о счетах':fullHint }
phone.addEventListener('change',hint);hint()
const orb=document.querySelector('[data-crystal]')
function pulse(){document.dispatchEvent(new Event('crystalPulse'))}
function animate() {orb.dataset.active=String(busy||Boolean($('send')?.disabled));pulse()}
const themeTip=()=>$('theme').title=document.documentElement.dataset.theme==='light'?'Включить тёмную тему':'Включить светлую тему'
themeTip()
$('theme').onclick=()=>{
 const next=document.documentElement.dataset.theme==='light'?'dark':'light'
 document.documentElement.dataset.theme=next
 try{localStorage.vvTheme=next}catch{}
 themeTip();pulse()
}
$('quick').onsubmit=e=>{e.preventDefault();ask(null,$('query').value.trim())}
$('query').oninput=pulse
$('brand').onclick=()=>go(0)
$('compare').onclick=()=>go(3)
$('stats').onclick=e=>{
 const b=e.target.closest('button[data-state]');if(!b)return
 let state=+b.dataset.state
 go(state===3?2:1)
 if(state===1||state===2){filter=state;$('filters').hidden=false;grid()}
}
dlg.addEventListener('close',()=>{animate()})
dlg.addEventListener('click',e=>{
 if(e.target!==dlg||busy)return
 const b=dlg.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()
})
function reveal(node,str){
 node.textContent=str
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!node.animate)return
 const words=str.match(/\S+\s*|\s+/g)||[]
 if(words.length>250){node.animate([{opacity:0},{opacity:1}],{duration:280});return}
 node.textContent=''
 const group=document.createDocumentFragment()
 words.forEach((s,i)=>{
  let w=document.createElement('span');w.textContent=s;group.append(w)
  w.animate([{opacity:0},{opacity:1}],{fill:'backwards',duration:165,delay:i*Math.min(32,880/words.length)})
 });node.append(group)
}
function ask(id,initial=''){
 if(busy)return toast('Дождитесь окончания обработки')
 const d=id?rows.find(row=>row.id===id):null
 modal('Ассистент','<div class="ask-title"><img src="../glass/orb.webp" width="72" height="72" alt=""><p>'+(d?'По счёту '+esc(d.file):'Поиск по семи примерам. В демо модель отключена.')+'<small>Проверьте ответ по ссылкам на счета.</small></p></div><form id="chat"><textarea required maxlength="450" rows="2" placeholder="Например, сколько стоит мешок цемента у Маяка?" id="q" aria-label="Вопрос по счетам"></textarea><div class="ask-bottom"><small>Enter отправит вопрос</small><button class="primary" id="send">'+icon('ai')+'Спросить</button></div></form>'+examples(d)+'<div id="result" aria-live="polite"></div>')
 const result=$('result'),btn=$('send'),q=$('q'),form=$('chat')
 dlg.querySelector('.suggestions').onclick=e=>{if(e.target.tagName!=='BUTTON'||btn.disabled)return;q.value=e.target.textContent;q.setCustomValidity('');form.requestSubmit()}
 q.value=initial;if(!initial)q.focus()
 q.oninput=()=>{pulse();q.setCustomValidity('')}
 q.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!btn.disabled)form.requestSubmit()}}
 form.onsubmit=async e=>{
  e.preventDefault();if(btn.disabled)return
  let value=q.value.trim()
  if(!value){q.setCustomValidity('Введите вопрос');q.reportValidity();return}
  if(!rows.length){result.textContent='Данные не загрузились. Обновите страницу.';return}
  btn.disabled=true;q.readOnly=true;dlg.classList.add('thinking');animate()
  result.innerHTML='<p class="answer searching">Ищу в документах<span></span><span></span><span></span></p>'
  try{
   let a=await api('ask','POST',{id,q:value})
   if(!dlg.open||$('result')!==result)return
   result.innerHTML='<div class="answer"></div>'+(a.ids.length?'<p class="hint">Источники</p>':'')+'<div class="sources">'+a.ids.map((i,j)=>{
    const row=rows.find(x=>x.id===i)
    return '<button data-doc="'+Number(i)+'"><i>'+(j+1)+'</i><span>'+esc(row?.file||'Счёт')+'<small>'+esc(row?.supplier)+'</small></span>'+icon('right')+'</button>'
   }).join('')+'</div>'
   reveal(result.querySelector('.answer'),a.reply)
   result.onclick=e=>{const b=e.target.closest('button[data-doc]');if(b)detail(+b.dataset.doc)}
   if(initial&&$('query').value.trim()===initial)$('query').value=''
  }catch(e){result.textContent=e.message}
  finally{btn.disabled=false;q.readOnly=false;if($('result')===result)dlg.classList.remove('thinking');animate()}
 }
 if(initial)form.requestSubmit()
}

load().then(()=>{if(location.hash==="#prices")go(3)})

function showGroups(q){
 const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/m/g,'м').replace(/[\s,.-]/g,'')
 let result=groups.filter(g=>g.offers.some(o=>norm([o.name,o.supplier,o.number].join(' ')).includes(norm(q))))
 $('grid').innerHTML=result.map(g=>{
   let multi=g.suppliers>1, max=g.offers.at(-1).price||1
   let entries=g.offers.map(o=>'<tr tabindex="0" data-id="'+o.id+'"><td>'+esc(o.supplier)+'<small>№ '+esc(o.number)+' · '+esc(o.date)+'</small></td><td>'+esc(o.name)+'</td><td><div class="pricebar"><span style="width:'+Math.min(100,100*o.price/max)+'%"></span></div></td><td class="money">'+money(o.price)+'</td><td>'+(multi?(o.diff?'+'+money(o.diff):'<span class="tag">Минимум</span>'):'Одна цена')+'</td></tr>').join('')
   return '<section class="group"><div class="grouphead"><strong>'+esc(g.name)+'</strong><span>Поставщиков: '+g.suppliers+'</span></div><table><thead><tr><th>Поставщик</th><th>Название в счёте</th><th></th><th>За единицу</th><th>К минимуму</th></tr></thead><tbody>'+entries+'</tbody></table>'+(multi?'<div class="savings"><label>Количество <input aria-label="Количество для сравнения" type="number" value="1" min="0" step="any" data-gap="'+g.spread+'"></label><span>Разница между самой высокой и низкой ценой</span><strong>'+money(g.spread)+'</strong></div>':'<div class="single">Нет других поставщиков для сравнения</div>')+'</section>'
 }).join('')||'<div class="empty">'+(q?'Ничего не найдено':'Сначала проверьте позиции в счетах')+'</div>'
}
$('grid').addEventListener('input',e=>{
 let x=e.target
 if(x.dataset.gap!==undefined)x.closest('.savings').querySelector('strong').textContent=x.value&&x.validity.valid&&Number.isFinite(+x.value*x.dataset.gap)?money(+x.value*x.dataset.gap):'Уточните количество'
})

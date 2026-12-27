(()=>{
'use strict'
const {$,all,i,esc,show,save,zip}=kit
const modal=$('#modal'),msg=$('#messages'),input=$('#reply'),entry=$('#entry'),choices=$('#choices'),auto=$('#auto')
const fmt=v=>v.toLocaleString('ru-RU',{maximumFractionDigits:1})
const initial=()=>[
 {site:'Дом на Каме',team:'Электрика',n:2,h:7.5,work:'Установили 18 розеток',issue:''},
 {site:'Парк Сосны',team:'Отделка',n:3,h:8,work:'Покрасили стены в холле',issue:''}
]
let rows=initial(),mode=0,view=0,focus=null,step=0,draft={},timer=0
const sites=['Дом на Каме','Парк Сосны','БЦ Маяк']
const teams=['Монтаж','Отделка','Электрика']
const shade=['--violet','--mint','--blue'],paint=['#a692f8','#3bd0b5','#609dff']
const colour=team=>{let k=teams.indexOf(team);return `--t:${paint[k]};--tt:var(${shade[k]});--bg-t:var(${['--tint','--aqua','--sky'][k]})`}
const value=r=>mode?r.n:r.n*r.h
const total=(list,fn)=>list.reduce((s,r)=>s+fn(r),0)
const sections=['#progress','#recent','#log','#details']
const mobile=matchMedia('(max-width:1000px)')
function display(idx,jump=true){
 view=idx
 all('nav button').forEach(b=>{if(+b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})
 sections.forEach((s,j)=>$(s).hidden= ![[0,2],[0],[1],[2]][j].includes(view))
 if(jump&&mobile.matches)$('main').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
}
all('[data-view]').forEach(b=>b.onclick=()=>display(+b.dataset.view))
$('#history').onclick=()=>display(1)
all('[data-home]').forEach(b=>b.onclick=()=>display(0))
all('[data-mode]').forEach(b=>b.onclick=()=>{mode=+b.dataset.mode;focus=null;draw()})
function draw(){
 const units=mode?'чел.':'чел.-ч'
 const combined=total(rows,value)
 const list=teams.map((team,index)=>({team,index,n:total(rows.filter(r=>r.team===team),value)})).filter(x=>x.n)
 let offset=0
 if(focus!=null&&!list.some(t=>t.index===focus))focus=null
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',mode===+b.dataset.mode))
 const selected=list.find(g=>g.index===focus)
 $('#total').textContent=fmt(selected?.n??combined)
 $('#unit').textContent=selected?selected.team:units
 $('#wheel').setAttribute('aria-label',`Всего ${fmt(combined)} ${units}`)
 $('#wheel').innerHTML=list.map(g=>{
   const range=g.n/combined*100,pad=Math.min(range*.1,1.95)
   const circle=`<circle cx="85" cy="85" r="73" pathLength="100" fill="none" stroke="${paint[g.index]}" stroke-width="15" stroke-dasharray="${range-pad} ${100-range+pad}" stroke-dashoffset="${-offset-pad/2}" opacity="${focus==null||focus===g.index?1:.24}" data-team="${g.index}"><title>${g.team} · ${fmt(g.n)} ${units}</title></circle>`
   offset+=range;return circle
 }).join('')
 $('.legend').innerHTML=list.map(g=>`<button data-team="${g.index}" aria-pressed="${focus===g.index}" style="${colour(g.team)}"><i></i>${g.team}<span>${fmt(g.n)} ${units}</span><b>${Math.round(g.n/combined*100)}%</b></button>`).join('')
}
$('.chart').onclick=e=>{
 const b=e.target.closest('[data-team]');if(!b)return
 focus=focus===+b.dataset.team?null:+b.dataset.team
 draw()
 if(e.detail===0)$(`.legend [data-team="${b.dataset.team}"]`)?.focus()
}
function lines(list){
 return list.map(r=>`<button class="item" data-row="${rows.indexOf(r)}" style="${colour(r.team)}"><i>${r.team[0]}</i><span>${esc(r.site)} · ${r.team}<small>${esc(r.work)}</small></span><b>${fmt(r.n*r.h)} чел.-ч</b></button>`).join('')||'<p class="small">Ничего не найдено</p>'
}
function log(){
 let s=$('#search').value.toLowerCase().trim()
 $('#all').innerHTML=lines(rows.filter(r=>[r.team,r.site,r.work,r.issue].join(' ').toLowerCase().includes(s)))
}
$('#search').oninput=log
function update(){
 const sum=total(rows,r=>r.n*r.h),flags=rows.filter(r=>r.issue)
 for(const [key,n] of [['#sum',sum],['#n',rows.length],['#issues',flags.length]]){
  const node=$(key),prev=+node.textContent.replace(/\s/g,'').replace(',','.')
  const start=performance.now()
  cancelAnimationFrame(node._raf)
  function tick(t){
   const ratio=Math.max(0,Math.min(1,(t-start)/420))
   node.textContent=fmt(ratio===1?n:Math.round(prev+(n-prev)*(1-(1-ratio)**3)))
   if(ratio<1)node._raf=requestAnimationFrame(tick)
  }
  if(n!==prev&&!matchMedia('(prefers-reduced-motion:reduce)').matches)node._raf=requestAnimationFrame(tick)
  else node.textContent=fmt(n)
 }
 draw()
 $('#items').innerHTML=lines(rows.slice(0,3))
 $('#flags').hidden=!flags.length
 $('#flags').innerHTML=flags.map(r=>`<div><b>Важно · ${esc(r.site)}</b> ${esc(r.issue)}</div>`).join('')
 const distribution=sites.map(site=>[site,total(rows.filter(r=>r.site===site),r=>r.n*r.h)])
 $('#sites').innerHTML=distribution.map(([name,n])=>`<div class="site-row"><div>${esc(name)}<strong>${fmt(n)} чел.-ч</strong></div><i><span style="width:${n*100/sum}%"></span></i></div>`).join('')
 log()
}
function dialog(title,body){$('#modalName').textContent=title;$('#content').innerHTML=body;modal.showModal()}
$('#close').onclick=()=>modal.close()
$('main').onclick=e=>{
 const b=e.target.closest('[data-row]');if(!b)return
 const r=rows[+b.dataset.row]
 dialog(r.site,`<p>${r.team} · 27 декабря 2026</p><p><strong>${r.n} чел. × ${fmt(r.h)} ч = ${fmt(r.n*r.h)} чел.-ч</strong></p><p>${esc(r.work)}</p>${r.issue?`<p class="remark">${esc(r.issue)}</p>`:'<small>Без замечаний</small>'}`)
}
function say(text,cls=''){
 const p=document.createElement('p');p.className=cls;p.textContent=text;msg.append(p)
 while(msg.childElementCount>55)msg.firstChild.remove()
 msg.scrollTop=msg.scrollHeight
}
function existing(){return rows.find(r=>r.team==='Монтаж'&&r.site===draft.site)}
function choiceText(){
 return [sites,['2','3','4','5','6'],['6','7,5','8','10','12'],['Собрали 42 м² перегородок'],['Без замечаний','Нужно 6 листов ГКЛ'],[existing()?'Заменить отчёт':'Подтвердить'],['Сдать отчёт']][step]
}
function buttons(){
 const labels=choiceText().slice()
 if(step>0&&step<6)labels.push('Назад')
 if(step<6)labels.push('Отменить')
 choices.innerHTML=labels.map((s,k)=>`<button class="${k===0||k<labels.length-2?'pick':''}">${esc(s)}</button>`).join('')
 input.inputMode=step===1?'numeric':step===2?'decimal':'text'
 input.placeholder=['Название объекта','От 1 до 250 человек','Часов на человека','Что сделали за день?','Что нужно учесть?','Подтвердите отчёт','Написать сообщение'][step]
 input.maxLength=step===4?200:320
 $('#steps>div').innerHTML=Array.from({length:6},(_,k)=>`<i class="${k<=step?'on':''}"></i>`).join('')
 $('#steps small').textContent=step===6?'Диалог завершён':`Шаг ${step+1} из 6`
 $('#steps').classList.toggle('done',step===6)
 requestAnimationFrame(()=>msg.scrollTop=msg.scrollHeight)
}
function ask(){
 const prompts=['На каком объекте работали сегодня?','Сколько человек вышло в смену?','Сколько часов отработал каждый?','Что сделали за смену? Укажите объём работ.','Что нужно учесть на завтра? Можно сообщить о нехватке материалов.']
 if(step<5)say(prompts[step])
 if(step===5)say((existing()?'Такой отчёт уже есть. Заменить его?':'Проверьте отчёт за 27 декабря.')+`\n\n${draft.site} · Монтаж\n${draft.n} чел. × ${fmt(draft.h)} ч = ${fmt(draft.h*draft.n)} чел.-ч\n${draft.work}\n${draft.issue?'Важно. '+draft.issue:'Без замечаний'}`)
 buttons()
}
function resetDialog(){
 step=0;draft={team:'Монтаж',issue:''};input.value='';msg.replaceChildren()
 say('Сдать отчёт','mine');say('Бригада «Монтаж». 27 декабря.\nНа каком объекте работали сегодня?');buttons()
}
function respond(text){
 text=text.trim()
 if(!text)return
 input.value='';say(text,'mine')
 if(text==='Сдать отчёт'){resetDialog();return}
 if(step===6)return say('Чтобы заполнить отчёт, нажмите «Сдать отчёт».')
 if(text==='Отменить'){draft={};step=6;say('Черновик удалён. Сохранённые отчёты остались.');return buttons()}
 if(text==='Назад'&&step>0){step--;return ask()}
 if(step===0){if(!sites.includes(text))return say('Выберите объект из списка.','warn');draft.site=text}
 if(step===1){if(!/^\d{1,3}$/.test(text)||Number(text)<1||Number(text)>250)return say('Введите целое число от 1 до 250.','warn');draft.n=Number(text)}
 if(step===2){const n=Number(text.replace(',','.'));if(!/^\d{1,2}([,.]\d+)?$/.test(text)||n<=0||n>24||!Number.isInteger(2*n))return say('Введите от 0,5 до 24 с шагом в полчаса.','warn');draft.h=n}
 if(step===3){if(text.length>320||text==='Без замечаний')return say('Коротко напишите, что сделали.','warn');draft.work=text}
 if(step===4){if(text.length>200)return say('Введите до 200 символов.','warn');draft.issue=text==='Без замечаний'?'':text}
 if(step===5){
  const old=existing()
  if(text!==(old?'Заменить отчёт':'Подтвердить'))return say('Выберите кнопку подтверждения или «Назад».','warn')
  if(old)rows.splice(rows.indexOf(old),1)
  rows.unshift({...draft});step=6
  say(`Отчёт ${old?'обновлён':'принят'}. ${fmt(draft.n*draft.h)} чел.-ч в сводке за 27 декабря.`)
  $('#status').textContent='Сводка обновлена';focus=null
  display(0,false);update();buttons()
  if(mobile.matches){
   const jump=document.createElement('button');jump.className='primary';jump.id='jump';jump.textContent='К сводке ↓';choices.prepend(jump)
  }
  return
 }
 step++;ask()
}
function stop(){clearTimeout(timer);timer=0;auto.textContent='Пройти пример'}
entry.onsubmit=e=>{e.preventDefault();stop();respond(input.value)}
choices.onclick=e=>{const b=e.target.closest('button');if(!b)return;stop();if(b.id==='jump')return display(0);respond(b.textContent)}
input.oninput=stop
auto.onclick=()=>{
 if(timer){stop();return}
 resetDialog();auto.textContent='Остановить'
 const steps=['Дом на Каме','4','8','Собрали 42 м² перегородок','На завтра нужно 6 листов ГКЛ']
 function next(){
  const n=step
  respond(steps[n]??choiceText()[0])
  if(step===6||step===n)stop()
  else timer=setTimeout(next,step===5?1420:960)
 }
 timer=setTimeout(next,690)
}
$('#restart').onclick=()=>{
 stop()
 dialog('Начать заново?',`<p>Вернутся два исходных отчёта. Изменения в этой демонстрации будут удалены.</p><div class="actions"><button id="leave">Отмена</button><button class="primary" id="startOver">Сбросить демо</button></div>`)
 $('#leave').onclick=()=>modal.close()
 $('#startOver').onclick=()=>{
  rows=initial();mode=0;focus=null;$('#search').value='';$('#status').textContent='Данные для примера'
  modal.close();resetDialog();update();display(0,false)
 }
}
$('#download').onclick=()=>{
 try{
  const sheet='xl/worksheets/sheet1.xml'
  const xml=new DOMParser().parseFromString(reportTemplate[sheet],'application/xml')
  const ns=xml.documentElement.namespaceURI,newTag=name=>xml.createElementNS(ns,'x:'+name)
  const rowsEl=[...xml.getElementsByTagNameNS(ns,'row')]
  const row=idx=>rowsEl.find(e=>e.getAttribute('r')===String(idx))
  const line=row(9),area=line.parentNode
  const assign=(el,col,data,formula)=>{
   const cell=[...el.children].find(c=>c.getAttribute('r')===col+el.getAttribute('r'))
   cell.replaceChildren();cell.removeAttribute('t')
   if(data==null||data==='')return
   if(typeof data==='number'){
    cell.setAttribute('t','n')
    if(formula){const f=newTag('f');f.textContent=formula;cell.append(f)}
    const val=newTag('v');val.textContent=String(data);cell.append(val)
   }else{
    cell.setAttribute('t','inlineStr')
    const is=newTag('is'),t=newTag('t')
    t.textContent=String(data).replace(/[\u0000-\u0008\u000b-\u001f\ufffe\uffff]/g,'').replace(/_(?=x[0-9A-Fa-f]{4}_)/g,'_x005F_')
    is.append(t);cell.append(is)
   }
  }
  const last=rows.length+8
  assign(row(3),'D','27 декабря 2026 · Демо')
  assign(row(6),'B',rows.length,`COUNT(B9:B${last})`)
  assign(row(6),'C',total(rows,r=>r.h*r.n),`SUM(G9:G${last})`)
  assign(row(6),'D',rows.filter(r=>r.issue).length,`COUNTA(I9:I${last})`)
  rowsEl.filter(el=>+el.getAttribute('r')>=9).forEach(el=>el.remove())
  rows.slice().reverse().forEach((r,j)=>{
    const l=line.cloneNode(true),idx=j+9
    l.setAttribute('r',idx)
    l.setAttribute('ht',String(17*Math.max(1,Math.ceil(r.work.length/26),Math.ceil(r.issue.length/24))))
    for(const c of l.children)c.setAttribute('r',c.getAttribute('r')[0]+idx)
    const data=[Date.UTC(2026,11,27)/86400000+25569,r.site,r.team,r.n,r.h,r.n*r.h,r.work,r.issue]
    data.forEach((v,k)=>assign(l,'BCDEFGHI'[k],v,k===5?`E${idx}*F${idx}`:null))
    area.append(l)
  })
  xml.getElementsByTagNameNS(ns,'dimension')[0]?.setAttribute('ref','A1:I'+last)
  const blob=zip({...reportTemplate,[sheet]:new XMLSerializer().serializeToString(xml)},'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  save(blob,'Смена-27-12-2026.xlsx')
  show(`В таблице ${rows.length} ${rows.length<5?'отчёта':'отчётов'}`)
 }catch(e){console.error(e);show('Не получилось сохранить файл. Попробуйте ещё раз.')}
}
update();display(0,false);resetDialog()
})()

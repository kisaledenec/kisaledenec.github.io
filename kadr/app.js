(()=>{
 'use strict'
 const {$,all,i,esc,show,save,zip}=kit
 const MB=1024**2
 const before=$('#before'),after=$('#after'),split=$('#split'),screen=$('.screen'),dl=$('#download'),items=$('#items')
 const opts={mode:'1',ratio:'square',fit:'crop',format:'jpeg'}
 let photos=[],selected=0,isSample=true,version=0,renderTimer=0,previewUrl='',locked=false,latest=null
 const bytes=n=>n<1024?n+' Б':n<MB?Math.round(n/1024).toLocaleString('ru-RU')+' КБ':(n/MB).toLocaleString('ru-RU',{maximumFractionDigits:2})+' МБ'
 const fileType=()=>opts.format==='jpeg'?'jpg':'png'
 const current=()=>photos[selected]
 const settings=()=>({...opts,quality:+$('#quality').value/100,mark:$('#mark').value.trim(),series:safe($('#series').value)})
 function safe(name){
  let base=name.trim().replace(/[\\/:*?"<>|\u0000-\u001F]/g,'-').replace(/^\.+|[\s.]+$/g,'').slice(0,50)
  if(/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(base))base='photo-'+base
  return base||'catalog'
 }
 function setURL(file){
  return {file,name:file.name,size:file.size,url:URL.createObjectURL(file)}
 }
 function revoke(items){for(const x of items)URL.revokeObjectURL(x.url)}
 function samples(){
  if(locked)return
  const files=samplePhotos.map(([name,data])=>{
   const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
   return setURL(new File([bytes],name,{type:'image/webp'}))
  })
  revoke(photos);photos=files;selected=0;isSample=true
  $('#toast').hidden=true;$('#series').value='aster';$('#mark').value='';$('#quality').value='86'
  Object.assign(opts,{mode:'1',ratio:'square',fit:'crop',format:'jpeg'})
  split.value='44';boundary();refresh();render()
 }
 function dim(row,ratio){
  if(ratio==='portrait')return [1200,1500]
  if(ratio==='square')return [1200,1200]
  const scale=Math.min(1,1600/Math.max(row.w,row.h))
  return [Math.max(1,Math.round(row.w*scale)),Math.max(1,Math.round(row.h*scale))]
 }
 async function decode(row){
  const pic=new Image()
  pic.decoding='async';pic.src=row.url
  await pic.decode()
  if(!pic.naturalWidth||!pic.naturalHeight||pic.naturalWidth*pic.naturalHeight>32000000)throw Error('Размер изображения больше 32 мегапикселей')
  row.w=pic.naturalWidth;row.h=pic.naturalHeight
  return pic
 }
 async function output(row,p){
  const pic=await decode(row),[w,h]=dim(row,p.ratio)
  const cv=document.createElement('canvas');cv.width=w;cv.height=h
  const ctx=cv.getContext('2d',{alpha:p.format==='png'})
  if(p.format==='jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)}
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
  const f=p.fit==='pad'?Math.min(w/row.w,h/row.h):Math.max(w/row.w,h/row.h)
  const cw=p.ratio==='original'?w:Math.round(row.w*f),ch=p.ratio==='original'?h:Math.round(row.h*f)
  ctx.drawImage(pic,Math.round((w-cw)/2),Math.round((h-ch)/2),cw,ch)
  if(p.mark){
    await document.fonts.ready
    ctx.save()
    const base=Math.min(w,h)
    const margin=Math.max(2,Math.round(base*.043))
    let point=Math.max(7,Math.round(base*.028))
    const label=p.mark.toUpperCase()
    ctx.font=`600 ${point}px Onest, sans-serif`
    const maxW=Math.max(1,w-2*margin)
    if(ctx.measureText(label).width>maxW){point=Math.max(5,Math.round(point*maxW/ctx.measureText(label).width));ctx.font=`600 ${point}px Onest, sans-serif`}
    if('letterSpacing' in ctx)ctx.letterSpacing=point*.16+'px'
    ctx.textBaseline='bottom';ctx.shadowColor='#080812e0';ctx.shadowBlur=point*.3;ctx.shadowOffsetY=point*.045
    ctx.fillStyle='#fff';ctx.fillText(label,margin,h-margin,maxW)
    ctx.restore()
  }
  const blob=await new Promise((ok,fail)=>cv.toBlob(b=>b?ok(b):fail(new Error('Ошибка сохранения')),'image/'+p.format,p.quality))
  cv.width=cv.height=1
  return {w,h,blob}
 }
 function choose(index){
  if(index<0||index>=photos.length||locked)return
  selected=index
  all('[data-pick]').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===selected)))
  render()
 }
 function drop(index){
  if(locked||!photos[index])return
  const prev=current()
  revoke(photos.splice(index,1))
  selected=photos.includes(prev)?photos.indexOf(prev):Math.max(0,Math.min(index,photos.length-1))
  refresh();render()
 }
 function refresh(){
  $('#count').textContent=photos.length
  $('#clear').disabled=!photos.length||locked
  items.innerHTML=photos.map((pic,k)=>`<div class="file"><button title="${esc(pic.name)}" aria-pressed="${selected===k}" data-pick="${k}"><img width="54" height="54" src="${pic.url}" alt=""><span>${esc(pic.name)}<small>${bytes(pic.size)}</small></span></button><button class="remove" aria-label="Убрать ${esc(pic.name)}" data-remove="${k}">${i('cross')}</button></div>`).join('')
  batch()
 }
 function batch(){
  const size=photos.reduce((sum,p)=>sum+p.size,0)
  $('#batch').textContent=photos.length?`Серия ${safe($('#series').value).toUpperCase()} · ${bytes(size)}`:'Нет фотографий'
  if(!locked)dl.querySelector('span').textContent=photos.length>1?`Скачать ZIP · ${photos.length}`:'Скачать копию'
 }
 function visual(){
  for(const key in opts)all(`#${key} button`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===opts[key]))
  $('#compression').hidden=opts.format==='png';$('#pnghint').hidden=opts.format!=='png'
  $('#fit').hidden=opts.ratio==='original'
  $('#percent').textContent=$('#quality').value+'%'
  $('#quality').style.setProperty('--pct',(+$('#quality').value-30)/70*100+'%')
  screen.dataset.compare=photos.length?opts.mode:'empty'
  $('#empty').hidden=!!photos.length
  for(const b of all('#mode button'))b.disabled=!photos.length
 }
 function boundary(){
  screen.style.setProperty('--split',split.value+'%')
  split.setAttribute('aria-valuetext',`Оригинал ${split.value}%, результат ${100-Number(split.value)}%`)
 }
 function release(){
  if(previewUrl)URL.revokeObjectURL(previewUrl)
  previewUrl='';after.removeAttribute('src');latest=null
 }
 function render(delay=0){
  const id=++version,row=current(),p=settings()
  clearTimeout(renderTimer)
  visual();dl.disabled=true
  $('#name').textContent=row?.name||'Фотографии'
  if(!row){
   release();before.removeAttribute('src');$('#size').textContent='';$('#out').textContent='Добавьте фото или откройте пример';$('#dimensions').textContent='';return
  }
  if(before.src!==row.url){release();before.src=row.url}
  $('#size').textContent='Готовлю предпросмотр…';$('#out').textContent=fileType().toUpperCase()
  renderTimer=setTimeout(async()=>{
   try{
    const result=await output(row,p)
    if(version!==id)return
    const u=URL.createObjectURL(result.blob)
    const test=new Image();test.src=u
    try{await test.decode()}catch(e){URL.revokeObjectURL(u);throw e}
    if(version!==id){URL.revokeObjectURL(u);return}
    const old=previewUrl;previewUrl=u;after.src=previewUrl;latest=result
    if(old)URL.revokeObjectURL(old)
    const d=result.w+' × '+result.h
    $('#dimensions').textContent=d+' px';$('#out').textContent=fileType().toUpperCase()+' · '+d+' px'
    const change=Math.round((result.blob.size-row.size)/row.size*100)
    $('#size').innerHTML=bytes(row.size)+' → '+bytes(result.blob.size)+` <strong class="${change<0?'good':''}">${change>0?'+':''}${change}%</strong>`
    dl.disabled=locked
   }catch(e){if(version===id){release();$('#size').textContent='Не удалось открыть фото';show(e.message)}}
  },delay)
 }
 items.onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.hasAttribute('data-pick'))choose(+b.dataset.pick)
  if(b.hasAttribute('data-remove'))drop(+b.dataset.remove)
 }
 $('#clear').onclick=()=>{if(!locked){revoke(photos);photos=[];selected=0;refresh();render()}}
 $('#sample').onclick=samples
 split.oninput=boundary
 split.ondblclick=()=>{split.value='50';boundary()}
 for(const key of Object.keys(opts)){
  $('#'+key).onclick=e=>{
   const b=e.target.closest('button')
   if(!b||locked||opts[key]===b.dataset.key)return
   opts[key]=b.dataset.key
   if(key==='mode')visual();else render()
  }
 }
 $('#mark').oninput=$('#quality').oninput=()=>render(145)
 $('#series').oninput=batch
 function block(b){
  locked=b
  for(const el of all('#add, #folder, #sample, #drop, #clear, #download, #quality, #mark, #series, #items button, .config button'))el.disabled=b
  if(!b){dl.disabled=!latest;$('#clear').disabled=!photos.length;batch()}
 }
 async function importFiles(inputFiles){
  if(locked)return
  const files=Array.from(inputFiles)
  if(!files.length)return
  block(true)
  let valid=[],errors=[],kept=isSample?[]:photos.slice(),size=kept.reduce((s,p)=>s+p.size,0)
  try{
   for(const f of files){
    if(kept.length+valid.length>=20){errors.push('до 20 файлов одновременно');break}
    if(!/\.(png|jpe?g)$/i.test(f.name)){errors.push('нужен JPG или PNG');continue}
    if(f.size>20*MB||size+f.size>100*MB){errors.push('слишком большой файл');continue}
    const head=new Uint8Array(await f.slice(0,8).arrayBuffer())
    if(!(head[0]===255&&head[1]===216&&head[2]===255)&&!(head[0]===137&&head[1]===80&&head[2]===78&&head[3]===71)){errors.push('не удалось прочитать изображение');continue}
    const item=setURL(f)
    try{
     await decode(item);valid.push(item);size+=f.size
    }catch{revoke([item]);errors.push('нужен исправный файл до 32 Мп')}
   }
   if(valid.length){
    if(isSample){revoke(photos);$('#series').value='catalog';isSample=false}
    selected=kept.length;photos=kept.concat(valid)
   }
  }finally{block(false)}
  if(valid.length){refresh();render();if(kept.length)items.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})}
  if(errors.length)show(`Добавлено ${valid.length} из ${files.length}. Для остальных ${errors[0]}.`)
 }
 for(const ref of ['#files','#dirs']){
  const input=$(ref)
  input.onchange=()=>{const files=Array.from(input.files);input.value='';importFiles(files).catch(()=>show('Не получилось прочитать файлы.'))}
 }
 $('#folder').hidden=!('webkitdirectory' in $('#dirs'))
 $('#folder').onclick=()=>$('#dirs').click()
 $('#add').onclick=$('#empty').onclick=$('#drop').onclick=()=>$('#files').click()
 let dragDepth=0
 window.addEventListener('dragover',e=>e.preventDefault())
 window.addEventListener('dragenter',e=>{e.preventDefault();if(++dragDepth===1)document.body.classList.add('drag')})
 window.addEventListener('dragleave',()=>{dragDepth=Math.max(0,dragDepth-1);if(!dragDepth)document.body.classList.remove('drag')})
 window.addEventListener('drop',e=>{e.preventDefault();document.body.classList.remove('drag');dragDepth=0;importFiles(e.dataTransfer.files).catch(()=>show('Не удалось прочитать файлы.'))})
 dl.onclick=async()=>{
  if(locked||!latest||!photos.length)return
  const p=settings(),ext=fileType()
  const file=k=>p.series+'-'+String(k+1).padStart(3,'0')+'.'+ext
  if(photos.length===1){save(latest.blob,file(0));return}
  block(true)
  try{
   const archive={}
   for(let j=0;j<photos.length;j++){
    dl.querySelector('span').textContent=`Подготовка ${j+1} из ${photos.length}`
    const result=j===selected?latest:await output(photos[j],p)
    archive[file(j)]=new Uint8Array(await result.blob.arrayBuffer())
   }
   save(zip(archive),p.series+'.zip')
   show('Готово. В архиве '+photos.length+' фото.')
  }catch{show('Не получилось собрать архив. Попробуйте уменьшить серию.')}
  finally{block(false)}
 }
 samples()
})()

/* Shared UI primitives and local ZIP writer. Files never leave the browser. */
const kit=(()=>{
 const icons={
  moon:'M21 13A9.1 9.1 0 0 1 11 3a9.1 9.1 0 1 0 10 10Z',
  sun:'M7.5 12a4.5 4.5 0 1 1 9 0 4.5 4.5 0 1 1-9 0M12 1.8v2.1M12 20v2.2M2 12h2 M20 12h2M4.6 4.6l1.5 1.5m11.8 11.8 1.5 1.5M4.6 19.4l1.5-1.5M18 6l1.5-1.5',
  down:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  home:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  history:'M4 5v5h5M4 10a8.6 8.6 0 1 1 1 6M12 7v5l3 2',
  chart:'M5 19v-7m7 7V5m7 14V9', reset:'M4 4v6h6M4 10a8.4 8.4 0 1 1 1 7',
  calendar:'M6 4h12q3 0 3 3v11q0 3-3 3H6q-3 0-3-3V7q0-3 3-3 M3 10h18M8 2v5m8-5v5',
  file:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h4',
  clock:'M12 3a9 9 0 1 0 .1 0M12 7v5l3 2',
  bell:'M12 3c-6 0-6 6-6 8l-2 5v1h16v-1l-2-5c0-2 0-8-6-8M10 20c1 1 3 1 4 0',
  cross:'M6 6l12 12M6 18 18 6',chat:'M4 18V5q0-2 2-2h12q2 0 2 2v11q0 2-2 2H9l-5 3z M8 8h8m-8 5h5',
  up:'M12 16V3m-5 5 5-5 5 5 M4 15v6h16v-6', arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',
  plus:'M5 12h14M12 5v14', ok:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
  send:'M3 11 21 3l-7 18-3-8-8-2z M11 13l10-10',
  folder:'M3 9V6q0-2 2-2h4l3 3h6q2 0 2 2v1M3 10h19l-3 10H3z',
  pic:'M4 4h16v16H4zM4 16l5-5 4 4 2-2 5 5M16 8.5a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  options:'M3 7h3m4 0h11 M3 17h11m4 0h3 M10 7a2 2 0 1 0-4 0 2 2 0 1 0 4 0 M18 17a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
  expand:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',shield:'M12 2 4 5v5q0 7 8 12 8-5 8-12V5z M8 11l3 3 5-5',
  square:'M4 4h16v16H4z',portrait:'M5 3h14v18H5z',compare:'M9 4H4v16h5 M15 4h5v16h-5 M12 2v20',
  info:'M12 3a9 9 0 1 0 .1 0M12 11v5m0-9v.4'
 }
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],i=key=>`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`
 const esc=s=>String(s??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';')
 all('[data-i]').forEach(x=>x.innerHTML=i(x.dataset.i))
 const theme=$('#theme'),html=document.documentElement
 function setTheme(t){
   html.dataset.theme=t
   theme.innerHTML=i(t==='light'?'moon':'sun')
   theme.title=t==='light'?'Включить тёмную тему':'Включить светлую тему'
   theme.setAttribute('aria-label',theme.title)
 }
 setTheme(html.dataset.theme||'dark')
 theme.onclick=()=>{setTheme(html.dataset.theme==='light'?'dark':'light');try{localStorage.vvTheme=html.dataset.theme}catch{}}
 const toast=$('#toast')
 let timer
 function show(msg){clearTimeout(timer);toast.textContent=msg;toast.hidden=false;timer=setTimeout(()=>toast.hidden=true,3200)}
 function save(blob,name){
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click()
   setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},30000)
 }
 const lookup=Array.from({length:256},(_,c)=>{
  for(let i=0;i<8;i++)c=c&1?0xedb88320^(c>>>1):c>>>1
  return c>>>0
 })
 function crc(data){
  let c=0xffffffff
  for(let j=0;j<data.length;j++)c=lookup[(c^data[j])&255]^(c>>>8)
  return (c^0xffffffff)>>>0
 }
 const encoder=new TextEncoder()
 function zip(files,type='application/zip'){
  const parts=[],central=[],write=(v,off,n,short=false)=>short?v.setUint16(off,n,true):v.setUint32(off,n,true)
  let offset=0,len=0
  for(const [name,data] of Object.entries(files)){
   const fn=encoder.encode(name),src=typeof data==='string'?encoder.encode(data):data,size=src.byteLength,hash=crc(src)
   const head=new DataView(new ArrayBuffer(30+fn.length)),entry=new DataView(new ArrayBuffer(46+fn.length))
   write(head,0,0x04034b50);write(entry,0,0x02014b50);write(entry,4,20,true)
   for(const [v,k] of [[head,0],[entry,2]]){
    write(v,k+4,20,true);write(v,k+6,0x800,true);write(v,k+12,0x5c21,true)
    write(v,k+14,hash);write(v,k+18,size);write(v,k+22,size);write(v,k+26,fn.length,true)
    new Uint8Array(v.buffer).set(fn,v.byteLength-fn.length)
   }
   write(entry,42,offset);parts.push(head,src);central.push(entry)
   offset+=head.byteLength+size;len+=entry.byteLength
  }
  const end=new DataView(new ArrayBuffer(22))
  write(end,0,0x06054b50);write(end,8,central.length,true);write(end,10,central.length,true)
  write(end,12,len);write(end,16,offset)
  return new Blob([...parts,...central,end],{type})
 }
 return {$,all,i,esc,show,save,zip}
})()

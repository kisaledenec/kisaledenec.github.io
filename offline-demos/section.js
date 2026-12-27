const players=Array.from(document.querySelectorAll('#automation .clip-player'));
;(()=>{
 const get=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const theme=get('#theme'),root=document.documentElement
 function update(){
  const light=root.dataset.theme==='light'
  theme.title=light?'Включить тёмную тему':'Включить светлую тему'
  theme.setAttribute('aria-label',theme.title)
  get('meta[name=theme-color]').content=light?'#f4f4fc':'#090a13'
 }
 update()
 theme.onclick=()=>{
  root.dataset.theme=root.dataset.theme==='light'?'dark':'light'
  try{localStorage.vvTheme=root.dataset.theme}catch{}
  update()
 }
 const pop=get('#popover'),toggle=get('#menuToggle'),head=get('#head')
 function close(focus=false){
  pop.hidden=true;toggle.setAttribute('aria-expanded','false')
  toggle.setAttribute('aria-label','Открыть меню')
  if(focus)toggle.focus()
 }
 toggle.onclick=()=>{
  if(pop.hidden){pop.hidden=false;toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Закрыть меню')}
  else close()
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pop.hidden)close(true)})
 document.addEventListener('click',e=>{if(!pop.hidden&&!toggle.contains(e.target))close()})
 head.addEventListener('focusout',e=>{if(e.relatedTarget&&!head.contains(e.relatedTarget))close()})
 matchMedia('(min-width:821px)').addEventListener?.('change',()=>close())
 const nav=all('.pillnav a'),sections=nav.map(x=>get(x.hash))
 let queued=false
 function frame(){
  queued=false;const y=window.scrollY
  head.classList.toggle('scrolled',y>45)
  const idx=window.innerHeight+y>=document.body.scrollHeight-4?nav.length-1:sections.reduce((k,s,i)=>s.getBoundingClientRect().top<=Math.min(245,window.innerHeight*.29)?i:k,-1)
  nav.forEach((s,i)=>{if(idx===i)s.setAttribute('aria-current','location');else s.removeAttribute('aria-current')})
 }
 function check(){if(!queued){queued=true;requestAnimationFrame(frame)}}
 frame();window.addEventListener('scroll',check,{passive:true});window.addEventListener('resize',check,{passive:true})
 const calm=matchMedia('(prefers-reduced-motion:reduce)')
 const canHover=matchMedia('(hover:hover) and (pointer:fine)')
 for(const panel of all('.appcard')){
   const plane=panel.querySelector('[data-lift]')
   panel.addEventListener('pointermove',ev=>{
    if(calm.matches||!canHover.matches)return
    const r=panel.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width,y=(ev.clientY-r.top)/r.height
    plane.style.setProperty('--tilt-x',((.5-y)*10).toFixed(2)+'deg')
    plane.style.setProperty('--tilt-y',((x-.5)*16).toFixed(2)+'deg')
    panel.style.setProperty('--pos',`${x*100}% ${y*100}%`)
   })
   panel.addEventListener('pointerleave',()=>{plane.removeAttribute('style');panel.removeAttribute('style')})
 }
 if(window.IntersectionObserver&&!calm.matches){
  const show=new IntersectionObserver(entries=>{
   for(const {isIntersecting,target} of entries)if(isIntersecting){
    show.unobserve(target)
    target.animate([{opacity:.2,transform:'translateY(25px)'},{opacity:1,transform:'none'}],{duration:570,easing:'cubic-bezier(.15,.64,.19,1)'})
   }
  },{rootMargin:'60px'})
  for(const s of all('.appcard, .services .duo a, #contact, #about'))if(s.getBoundingClientRect().top>window.innerHeight)show.observe(s)
 }
 const figure=get('.figure'),canvas=figure.querySelector('canvas')
 if('MutationObserver' in window){
  const mark=()=>figure.classList.toggle('interactive',canvas.dataset.ready==='true')
  new MutationObserver(mark).observe(canvas,{attributes:true,attributeFilter:['data-ready']})
  mark()
 }
 const film=get('#cinema')
 function stop(){
  players.forEach(p=>{const v=p.querySelector('video');v.pause();v.currentTime=0;p.hidden=true})
 }
 film.querySelector('button').onclick=()=>film.close()
 film.addEventListener('close',stop)
 film.addEventListener('click',e=>{if(e.target===film)film.close()})
 all('[data-video]').forEach(button=>button.onclick=()=>{
  stop()
  const key=button.dataset.video,v=get(`#cinema [data-name="${key}"]`)
  const tall=innerWidth<=740&&innerHeight>innerWidth
  const base=`offline-demos/${key}-${tall?'tall':'wide'}`
  v.controls=true;v.poster=base+'.webp';v.src=base+'.mp4'
  v.closest('.clip-player').hidden=false
  film.classList.toggle('tall',tall)
  film.querySelector('b').textContent={bot:'Смена · Отчёт бригады',photo:'Кадр · Подготовка фото',doc:'DocMind · Сравнение цен'}[key]
  film.showModal()
  v.play().catch(()=>{if(film.open)v.focus()})
 })
 ;['#booking','#asterGallery'].forEach(sel=>{
  const d=get(sel)
  if(d)d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})
 })
})()

;(()=>{
  const gallery=document.querySelector('#asterGallery');
  const img=gallery.querySelector('img');
  const headings=['Кольцо с зелёным камнем вполоборота','Кольцо в профиль','Огранка камня крупным планом'];
  let i=0,x=0;
  function show(n){
    i=(n+3)%3;
    img.src='offline-demos/aster-00'+(i+1)+'.jpg';img.alt=headings[i];
    gallery.querySelector('a').href=img.src;
    gallery.querySelector('[aria-live]').textContent=(i+1)+' из 3 · 1200 × 1500';
  }
  document.querySelector('#seeAster').addEventListener('click',()=>{
    players.forEach(p=>p.querySelector('video').pause());show(0);gallery.showModal();
  });
  gallery.querySelector('[data-prev]').onclick=()=>show(i-1);
  gallery.querySelector('[data-next]').onclick=()=>show(i+1);
  gallery.querySelector('[data-done]').onclick=()=>gallery.close();
  gallery.addEventListener('click',e=>{if(e.target===gallery)gallery.close()});
  gallery.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1)});
  img.addEventListener('touchstart',e=>{x=e.changedTouches[0].clientX},{passive:true});
  img.addEventListener('touchend',e=>{const delta=x-e.changedTouches[0].clientX;if(Math.abs(delta)>48)show(i+Math.sign(delta))},{passive:true});
})();

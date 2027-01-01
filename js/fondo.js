(()=>{
 const list=[
  ['Pillow Down','pillow-down'],['Heartz','heartz'],['Vi-Lofi','vi-lofi'],
  ['Tiempos no modernos V2','tiempos-no-modernos-v2'],['Arco Medieval','arco-medieval'],
  ['Tiempos no modernos','tiempos-no-modernos']
 ]
 const audio=$('fondo'), toggle=$('toggleMusic'), title=$('trackName'), tracks=$('tracks')
 let waiting=true
 const pref=(k,v)=>{try{if(v===undefined)return localStorage.getItem('fondo-'+k);localStorage.setItem('fondo-'+k,v)}catch{}}
 list.forEach(([name],i)=>tracks.add(new Option(name,i)))
 $('volume').value=pref('volume')??30
 audio.volume=$('volume').value/100
 $('volume').oninput=e=>{
  audio.volume=e.target.value/100
  pref('volume',e.target.value)
 }
 function state(){
  toggle.innerHTML=icon(audio.paused?'play':'pause')
  toggle.ariaLabel=(audio.paused?'Reproducir':'Pausar')+' música de fondo'
  title.textContent='♫ '+list[tracks.selectedIndex][0]
  $('radio').classList.toggle('on',!audio.paused)
 }
 function choose(i){
  tracks.selectedIndex=i
  audio.src='assets/musica/'+list[i][1]+'.mp3'
  pref('track',i)
  state()
 }
 async function play(){
  $('audioStatus').textContent=''
  try{await audio.play();waiting=false}
  catch(e){
   if(e.name==='NotAllowedError')waiting=true
   else if(e.name!=='AbortError')$('audioStatus').textContent='No se pudo reproducir esta canción.'
  }
  state()
 }
 choose(Math.max(0,Math.min(list.length-1,Number(pref('track'))||0)))
 audio.onplaying=audio.onpause=state
 toggle.onclick=()=>{
  waiting=false
  if(audio.paused){pref('paused','no');play()}
  else{pref('paused','si');audio.pause()}
 }
 audio.onended=$('nextTrack').onclick=()=>{
  choose((tracks.selectedIndex+1)%list.length)
  pref('paused','no');play()
 }
 tracks.onchange=()=>{choose(tracks.selectedIndex);pref('paused','no');play()}
 function panel(open){
  $('playlist').hidden=!open
  title.setAttribute('aria-expanded',open)
 }
 title.onclick=()=>panel($('playlist').hidden)
 document.addEventListener('keydown',e=>{if(e.key==='Escape')panel(false)})
 document.addEventListener('click',e=>{
  if(e.target.closest('#radio'))return
  panel(false)
  if(waiting&&audio.paused&&pref('paused')!=='si')play()
 },true)
 if(pref('paused')!=='si')play()
})()
// Un toque reproduce la muestra completa. Al sostener, se repite hasta soltar.
;(()=>{
 const button=$('sans'),sample=$('sansAudio')
 let pointer=null,holdTimer
 function sound(loop){
  sample.loop=loop
  sample.currentTime=0
  sample.play().catch(()=>button.classList.remove('sounding'))
 }
 sample.onplaying=()=>button.classList.add('sounding')
 sample.onended=sample.onpause=()=>button.classList.remove('sounding')
 function release(cancel=false){
  if(pointer===null)return
  pointer=null
  clearTimeout(holdTimer)
  if(cancel||sample.loop)sample.pause()
  sample.loop=false
  button.classList.remove('sounding')
 }
 button.onpointerdown=e=>{
  if(e.button!==0||pointer!==null)return
  button.setPointerCapture(e.pointerId)
  pointer=e.pointerId
  sound(false)
  holdTimer=setTimeout(()=>sound(true),190)
 }
 button.onpointerup=e=>{if(e.pointerId===pointer)release()}
 button.onlostpointercapture=e=>{if(e.pointerId===pointer)release(true)}
 button.oncontextmenu=e=>e.preventDefault()
 button.onclick=e=>{if(e.detail===0)sound(false)}
 window.addEventListener('blur',()=>release(true))
})()

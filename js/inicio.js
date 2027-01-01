// Agrega aquí la ruta o el enlace de cada instalador.
const versions=[
 {number:'0.2.9',date:'Última versión',url:'https://www.mediafire.com/file/877lvnampnk0by8/Marianita-Setup-v0.2.9.exe/file'},
 {number:'0.1.9',date:'4 ago 2025',url:'https://www.mediafire.com/file/5rn6hjrkdbvlrhh/Para_mi_preciosa_%25F0%259F%2592%2596_%25282.0%2529.exe/file'},
 {number:'0.0.0',date:'20 jul 2025',url:'https://www.mediafire.com/file/3gvjdqffnan2jfi/Para_mi_preciosa_%25F0%259F%2592%2596.exe/file'}
]
const $=id=>document.getElementById(id)
const icons={
 book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 music:'M9 17V5L21 2V15M9 9L21 6M9 17a3.5 3 0 1 1-7 0a3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0a3.5 3 0 1 1 7 0',
 heart:'M12 21L3 12C-3 4 7 0 12 6C17 0 27 4 21 12Z',
 headphones:'M3 15V12a9 9 0 0 1 18 0V15M3 15q0-3 5-2v8q-5 1-5-3ZM21 15q0-3-5-2v8q5 1 5-3Z',
 down:'M12 3V21M5 14L12 21L19 14',pause:'M8 5V19M16 5V19',play:'M6 4L20 12L6 20Z'
}
function icon(key){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[key]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i))
$('menu').onclick=()=> $('menu').setAttribute('aria-expanded',$('links').classList.toggle('open'))
document.addEventListener('click',e=>{
 if(!e.target.closest('#menu')){$('links').classList.remove('open');$('menu').setAttribute('aria-expanded',false)}
})
versions.forEach(({number,date,url},i)=>{
 let item=document.createElement('div')
 item.className=number==='0.0.0'?'release original':'release'
 item.innerHTML='<b>v'+number+'</b><span>'+date+'</span>'
 let action=document.createElement(url?'a':'span')
 if(url){action.href=url;action.target='_blank';action.rel='noopener noreferrer';action.textContent='Descargar'}
 else action.textContent='Descarga pendiente'
 item.append(action)
 $('versions').append(item)
 if(!i)$('latest').append(item.cloneNode(true))
})
document.querySelectorAll('.row').forEach((row,n)=>{
 const group=document.createElement('div')
 const pics=n?[11,7,8,9,10,1]:[0,2,3,4,5,6]
 for(let i=0;i<12;i++){
  let card=document.createElement('figure')
  card.style.setProperty('--tilt',[-4,3,-2,4,-3,2][(i+n)%6]+'deg')
  card.innerHTML='<img src="assets/fotos/'+pics[i%6]+'.jpg" alt="Recuerdo '+(pics[i%6]+1)+'">'
  if(pics[i%6]===9)card.firstChild.style.objectPosition='50% 66%'
  group.append(card)
 }
 const copy=group.cloneNode(true)
 copy.setAttribute('aria-hidden','true')
 group.querySelectorAll('figure:nth-child(n+7)').forEach(el=>el.setAttribute('aria-hidden','true'))
 row.append(group,copy)
})
function pause(stop){
 document.querySelector('.album').classList.toggle('stopped',stop)
 $('pause').innerHTML=icon(stop?'play':'pause')
 $('pause').ariaLabel=stop?'Mover fotos':'Pausar fotos'
}
pause(matchMedia('(prefers-reduced-motion: reduce)').matches)
$('pause').onclick=()=>pause(!document.querySelector('.stopped'))
function pop(dialog,source){
 const r=source.getBoundingClientRect()
 const paper=source.matches('.note,#stack')
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
 dialog.classList.toggle('unfold',paper&&motion)
 dialog.showModal()
 dialog.scrollTop=0
 let peel,spread
 if(motion){
  const x=r.left+r.width/2-innerWidth/2,y=r.top+r.height/2-innerHeight/2
  const sx=r.width/dialog.offsetWidth,sy=r.height/dialog.offsetHeight
  if(paper){
   const sheet=source.querySelector('.pile span')||source
   sheet.classList.add('peeling')
   peel=sheet.animate([
    {transform:getComputedStyle(sheet).transform},
    {transform:'perspective(600px) rotateX(-27deg) rotateZ(5deg) translateY(-8px)',boxShadow:'0 26px 18px #50253455',offset:.55},
    {transform:'perspective(600px) rotateX(-12deg) rotateZ(-9deg) translateY(-36px) scale(1.06)',opacity:1,offset:.92},
    {opacity:0,transform:'translateY(-38px) rotate(-9deg) scale(1.06)'}
   ],{duration:390,fill:'forwards',easing:'ease-in-out'})
  }
  spread=dialog.animate([
   {transform:'translate('+x+'px,'+(y-36)+'px) rotate(-9deg) scale('+sx+','+sy+')',clipPath:'polygon(0 0,100% 0,100% 72%,75% 100%,0 100%)'},
   {transform:'translate('+x*.35+'px,'+y*.28+'px) rotate(4deg) scale(.82,.68)',clipPath:'polygon(0 0,100% 0,100% 92%,92% 100%,0 100%)',offset:.56},
   {transform:'rotate(-1deg) scale(1.02)',offset:.86},
   {transform:'none',clipPath:'polygon(0 0,100% 0,100% 100%,100% 100%,0 100%)'}
  ],{duration:paper?565:300,delay:paper?365:0,fill:'backwards',easing:'ease-in-out'})
  if(paper)dialog.animate([{opacity:0},{opacity:1}],{duration:85,delay:341,fill:'backwards'})
 }
 dialog.addEventListener('close',()=>{
  peel?.cancel();spread?.cancel()
  dialog.getAnimations().forEach(a=>a.cancel())
  ;(source.querySelector('.pile span')||source).classList.remove('peeling')
 },{once:true})
 if(source.matches('.note')){
  if(!motion)source.style.visibility='hidden'
  dialog.addEventListener('close',()=>{source.style.visibility=''
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)source.animate([
    {transform:'translateY(-34px) rotate(-12deg) scale(1.12)',opacity:0},
    {transform:'translateY(5px) rotate(2deg)',opacity:1},
    {transform:getComputedStyle(source).transform}
   ],{duration:380,easing:'ease-out'})
   source.focus({preventScroll:true})},{once:true})
 }
}
document.querySelectorAll('[data-note]').forEach(el=>el.onclick=()=>{
 const dialog=$('letter')
 dialog.className=el.classList[1]
 dialog.querySelector('article').replaceChildren($(el.dataset.note).content.cloneNode(true))
 pop(dialog,el)
})
document.querySelectorAll('dialog').forEach(d=>{
 d.onclick=e=>{
 const r=d.getBoundingClientRect()
 if(e.target.closest('.close,a')||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){
 if(e.target!==d&&!e.target.closest('.close,a'))return
 if(d.requestClose)d.requestClose()
 else if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close()
 }
 }
})
(()=>{
 // Opcional. Pega aquí la dirección HTTPS del servicio de notas, sin la contraseña.
 const api=''
 const colors=['rosa','crema','verde','lila','cielo','durazno','menta','malva']
 const board=$('board'),modal=$('memo'),words=$('words'),status=$('messageStatus')
 const key='notitas:'+location.pathname.replace(/index\.html$/,'')
 const local=()=>JSON.parse(localStorage.getItem(key)||'[]')
 let notes=[],token='',editing,original='',busy=false,pending=false,revision=0
 const valid=n=>n&&typeof n.text==='string'&&n.text.trim()&&n.text.length<=1400&&colors.includes(n.color)&&Number.isSafeInteger(n.date)&&n.date>0&&n.date<8640000000000000
 const makeId=()=>crypto.randomUUID()
 function display(list){
  if(!Array.isArray(list)||!list.every(valid))throw Error('No pude leer las notitas.')
  if(modal.open){pending=true;notes=list;return}
  notes=list
  board.querySelectorAll('.message').forEach(el=>el.remove())
  for(const n of notes){
   const b=document.createElement('button')
   b.className='note message '+n.color
   const preview=document.createElement('span'),date=document.createElement('time')
   preview.className='snippet'
   preview.textContent=n.text
   date.textContent=new Date(n.date).toLocaleDateString('es-MX',{day:'numeric',month:'short',year:'numeric'})
   b.append(preview,date)
   b.onclick=()=>openNote(n,b)
   board.append(b)
  }
 }
 function refreshLocal(){
  if(token)return
  try{display(local())}catch{$('sharing').textContent='No se pudo leer el almacenamiento de este navegador.'}
 }
 function count(){$('count').textContent=words.value.length+'/1400'}
 function openNote(n,source,received=false){
  editing=n
  modal.className=n.color
  words.value=original=n.text
  $('memoTitle').textContent=received?'Te dejaron una notita ♡':n.id?'Tu notita ♡':'Una notita para ti'
  $('removeMemo').hidden=!n.id
  $('pin').textContent=n.id?'Guardar cambios':received?'Guardar en mi tablón':'Colgar en el tablón'
  $('privacy').textContent=token?'Los dos podrán ver y editar esta nota con la clave. Si la compartes por enlace, cualquiera que lo reciba podrá leerla.':'Se guarda en este navegador. Usa Compartir para enviarla. Quien tenga el enlace podrá leerla.'
  $('messageLink').hidden=true
  status.textContent=''
  count()
  pop(modal,source)
 }
 $('stack').onclick=()=>{
  const palette=colors.filter(c=>c!==notes[0]?.color)
  openNote({color:palette[Math.floor(Math.random()*palette.length)],date:Date.now(),text:''},$('stack'))
 }
 words.oninput=()=>{count();status.textContent='';$('messageLink').hidden=true}
 modal.addEventListener('cancel',e=>{
  if(busy||(words.value!==original&&!confirm('¿Cerrar sin guardar los cambios de esta notita?')))e.preventDefault()
 })
 modal.addEventListener('close',()=>{
  if(pending){pending=false;display(notes)}
  editing=null
 })
 function noteText(){
  const text=words.value.trim()
  if(!text){status.textContent='Escribe algo para tu notita.';words.focus()}
  return text
 }
 async function save(remove){
  if(busy)return
  const text=remove?'':noteText()
  if(!remove&&!text)return
  if(remove&&!confirm('¿Quitar esta notita del tablón?'))return
  busy=true
  words.readOnly=true
  status.textContent='Guardando…'
  try{
   const n={...editing,id:editing.id||makeId(),text}
   let next
   if(token){
    next=await request(token,remove?'DELETE':'POST',n)
   }else{
    next=local()
    const found=next.find(x=>x.id===n.id)
    if(editing.id&&(!found||found.text!==editing.text))throw Error('La nota cambió en otra pestaña. Copia tu texto y vuelve a abrirla.')
    next=next.filter(x=>x.id!==n.id)
    if(!remove)next.unshift(n)
    localStorage.setItem(key,JSON.stringify(next))
   }
   revision++
   if(token)label.textContent='Tablón compartido ♡'
   display(next)
   modal.close()
   if(!remove)requestAnimationFrame(()=>{
    const top=board.querySelector('.message')
    top?.scrollIntoView({block:'nearest'})
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)top?.animate([{transform:'translateY(50px) rotate(10deg) scale(.8)',opacity:.3},{transform:getComputedStyle(top).transform,opacity:1}],{duration:480})
   })
  }catch(e){status.textContent=token?e.message:'No pude guardar. Revisa el espacio disponible o si la nota cambió en otra pestaña.'}
  finally{busy=false;words.readOnly=false}
 }
 $('pin').onclick=()=>save(false)
 $('removeMemo').onclick=()=>save(true)
 $('share').onclick=async()=>{
  const text=noteText()
  if(!text||busy)return
  if(location.protocol==='file:'){status.textContent='Abre la página publicada para compartir el enlace.';return}
  const url=new URL(location.href)
  const bytes=new TextEncoder().encode(JSON.stringify({color:editing.color,date:editing.date,text}))
  url.hash='nota='+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
  const link=url.href
  try{
   if(navigator.share){await navigator.share({title:'Una notita para ti ♡',url:link});return}
   await navigator.clipboard.writeText(link)
   status.textContent='Enlace copiado. Pégalo en tu chat para enviarlo.'
  }catch(e){
   if(e.name==='AbortError')return
   $('messageLink').value=link;$('messageLink').hidden=false;$('messageLink').select()
   status.textContent='Copia el enlace y envíalo por tu chat.'
  }
 }
 function receive(){
  if(!location.hash.startsWith('#nota=')||document.querySelector('dialog[open]'))return
  const encoded=location.hash.slice(6)
  history.replaceState(null,'','#novedades')
  try{
   if(encoded.length>8000)throw Error()
   const bytes=Uint8Array.from(atob(encoded.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0))
   const n=JSON.parse(new TextDecoder().decode(bytes))
   if(!valid(n))throw Error()
   $('stack').scrollIntoView({behavior:'instant',block:'center'})
   openNote({text:n.text,color:n.color,date:n.date},$('stack'),true)
  }catch{alert('El enlace de la notita está incompleto o no es válido.')}
 }
 refreshLocal()
 addEventListener('storage',e=>{if(e.key===key)refreshLocal()})
 addEventListener('hashchange',receive)
 receive()

 // El modo compartido se mantiene separado de las notas locales y del diario.
 async function request(pass,method='GET',body){
  const res=await fetch(api,{method,headers:{Authorization:'Bearer '+pass,'Content-Type':'application/json'},
   body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(15000)})
  if(res.status===401)throw Error('Clave incorrecta.')
  if(res.status===409)throw Error('La nota cambió. Copia tu texto, cierra y actualiza el tablón.')
  if(!res.ok)throw Error('No se pudo conectar al tablón.')
  return res.json()
 }
 if(!api)return
 $('sharing').innerHTML='<form id="connect"><input type="password" aria-label="Clave del tablón" placeholder="Clave del tablón" required><button class="primary">Ver tablón compartido</button></form><div id="connected" hidden><button id="sync">Actualizar</button><button id="disconnect">Volver al tablón local</button></div><span role="status" id="syncStatus"></span>'
 const label=$('syncStatus')
 async function sync(pass){
  if(!pass||busy||modal.open)return
  const id=++revision
  label.textContent='Actualizando…'
  try{
   const list=await request(pass)
   if(revision!==id||busy)return
   display(list);token=pass
   $('connect').hidden=true;$('connected').hidden=false
   label.textContent='Tablón compartido ♡'
  }catch(e){if(id===revision)label.textContent=e.message}
 }
 $('connect').onsubmit=e=>{
  e.preventDefault()
  const field=e.target.querySelector('input')
  sync(field.value);field.value=''
 }
 $('disconnect').onclick=()=>{
  revision++;token='';label.textContent=''
  $('connect').hidden=false;$('connected').hidden=true
  display([]);refreshLocal()
 }
 $('sync').onclick=()=>sync(token)
 setInterval(()=>{if(token&&!document.hidden)sync(token)},45000)
 addEventListener('focus',()=>sync(token))
})()
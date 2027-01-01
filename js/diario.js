(()=>{
 const storage='espacio-diario:'+location.pathname.replace(/index\.html$/,'')
 const encoder=new TextEncoder()
 const notice=msg=>$('status').textContent=msg
 const blog=$('blog'),canvas=$('art'),ctx=canvas.getContext('2d')
 let key,salt,data,original,importing,folder,current,lines,stroke,mode,dirty=false,busy=false
 function encode(bytes){
  let s=''
  for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(s)
 }
 const decode=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
 const random=n=>crypto.getRandomValues(new Uint8Array(n))
 async function derive(pass,salt){
  const material=await crypto.subtle.importKey('raw',encoder.encode(pass),'PBKDF2',false,['deriveKey'])
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 }
 async function persist(next){
  const iv=random(12)
  const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder.encode(JSON.stringify(next)))
  const record=JSON.stringify({v:1,salt:encode(salt),iv:encode(iv),text:encode(new Uint8Array(bytes))})
  if(localStorage.getItem(storage)!==original)throw Error('conflict')
  localStorage.setItem(storage,record)
  original=record
  data=next
 }
 function report(e){
  notice(e.message==='conflict'?'El diario cambió en otra pestaña. Vuelve a abrirlo antes de guardar.':'No se pudo guardar. Revisa el espacio disponible y los permisos del navegador.')
 }
 async function run(fn){
  if(busy)return
  busy=true
  $('desk').inert=$('gate').inert=true
  try{await fn()}catch(e){report(e)}
  finally{busy=false;$('desk').inert=$('gate').inert=false}
 }
 function gate(){
  key=data=importing=original=salt=current=stroke=null
  dirty=false
  lines=[]
  $('entries').replaceChildren()
  $('folders').replaceChildren()
  $('title').value=$('body').value=$('restore').value=''
  ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height)
  $('unlock').reset()
  $('desk').hidden=true
  $('gate').hidden=false
  notice('')
  try{
   if(!crypto.subtle)throw Error()
   original=localStorage.getItem(storage)
   $('again').hidden=!!original
   $('enter').textContent=original?'Abrir mi diario':'Crear mi diario'
   $('enter').disabled=false
  }catch{
   $('enter').disabled=true
   notice('Abre el sitio en HTTPS y permite el almacenamiento local.')
  }
 }
 document.querySelectorAll('[data-blog]').forEach(b=>b.onclick=()=>{
  gate();pop(blog,b)
 })
 window.addEventListener('pagehide',()=>{if(blog.open&&!busy){blog.close();gate()}})
 const discard=()=>!dirty||confirm('Hay cambios sin guardar. ¿Quieres descartarlos?')
 blog.addEventListener('cancel',e=>{if(busy||!discard())e.preventDefault()})
 blog.addEventListener('close',gate)
 $('lock').onclick=()=>{if(discard())gate()}
 window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=true}})
 $('restore').onchange=()=>run(async()=>{
  const file=$('restore').files[0]
  if(!file)return
  try{
   if(file.size>8000000)throw Error()
   const obj=JSON.parse(await file.text())
   if(obj.v!==1||decode(obj.salt).length!==16||decode(obj.iv).length!==12||!obj.text)throw Error()
   importing=obj
   $('again').hidden=true
   $('enter').textContent='Restaurar diario'
   $('unlock').reset()
   notice('Escribe la contraseña de la copia. Cierra esta ventana para cancelar.')
  }catch{gate();notice('La copia no es válida.')}
 })
 $('unlock').onsubmit=e=>{
  e.preventDefault()
  run(async()=>{
   const pass=$('pass').value
   if(!original&&!importing&&pass!==$('repeat').value)return notice('Las contraseñas no coinciden.')
   notice('Un momento…')
   const record=importing||JSON.parse(original)
   salt=record?decode(record.salt):random(16)
   key=await derive(pass,salt)
   if(record){
    try{
     const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(record.iv)},key,decode(record.text))
     const content=JSON.parse(new TextDecoder().decode(bytes))
     if(!Array.isArray(content)||!content.length||!content.every(f=>typeof f.name==='string'&&Array.isArray(f.pages)))throw Error()
     if(importing&&original&&!confirm('¿Reemplazar todo el diario de este navegador por la copia?'))return gate()
     if(importing)await persist(content)
     else data=content
    }catch(e){
     if(e.name==='QuotaExceededError'||e.message==='conflict')throw e
     return notice('Contraseña incorrecta o copia dañada.')
    }
   }else await persist([{name:'Mis días',pages:[]}])
   $('unlock').reset()
   $('gate').hidden=true;$('desk').hidden=false
   openFolder(0)
  })
 }
 function openFolder(index){
  folder=index
  $('folders').replaceChildren(...data.map((f,i)=>new Option(f.name,i)))
  $('folders').value=index
  load(data[index].pages.length?0:-1)
 }
 $('folders').onchange=()=>{if(discard())openFolder(+$('folders').value);else $('folders').value=folder}
 $('folder').onclick=()=>{
  if(!discard())return
  const name=prompt('Nombre de la carpeta')?.trim()
  if(!name)return
  if(data.some(f=>f.name===name))return notice('Esa carpeta ya existe.')
  run(async()=>{await persist([...data,{name,pages:[]}]);openFolder(data.length-1)})
 }
 function load(index){
  dirty=false;current=index;stroke=null;notice('')
  const pages=data[folder].pages
  $('entries').replaceChildren(...pages.map((p,i)=>{
   const b=document.createElement('button')
   b.textContent=p.title||p.date
   if(index===i)b.className='active'
   b.onclick=()=>{if(discard())load(i)}
   return b
  }))
  const entry=pages[index]
  $('remove').hidden=!entry
  $('title').value=entry?.title||''
  $('body').value=entry?.text||''
  document.querySelector('time').textContent=entry?.date||new Date().toLocaleDateString('es-MX',{dateStyle:'long'})
  lines=structuredClone(entry?.lines||[])
  tool('type');resize()
 }
 $('new').onclick=()=>{if(discard()){load(-1);$('title').focus()}}
 function change(){dirty=true;notice('Cambios sin guardar')}
 $('title').oninput=change
 $('body').oninput=()=>{change();resize()}
 $('save').onclick=()=>run(async()=>{
  const entry={title:$('title').value.trim(),text:$('body').value,date:document.querySelector('time').textContent,lines}
  const next=structuredClone(data),pages=next[folder].pages
  if(current<0)pages.unshift(entry)
  else pages[current]=entry
  await persist(next)
  load(Math.max(current,0));notice('Hoja guardada ♡')
 })
 $('remove').onclick=()=>{
  if(confirm('¿Eliminar esta hoja y sus dibujos?'))run(async()=>{
   const next=structuredClone(data)
   next[folder].pages.splice(current,1)
   await persist(next);openFolder(folder)
  })
 }
 $('export').onclick=()=>{
  if(dirty)return notice('Guarda primero los cambios de tu hoja.')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([original],{type:'application/json'}))
  a.download='mi-diario-'+new Date().toISOString().slice(0,10)+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }
 function tool(id){
  mode=id
  $('page').classList.toggle('drawing',id!=='type')
  for(const t of ['type','erase','draw'])$(t).classList.toggle('active',t===mode)
 }
 for(const t of ['type','erase','draw'])$(t).onclick=()=>tool(t)
 $('ink').oninput=()=>tool('draw')
 $('undo').onclick=()=>{if(lines.length){lines.pop();change();paint()}}
 function resize(){
  if($('desk').hidden)return
  const el=$('body')
  el.style.height='auto'
  el.style.height=el.scrollHeight+'px'
  canvas.width=1200
  canvas.height=Math.min(16000,Math.ceil(el.scrollHeight*2))
  paint()
 }
 addEventListener('resize',resize)
 function paint(){
  ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.setTransform(1,0,0,canvas.height/$('page').clientHeight,0,0)
  ctx.lineJoin=ctx.lineCap='round'
  for(const l of lines){
   ctx.globalCompositeOperation=l.erase?'destination-out':'source-over'
   ctx.strokeStyle=l.color;ctx.lineWidth=l.width
   ctx.beginPath()
   for(const [x,y] of l.points)ctx.lineTo(x,y)
   ctx.stroke()
  }
 }
 function point(e){
  const r=canvas.getBoundingClientRect()
  return [Math.round((e.clientX-r.left)*1200/r.width),Math.round(e.clientY-r.top)]
 }
 canvas.onpointerdown=e=>{
  if(stroke||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  const [x,y]=point(e)
  stroke={erase:mode==='erase',color:$('ink').value,width:+$('width').value*(mode==='erase'?6:2),points:[[x,y],[x+1,y]]}
  lines.push(stroke);change();paint()
 }
 canvas.onpointermove=e=>{
  if(!stroke||!canvas.hasPointerCapture(e.pointerId))return
  stroke.points.push(point(e));paint()
 }
 canvas.onlostpointercapture=()=>stroke=null
})()
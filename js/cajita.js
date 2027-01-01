const get=id=>document.getElementById(id)
const box=get('box'),c=box.querySelector('canvas').getContext('2d'),tune=get('tune')
const dark='#632e3c',bronze='#a44e27',shadow='#c56d29',gold='#efa636',light='#ffda66',glow='#fff5bd',ruby='#b32054'
function r(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function panel(x,y,w,h,...colors){colors.forEach((col,i)=>r(x+i,y+i,w-2*i,h-2*i,col))}
function heart(x,y,size){
 const palette=[null,dark,ruby,'#fc4774','#ff98a6',glow]
 ;['011101110','145414441','153333331','143333321','012333210','001232100','000121000','000010000'].forEach((row,j)=>{
  for(let i=0;i<9;i++)if(+row[i])r(x+i*size,y+j*size,size,size,palette[row[i]])
 })
}
function jewel(x,y){
 for(let i=-5;i<=5;i++){
  let d=5-Math.abs(i);r(x-d,y+i,2*d+1,1,bronze)
  if(d>0)r(x-d+1,y+i,2*d-1,1,i<0?glow:light)
 }
 r(x-1,y-1,3,3,ruby)
}
function edge(y){
 panel(29,y,110,7,dark,light,gold)
 r(31,y+2,106,1,glow)
 for(let i=35;i<137;i+=7)r(i,y+4,3,1,bronze)
}
let opened=false,amount=0,last=0,frame
function draw(){
 const t=tune.currentTime*4
 c.clearRect(0,0,180,134)
 for(let j=-4;j<=4;j++){let d=Math.round(60*Math.sqrt(1-j*j/17));r(84-d,124+j,d*2,1,'#70205655')}
 for(let x of [36,117]){panel(x,112,15,11,dark,bronze,gold);r(x+3,117,4,4,glow)}
 // Manivela
 panel(133,91,18,8,dark,shadow,light)
 const y=95+Math.sin(t)*15
 panel(146,Math.min(y,95)-2,6,Math.abs(y-95)+6,dark,gold,glow)
 panel(148,y-3,17,7,dark,bronze,light)
 panel(155,y-4,12,9,dark,shadow,gold);r(157,y-2,8,2,glow)
 // Interior de la tapa
 const top=65-amount*55
 panel(32,top,104,68-top,dark,bronze,light,gold,shadow,light,dark,ruby,'#772345')
 if(amount>.67){
  heart(75,top+17,2)
  for(let x of [49,119]){jewel(x,top+16);jewel(x,top+35)}
  for(let x of [57,104]){r(x,top+25,7,1,light);r(x+3,top+22,1,7,glow)}
 }
 edge(top)
 panel(31,64,106,50,dark,shadow,gold,light,bronze)
 panel(35,67,98,16,dark,'#94334b')
 for(let x of [44,115])panel(x,61,9,17,dark,shadow,gold,glow)
 panel(50,59,67,20,dark,shadow,gold,light)
 for(let x=54;x<115;x+=4){
  r(x,61,1,16,shadow)
  r(x+1,62+((Math.floor(t*4)+x*x)%13),2,2,dark)
 }
 r(52,63,63,2,'#fffaccaa')
 // Frente y filigrana
 panel(31,79,106,36,dark,bronze,gold,light,gold,shadow)
 edge(78);edge(110)
 for(let x of [34,124]){
  panel(x,84,10,27,bronze,light,gold);r(x+3,85,2,24,glow);jewel(x+5,97)
 }
 for(let s of [-1,1]){
  for(let i=0;i<28;i++){
   let j=Math.round(Math.sin(i*.26)*4)
   r(84+s*(i+10),96+j,2,3,bronze);r(84+s*(i+10),95+j,2,2,light)
  }
  heart(80+s*26,93,1)
  for(let x of [16,34])r(84+s*x,87,2,2,glow)
 }
 panel(71,85,26,25,bronze,light,glow,gold)
 heart(75,90,2)
 // Tapa cerrada
 if(amount<.48){
  const y=49-amount*52,h=33-amount*52
  panel(31,y,106,h,dark,light,gold,shadow,gold,light)
  if(h>20){
   for(let x of [44,66,102,124])jewel(x,y+13)
   heart(75,y+5,2)
  }
  edge(y+h-6)
 }
 if(!tune.paused){
  for(let i=0;i<5;i++){
   const q=(t*6+i*14)%70,x=18+i*35+Math.sin(q/9)*5,Y=70-q
   r(x,Y,4,3,glow);r(x+3,Y-7,1,8,glow);r(x+4,Y-7,3,2,glow)
  }
 }
}
function tick(now){
 const step=Math.min(.1,(now-last)/560)
 last=now
 amount=opened?Math.min(1,amount+step):Math.max(0,amount-step)
 draw()
 if(amount!==Number(opened)||!tune.paused)frame=requestAnimationFrame(tick)
}
function animate(){
 cancelAnimationFrame(frame);last=performance.now()
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)amount=Number(opened)
 frame=requestAnimationFrame(tick)
}
const melody=get('melody')
let currentFile='',requestId=0,temporaryUrl=''
function selectTrack(){
 requestId++
 tune.pause()
 if(temporaryUrl)URL.revokeObjectURL(temporaryUrl)
 temporaryUrl=''
 currentFile='assets/'+melody.value
 tune.src=currentFile
 get('position').value=0
 get('clock').textContent='0:00'
}
box.onclick=()=>{
 opened=!opened
 box.setAttribute('aria-expanded',opened)
 box.ariaLabel=opened?'Cerrar cajita':'Abrir cajita'
 get('songs').hidden=!opened
 if(!opened){requestId++;tune.pause()}
 else if(!currentFile)selectTrack()
 get('hint').textContent=opened?'Elige una melodía ♫':'Toca la cajita para abrirla ♡'
 animate()
}
async function play(){
 try{await tune.play()}
 catch(e){if(opened&&e.name!=='AbortError')get('hint').textContent='No pude abrir el audio. Vuelve a intentarlo.'}
}
get('song').onclick=()=>{
 if(tune.paused)play()
 else tune.pause()
}
melody.onchange=()=>{selectTrack();play()}
function skip(delta){
 const total=melody.options.length
 melody.selectedIndex=(melody.selectedIndex+delta+total)%total
 melody.onchange()
}
get('prevSong').onclick=()=>skip(-1)
get('nextSong').onclick=()=>skip(1)
function update(){
 get('song').textContent=tune.paused?'▶ Reproducir':'Ⅱ Pausar'
 if(opened)get('hint').textContent=tune.ended?'¿Otra vez? ♡':tune.paused?'En pausa':'Sonando para ti ♡'
 animate()
}
tune.onplaying=tune.onpause=tune.onended=update
tune.ontimeupdate=()=>{
 const s=Math.floor(tune.currentTime)
 get('clock').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
 get('position').value=tune.duration?100*tune.currentTime/tune.duration:0
}
// En servidores sin rangos HTTP, prepara una copia local solo si se intenta adelantar.
get('position').onchange=async e=>{
 if(!Number.isFinite(tune.duration))return
 const time=e.target.value*tune.duration/100
 const ranges=tune.seekable
 const seekable=ranges.length&&time<=ranges.end(ranges.length-1)
 if(!seekable&&location.protocol.startsWith('http')&&!temporaryUrl){
  const id=++requestId
  try{
   const response=await fetch(currentFile)
   if(!response.ok)throw Error()
   const blob=await response.blob()
   if(id!==requestId||!opened)return
   const resume=!tune.paused
   temporaryUrl=URL.createObjectURL(blob)
   tune.src=temporaryUrl
   tune.currentTime=time
   if(resume)play()
  }catch{if(id===requestId)get('hint').textContent='No pude adelantar esta melodía.'}
 }else tune.currentTime=time
 draw()
}
draw()

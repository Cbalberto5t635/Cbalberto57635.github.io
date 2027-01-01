// El paisaje se dibuja en una cuadrícula pequeña y se amplía sin suavizado.
function sky(){
 const canvas=document.querySelector('.sky canvas'), c=canvas.getContext('2d')
 const w=canvas.width=Math.round(canvas.clientWidth/3), h=canvas.height=Math.round(canvas.clientHeight/3)
 let seed=95
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function rect(x,y,a,b,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),a,b)}
 function blob(x,y,r,s,color){
  for(let i=-s;i<=s;i++){
   const dx=Math.round(r*Math.sqrt(1-i*i/s/s))
   rect(x-dx,y+i,2*dx+1,1,color)
  }
 }
 const night=document.body.classList.contains('night')
 for(let layer=0;layer<3;layer++){
  const p=(night?[['#d598ce','#a279bd','#8968ac'],['#ffd1e3','#cd95c9','#af7bbb'],['#ffaed0','#d181b9','#ba71aa']]:
    [['#fff5e9','#ffdfdf','#ffd3df'],['#fff9ed','#ffe9e3','#ffdede'],['#fffdf4','#fff3ed','#ffebe6']])[layer]
  let clouds=[]
  for(let x=-18;x<w+20;x+=5+rand()*14){
   const dist=Math.min(x,w-x)/w
   let y=h*(.31+.16*layer+Math.min(dist*1.25,.52))+8*Math.sin(x/17)+rand()*10
   clouds.push([x,y,10+Math.floor(rand()*20)])
  }
  for(const [x,y,r] of clouds){
   blob(x,y,r,Math.floor(r*.8),p[0]);rect(x-r,y,2*r+1,h,p[0])
  }
  for(const [x,y,r] of clouds){
   blob(x,y+4,r,Math.floor(r*.74),p[1]);rect(x-r,y+4,2*r+1,h,p[1])
  }
  for(const [x,y,r] of clouds){
   blob(x+2,y+10,r-1,Math.floor(r*.7),p[2])
   for(let i=0;i<5;i++)rect(x+rand()*30-15,y+rand()*16,Math.ceil(rand()*9),1,p[1])
  }
 }
 for(let i=0;i<w/2;i++){
  let x=rand()*w,y=rand()*h
  rect(x,y,1,1,'#fff9')
  if(i%7==0 && (x<w*.24||x>w*.76)){
   rect(x-1,y,3,1,'white');rect(x,y-2,1,5,'white')
  }
 }
 if(night)return
 // Ramas de cerezo
 for(let side=0;side<2;side++){
  c.setTransform(side?-1:1,0,0,1,side?w:0,5)
  const len=Math.min(87,w*.21)
  function twig(x,y,length,slope,size){
   for(let j=0;j<length;j++){
    y+=slope+(rand()-.5)*.85
    if(y<24)break
    rect(x+j,y,2,size,'#ac5469')
    rect(x+j,y,2,1,'#d77a86')
    if(size>1 && j%13===2)twig(x+j,y,(length-j)*.51,(rand()-.44)*2,size-1)
   }
  }
  twig(0,32,len,.28,3);twig(0,65,len*.62,-.55,3)
  for(let i=0;i<len*1.6;i++){
   const x=rand()*len, y=32+rand()*28+Math.sin(x/10)*6
   if(x>len*.7&&rand()<.55)continue
   let r=2+Math.floor(rand()*6)
   blob(x,y,r,r,'#ed8199');blob(x,y-2,r,r-1,'#ff9fae')
   for(let j=0;j<9;j++){
    let a=x+(rand()-.5)*r*2,b=y-r+rand()*r*1.5
    rect(a,b,3,2,rand()<.6?'#ffbdc8':'#ff8da5')
    if(rand()<.27){rect(a-1,b,3,1,'#ffe1de');rect(a,b-1,1,3,'#ffe1de');rect(a,b,1,1,'#ff9f95')}
   }
  }
 }
}
sky()
let lastWidth=innerWidth
addEventListener('resize',()=>{if(lastWidth!==innerWidth){lastWidth=innerWidth;sky()}})
for(let n=0;n<32;n++){
 const el=document.createElement('span')
 el.className=n%3?'petal':'star'
 el.style.cssText='left:'+Math.random()*98+'%;top:'+Math.random()*84+'%;animation-delay:-'+Math.random()*10+'s'
 document.querySelector('.sky').append(el)
}
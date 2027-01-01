// Servicio opcional. Ejecutar como Worker, fuera de GitHub Pages.
export default {
 async fetch(request,env){
  const origin=request.headers.get('Origin')
  if(!env.ORIGEN||origin!==env.ORIGEN)return new Response(null,{status:403})
  const headers={
   'Access-Control-Allow-Origin':origin,'Vary':'Origin',
   'Access-Control-Allow-Headers':'Content-Type,Authorization',
   'Access-Control-Allow-Methods':'GET, POST, DELETE, OPTIONS',
   'Cache-Control':'no-store'
  }
  const reply=(status,data=null)=>Response.json(data,{status,headers})
  if(request.method==='OPTIONS')return new Response(null,{headers,status:204})
  if(!env.CLAVE||env.CLAVE.length<20||!env.DB)return reply(503)
  if(request.headers.get('Authorization')!=='Bearer '+env.CLAVE)return reply(401)
  const db=env.DB
  await db.prepare('CREATE TABLE IF NOT EXISTS notas (id TEXT PRIMARY KEY, text TEXT NOT NULL, color TEXT NOT NULL, date INTEGER NOT NULL, version INTEGER NOT NULL)').run()
  if(request.method!=='GET'){
   if(!['POST','DELETE'].includes(request.method))return reply(405)
   if(Number(request.headers.get('Content-Length'))>12000)return reply(413)
   const n=await request.json().catch(()=>null)
   if(!n||typeof n.id!=='string'||!/^[-a-f0-9]{36}$/.test(n.id))return reply(400)
   let result
   if(request.method==='DELETE'){
    result=await db.prepare('DELETE FROM notas WHERE id=? AND version=?').bind(n.id,n.version??0).run()
   }else{
    if(typeof n.text!=='string'||!n.text.trim()||n.text.length>1400||
      !['rosa','crema','verde','lila','cielo','durazno','menta','malva'].includes(n.color))return reply(400)
    result=n.version
     ?await db.prepare('UPDATE notas SET text=?, date=?, version=version+1 WHERE id=? AND version=?').bind(n.text,Date.now(),n.id,n.version).run()
     :await db.prepare('INSERT OR IGNORE INTO notas VALUES(?,?,?,?,1)').bind(n.id,n.text,n.color,Date.now()).run()
   }
   if(!result.meta.changes)return reply(409)
  }
  return reply(200,(await db.prepare('SELECT * FROM notas ORDER BY date DESC').all()).results)
 }
}
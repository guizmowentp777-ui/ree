import {initial,routes,allPhotos,includesPhoto,statuses} from './content.mjs'
import {render} from './render.mjs'
import {digest,token,equals,idOK,record,condition,get,keys,Problem,check,many,limit,cleanContent,cleanPhoto,saveRequest,removeRequest} from './data.mjs'

const safety={
  'Content-Security-Policy':"default-src 'self'; base-uri 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data: blob:; frame-ancestors 'none'; object-src 'none'; form-action 'self'; connect-src 'self'",
  'Referrer-Policy':'strict-origin-when-cross-origin','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY',
  'Cross-Origin-Resource-Policy':'same-origin','Permissions-Policy':'camera=(), microphone=(), geolocation=()',
  'Cache-Control':'private, no-store'
}
function response(data,status=200,type='application/json',extra={}){
  return new Response(type==='application/json'?JSON.stringify(data):data,{status,headers:{...safety,'Content-Type':type,...extra}})
}
const xmlEscape=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;')
const publicVersion=c=>({...c,services:c.services.filter(s=>s.active)})
const changeMessage='Une autre modification a eu lieu. Rechargez la page pour voir la dernière version.'
async function snapshot(db){
  const r=await record(db,'content')
  return {data:r?.data||initial,version:r?.etag||''}
}
async function storeContent(db,body){
  const next=cleanContent(body.data)
  check(JSON.stringify(next).length<=500000,'Contenu trop volumineux.')
  const old=await record(db,'content')
  check((old?.etag||'')===body.version,changeMessage,409)
  const before=old?.data||initial
  const files=[...new Set(allPhotos(next).filter(src=>src.startsWith('/media/')&&!includesPhoto(before,src)))]
  await many(files,async path=>check(await db.getMetadata(path.slice(1)),'Photo introuvable. Ajoutez-la de nouveau.'))
  const now=Date.now()
  await db.setJSON('history/'+now+'-'+token(),before,{metadata:{at:now}})
  check((await db.setJSON('content',next,condition(old))).modified,changeMessage,409)
  return response(await snapshot(db))
}
async function readBody(req,maxSize){
  check(req.headers.get('content-type')?.split(';')[0]==='application/json','Format non accepté.',415)
  check(Number(req.headers.get('content-length'))<=maxSize,'Fichier trop lourd.',413)
  const bytes=await req.arrayBuffer()
  check(bytes.byteLength<=maxSize,'Fichier trop lourd.',413)
  let x
  try{x=JSON.parse(new TextDecoder().decode(bytes))}catch{}
  check(x&&typeof x==='object'&&!Array.isArray(x))
  return x
}
export async function app(req,db,ip,local=false){
  const url=new URL(req.url)
  const path=url.pathname.replace(/\/+$/,'')||'/'
  const method=req.method
  const secret=process.env.ADMIN_PASSWORD||''
  const enabled=secret.trim().length>=16&&secret.length<=256
  const cookieName=local?'atelier_local':'__Host-atelier'
  const sessionId=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='))?.slice(cookieName.length+1)
  const sessionKey=id=>'session/'+digest(id+':'+secret)
  const cookie=(id='')=>({'Set-Cookie':cookieName+'='+id+'; Path=/; HttpOnly; SameSite=Strict; '+(local?'':'Secure; ')+'Max-Age='+(id?28800:0)})
  const authorized=async()=>enabled&&idOK(sessionId)&&(await get(db,sessionKey(sessionId)))?.until>Date.now()
  const read=['GET','HEAD'].includes(method)
  try{
    if(!read){
      check(method==='POST','Méthode refusée.',405)
      check(req.headers.get('origin')===url.origin&&req.headers.get('x-atelier')==='1','Origine de la demande refusée.',403)
    }
    if(read&&path==='/robots.txt')return response('User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: '+url.origin+'/sitemap.xml\n',200,'text/plain; charset=utf-8')
    if(read&&path==='/sitemap.xml')return response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(p=>'<url><loc>'+xmlEscape(url.origin+p)+'</loc></url>').join('')+'</urlset>',200,'application/xml; charset=utf-8')
    if(read&&path.startsWith('/media/')){
      check(idOK(path.slice(7)),'Introuvable.',404)
      const content=(await snapshot(db)).data
      check(includesPhoto(publicVersion(content),path)||await authorized(),'Introuvable.',404)
      const data=await get(db,path.slice(1))
      check(data,'Introuvable.',404)
      return response(Buffer.from(data.slice(23),'base64'),200,'image/jpeg')
    }
    if(read&&!path.startsWith('/api/')){
      const data=publicVersion((await snapshot(db)).data)
      const admin=path==='/admin'
      return response(render(data,url,enabled,admin&&await authorized()),routes.includes(path)||admin?200:404,'text/html; charset=utf-8',admin?{'X-Robots-Tag':'noindex, nofollow'}:{})
    }
    check(enabled,'L’espace privé doit être activé par le propriétaire du site.',503)
    if(!read&&path==='/api/connexion'){
      await limit(db,'login',ip,8)
      const body=await readBody(req,2048)
      check(typeof body.password==='string'&&equals(body.password,secret),'Mot de passe incorrect.',401)
      const session=token()
      await db.setJSON(sessionKey(session),{until:Date.now()+28800000},{onlyIfNew:true})
      return response({ok:true},200,'application/json',cookie(session))
    }
    if(!read&&path==='/api/demandes'){
      await limit(db,'form',ip,12)
      const body=await readBody(req,3650000)
      const id=await saveRequest(db,body)
      return response({reference:id.slice(0,10).toUpperCase()},201)
    }
    check(await authorized(),'Votre session a expiré. Reconnectez-vous.',401)
    if(!read&&path==='/api/deconnexion'){
      await db.delete(sessionKey(sessionId))
      return response({ok:true},200,'application/json',cookie())
    }
    if(read&&path==='/api/contenu')return response(await snapshot(db))
    if(read&&path==='/api/boite'){
      const all=await many(await keys(db,'requests/'),async k=>{
        const item=await get(db,k)
        if(item)return {id:item.id,name:item.name,status:item.status,created:item.created,kind:item.kind,type:item.type,count:item.count}
      })
      const sorted=all.filter(Boolean).sort((a,b)=>b.created-a.created)
      const start=Math.max(0,Number.parseInt(url.searchParams.get('debut'))||0)
      return response({items:sorted.slice(start,start+200),total:sorted.length})
    }
    if(read&&path==='/api/historique'){
      return response((await keys(db,'history/')).sort().reverse().map(k=>k.slice(8)))
    }
    if(read&&path==='/api/version'){
      const name=url.searchParams.get('id')
      check(/^\d{13}-[a-f0-9]{48}$/.test(name))
      const data=await get(db,'history/'+name)
      check(data,'Version indisponible.',404)
      return response(data)
    }
    if(read&&path==='/api/photo'){
      const id=url.searchParams.get('id')
      check(idOK(id))
      const data=await get(db,'media/'+id)
      check(data,'Photo introuvable.',404)
      return response({data})
    }
    if(read&&path==='/api/message'){
      const id=url.searchParams.get('id')
      check(idOK(id))
      const row=await record(db,'requests/'+id)
      check(row,'Demande introuvable.',404)
      const photos=row.data.count?await get(db,'attachments/'+id):[]
      check(photos?.length===row.data.count,'Impossible de lire les photos.',503)
      return response({...row.data,version:row.etag,photos})
    }
    if(!read){
      const body=await readBody(req,path==='/api/photo'?930000:650000)
      if(path==='/api/contenu')return await storeContent(db,body)
      if(path==='/api/photo'){
        const data=cleanPhoto(body.data)
        const key='media/'+token()
        await db.setJSON(key,data,{metadata:{at:Date.now()},onlyIfNew:true})
        return response({url:'/'+key},201)
      }
      if(path==='/api/statut'||path==='/api/effacer'){
        check(idOK(body.id))
        const key='requests/'+body.id
        const current=await record(db,key)
        check(current&&current.etag===body.version,changeMessage,409)
        if(path==='/api/effacer')await removeRequest(db,body.id)
        else{
          check(statuses.includes(body.status))
          const at=Date.now(), item=current.data
          if(item.status!==body.status){
            item.history.push({status:body.status,at})
            item.updated=at
            item.status=body.status
            check((await db.setJSON(key,item,{...condition(current),metadata:{at}})).modified,changeMessage,409)
          }
        }
        return response({ok:true})
      }
    }
    return response({error:'Introuvable.'},404)
  }catch(err){
    if(err instanceof Problem)return response({error:err.message},err.status)
    console.error('Erreur interne de stockage ou de rendu',err.name,err.status||'')
    return response({error:'Le service ne répond pas. Réessayez sans fermer cette page.'},503)
  }
}

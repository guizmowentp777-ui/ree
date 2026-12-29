import test,{before,after} from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {mkdtemp,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import jpeg from 'jpeg-js'
import {sandbox} from './support.mjs'
import {app} from '../server/app.mjs'
import {routes,initial,statuses} from '../server/content.mjs'
import {purge,day,token,keys} from '../server/data.mjs'
import {config} from '../netlify/functions/atelier.mjs'
const origin='https://atelier.example'
const pwd=randomBytes(30).toString('hex')
const img='data:image/jpeg;base64,'+jpeg.encode({width:8,height:8,data:Buffer.alloc(8*8*4,120)}).data.toString('base64')
const quote={key:token(),kind:'devis',email:'essai@example.invalid',name:'Essai Local',phone:'06 00 00 00 00',message:'Un test en local.',type:'Banquette',budget:'22.30',colors:'bleu',size:'30 cm',date:'2099-12-31',photos:[img,img]}
let db,server,dir,cookie,order
before(async()=>{
  process.env.ADMIN_PASSWORD=pwd
  delete process.env.RESEND_API_KEY
  dir=await mkdtemp(path.join(os.tmpdir(),'atelier-'))
  ;({db,server}=await sandbox(dir))
})
after(async()=>{await server?.stop();await rm(dir,{recursive:true,force:true})})
async function request(route,body,session='',headers={},ip='local'){
  const req=new Request(origin+route,{method:body?'POST':'GET',headers:{origin,'content-type':'application/json','x-atelier':'1',cookie:session,...headers},body:body?JSON.stringify(body):undefined})
  return app(req,db,ip)
}
async function json(route,body,session,expected=200){
  const res=await request(route,body,session)
  assert.equal(res.status,expected,route+' ('+res.status+')')
  return res.json()
}
test('Pages, médias, SEO, navigation publique et préremplissage',async()=>{
  for(const path of routes){
    assert.ok(config.path.includes(path))
    const res=await request(path)
    assert.equal(res.status,200)
    const html=await res.text()
    assert.equal(html.match(/<h1>/g).length,1)
    assert.match(html,/rel="canonical"/)
    assert.ok(!html.includes('/admin'))
    assert.match(res.headers.get('content-security-policy'),/frame-ancestors 'none'/)
    for(const m of html.matchAll(/href="(\/[^"]*)"/g)){
      const dest=new URL(m[1],origin)
      if(!dest.pathname.startsWith('/assets/'))assert.ok(routes.includes(dest.pathname),m[1])
    }
  }
  assert.match(await (await request('/sur-mesure?modele=renard')).text(),/Modèle · Trousseau renard/)
  assert.match(await (await request('/sur-mesure?service=vans')).text(),/value="Housses pour vans"/)
  assert.equal((await request('/introuvable')).status,404)
  assert.equal((await request('/sitemap.xml')).status,200)
  assert.match(await (await request('/robots.txt')).text(),/Disallow: \/admin/)
})
test('Espace fermé sans secret, sans session, origine étrangère ou mot de passe erroné',async()=>{
  delete process.env.ADMIN_PASSWORD
  assert.equal((await request('/api/connexion',{password:''})).status,503)
  assert.match(await (await request('/contact')).text(),/Envoyer un e-mail/)
  process.env.ADMIN_PASSWORD=pwd
  for(const route of ['boite','message','contenu','historique','photo','version'])await json('/api/'+route,undefined,'',401)
  assert.equal((await request('/api/connexion',{password:pwd},'',{origin:'https://ailleurs.invalid'})).status,403)
  await json('/api/connexion',{password:'incorrect'},'',401)
  const login=await request('/api/connexion',{password:pwd})
  assert.equal(login.status,200)
  const set=login.headers.get('set-cookie')
  assert.match(set,/HttpOnly; SameSite=Strict; Secure;/)
  cookie=set.split(';')[0]
  assert.match(await (await request('/admin',undefined,cookie)).text(),/id="admin"/)
})
test('Rejet des entrées invalides et du champ anti-robot',async()=>{
  for(const patch of [{date:'2000-02-01'},{photos:[...quote.photos,...quote.photos,img]},{photos:['data:image/jpeg;base64,xxxx']},{name:''},{email:'e@'},{website:'spam'}])
    assert.equal((await request('/api/demandes',{...quote,...patch},'',{},'invalid')).status,400)
})
test('Deux formulaires, photos privées et répétition sans doublon',async()=>{
  const a=await json('/api/demandes',quote,'',201)
  const b=await json('/api/demandes',quote,'',201)
  assert.equal(a.reference,b.reference)
  await json('/api/demandes',{...quote,kind:'contact',photos:[]},'',201)
  const box=await json('/api/boite',undefined,cookie)
  assert.equal(box.total,2)
  const id=box.items.find(item=>item.kind==='devis').id
  order=await json('/api/message?id='+id,undefined,cookie)
  assert.equal(order.photos.length,2)
  assert.equal(order.message,quote.message)
  assert.equal(order.status,'Nouvelle')
  assert.equal((await request('/media/'+id)).status,404)
  await json('/api/message?id='+id,undefined,'',401)
})
test('Statuts, historique et concurrence',async()=>{
  const {id,version}=order
  for(const status of statuses.slice(1)){
    await json('/api/statut',{id,version:order.version,status},cookie)
    order=await json('/api/message?id='+id,undefined,cookie)
    assert.equal(order.status,status)
  }
  assert.equal(order.history.length,4)
  await json('/api/statut',{id,version,status:'Nouvelle'},cookie,409)
})
test('Édition, ajout photo, mise en avant, retrait, sauvegarde et restauration',async()=>{
  const {url}=await json('/api/photo',{data:img},cookie,201)
  assert.equal((await request(url)).status,404)
  const start=await json('/api/contenu',undefined,cookie)
  const copy=structuredClone(start)
  copy.data.services[1].active=false
  copy.data.categories.push('Essai')
  copy.data.pieces.unshift({id:'exemple',title:'Nouveau modèle',photos:[url],description:'Pièce de test',category:'Essai',featured:true})
  copy.data.site.short='<script>test</script>'
  let next=await json('/api/contenu',copy,cookie)
  assert.ok(next.version)
  await json('/api/contenu',copy,cookie,409)
  const home=await (await request('/')).text()
  assert.match(home,/Nouveau modèle/)
  assert.match(home,/&lt;script&gt;test/)
  assert.doesNotMatch(home,/prestations#creation/)
  assert.equal((await request(url)).status,200)
  next.data.pieces.shift()
  next=await json('/api/contenu',next,cookie)
  assert.equal((await request(url)).status,404)
  const list=await json('/api/historique',undefined,cookie)
  assert.equal(list.length,2)
  const original=await json('/api/version?id='+list[1],undefined,cookie)
  assert.deepEqual(original,initial)
  const restored=await json('/api/contenu',{data:original,version:next.version},cookie)
  assert.deepEqual(restored.data,initial)
})
test('Suppression des données et fin de session',async()=>{
  await json('/api/effacer',{id:order.id,version:order.version},cookie)
  assert.equal(await db.getMetadata('attachments/'+order.id),null)
  assert.equal((await json('/api/boite',undefined,cookie)).total,1)
  await json('/api/deconnexion',{},cookie)
  await json('/api/boite',undefined,cookie,401)
})
test('Limite d’essais et purge des éléments périmés',async()=>{
  for(let i=0;i<8;i++)assert.equal((await request('/api/connexion',{password:'non'},'',{},'limite')).status,401)
  assert.equal((await request('/api/connexion',{password:'non'},'',{},'limite')).status,429)
  await purge(db,Date.now()+370*day)
  for(const prefix of ['session/','requests/','attachments/','media/','history/','limit/'])assert.deepEqual(await keys(db,prefix),[])
})

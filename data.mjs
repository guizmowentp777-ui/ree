import {createHash,randomBytes,timingSafeEqual} from 'node:crypto'
import {getStore} from '@netlify/blobs'
import jpeg from 'jpeg-js'
import {initial,allPhotos,photoFields,statuses} from './content.mjs'

export const store=()=>getStore({name:'atelier-v1',consistency:'strong'})
export const digest=value=>createHash('sha256').update(value).digest('hex')
export const token=()=>randomBytes(24).toString('hex')
export const equals=(a,b)=>timingSafeEqual(Buffer.from(digest(a)),Buffer.from(digest(b)))
export const idOK=id=>typeof id==='string' && /^[a-f0-9]{48}$/.test(id)
export const day=86400000
export const get=(db,key)=>db.get(key,{type:'json'})
export const record=(db,key)=>db.getWithMetadata(key,{type:'json'})
export const keys=async(db,prefix)=>(await db.list()).blobs.map(o=>o.key).filter(key=>key.startsWith(prefix))
export const condition=row=>row?{onlyIfMatch:row.etag}:{onlyIfNew:true}
export class Problem extends Error {
  constructor(status,message){super(message);this.status=status}
}
export function check(value,message='Vérifiez les informations saisies.',status=400){
  if(!value)throw new Problem(status,message)
}
export async function many(array,fn){
  const results=[]
  for(let i=0;i<array.length;i+=8)results.push(...await Promise.all(array.slice(i,i+8).map(fn)))
  return results
}
export async function limit(db,group,ip,max){
  const key='limit/'+digest(group+':'+ip+':'+process.env.ADMIN_PASSWORD)
  for(let i=0;i<5;i++){
    const row=await record(db,key)
    const current=row&&row.data.until>Date.now()?row.data:{count:0,until:Date.now()+900000}
    check(++current.count<=max,'Trop de tentatives. Patientez 15 minutes avant de réessayer.',429)
    if((await db.setJSON(key,current,condition(row))).modified)return
  }
  throw new Problem(429,'Merci de réessayer dans un instant.')
}
const text=(v,max=150,min=0)=>{
  if(v==null)v=''
  check(typeof v==='string'&&v.trim().length>=min&&v.length<=max&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v),'Un champ est manquant, trop long ou invalide.')
  return v.trim()
}
const email=v=>/^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(v)
const telephone=v=>/^[+\d\s().-]{6,30}$/.test(v)&&v.replace(/\D/g,'').length>=6&&!/[\r\n]/.test(v)
const list=(a,count,min=0)=>{check(Array.isArray(a)&&a.length<=count&&a.length>=min);return a}
const namedId=v=>{check(typeof v==='string'&&/^[a-z0-9-]{1,60}$/.test(v));return v}
const presets=new Set(allPhotos(initial))
function photo(v){
  check(presets.has(v)||(typeof v==='string'&&/^\/media\/[a-f0-9]{48}$/.test(v)),'Photographie invalide.')
  return v
}
export function cleanContent(c){
  check(c&&c.site)
  const site={}
  for(const field of Object.keys(initial.site)){
    site[field]=photoFields.includes(field)?photo(c.site[field]):text(c.site[field],['name','title','accent','location','artisan'].includes(field)?75:3500)
  }
  check(site.name&&site.title&&site.location&&site.heroAlt&&email(site.email)&&telephone(site.phone),'Vérifiez le titre, le lieu, le texte de la photo, le téléphone et l’adresse e-mail.')
  for(const key of ['facebook','instagram','shop'])if(site[key]){
    let url
    try{url=new URL(site[key])}catch{}
    check(url&&url.protocol==='https:'&&!url.username&&!url.password,'Indiquez un lien complet commençant par https://.')
    site[key]=url.href
  }
  const categories=[...new Set(list(c.categories,80).map(x=>text(x,60,1)))]
  const pieces=list(c.pieces,250).map(x=>{
    check(x&&categories.includes(x.category),'Choisissez une catégorie.')
    return {id:namedId(x.id),title:text(x.title,110,1),category:x.category,description:text(x.description,1800,1),technique:text(x.technique,300),featured:x.featured===true,photos:list(x.photos,8,1).map(photo)}
  })
  const services=list(c.services,40).map(x=>{
    check(x)
    return {id:namedId(x.id),title:text(x.title,110,1),description:text(x.description,1800,1),options:text(x.options,1200),info:text(x.info,1200),price:text(x.price,250),active:x.active===true,photo:photo(x.photo)}
  })
  for(const a of [pieces,services])check(new Set(a.map(x=>x.id)).size===a.length,'Identifiant déjà utilisé.')
  return {site,categories,pieces,services}
}
export function cleanPhoto(data){
  check(typeof data==='string'&&data.length<=920000&&data.startsWith('data:image/jpeg;base64,'),'Format ou poids de photo incorrect.')
  try{
    const bytes=Buffer.from(data.slice(23),'base64')
    if(bytes[0]!==255||bytes[1]!==216)throw Error()
    const frame=jpeg.decode(bytes,{useTArray:true,maxResolutionInMP:3,maxMemoryUsageInMB:96,tolerantDecoding:false})
    if(frame.width>2000||frame.height>2000)throw Error()
    // Re-encodage des seuls pixels pour exclure les métadonnées et les contenus annexes.
    const raw=jpeg.encode({width:frame.width,height:frame.height,data:frame.data},87).data
    if(raw.length>900000)throw Error()
    return 'data:image/jpeg;base64,'+raw.toString('base64')
  }catch{throw new Problem(400,'Photo illisible ou trop grande. Choisissez une autre image.')}
}
export function cleanForm(x){
  check(x&&['contact','devis'].includes(x.kind)&&!x.website&&idOK(x.key))
  const obj={kind:x.kind,name:text(x.name,100,2),email:text(x.email,200,5),phone:text(x.phone,30),message:text(x.message,4000,5)}
  check(email(obj.email),'Vérifiez votre adresse e-mail.')
  check(!obj.phone||telephone(obj.phone),'Vérifiez votre numéro de téléphone.')
  if(x.kind==='devis'){
    obj.type=text(x.type,160,1)
    for(const k of ['colors','size','budget','date'])obj[k]=text(x[k])
    if(obj.budget)check(/^\d{1,7}(\.\d{1,2})?$/.test(obj.budget)&&Number(obj.budget)<=1000000,'Vérifiez votre budget.')
    if(obj.date){
      const d=new Date(obj.date)
      check(/^\d{4}-\d\d-\d\d$/.test(obj.date)&&!isNaN(+d)&&d.toISOString().slice(0,10)===obj.date&&obj.date<= '2100-12-31'&&obj.date>=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'}),'Vérifiez la date souhaitée.')
    }
  }
  const photos=list(x.photos||[],obj.kind==='devis'?4:0)
  return {obj,photos}
}
export async function sendAlert(id){
  const {RESEND_API_KEY,NOTIFY_TO,NOTIFY_FROM}=process.env
  if(!RESEND_API_KEY||!NOTIFY_TO||!NOTIFY_FROM)return
  try{
    const result=await fetch('https://api.resend.com/emails',{
      method:'POST',signal:AbortSignal.timeout(4500),
      headers:{'Authorization':'Bearer '+RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':id},
      body:JSON.stringify({from:NOTIFY_FROM,to:[NOTIFY_TO],subject:'Nouvelle demande à l’atelier',text:'Un message est disponible dans votre espace privé. Ouvrez la rubrique Demandes sur la page /admin de votre site.'})
    })
    if(!result.ok)console.warn('Alerte non envoyée',result.status)
  }catch{console.warn('Service d’alerte indisponible')}
}
export async function saveRequest(db,x){
  const {obj,photos}=cleanForm(x)
  const id=digest(JSON.stringify([x.key,obj,photos])).slice(0,48)
  const key='requests/'+id
  if(await db.getMetadata(key))return id
  const files=photos.map(cleanPhoto)
  const now=Date.now()
  if(files.length)await db.setJSON('attachments/'+id,files,{metadata:{at:now},onlyIfNew:true})
  const created={...obj,id,count:files.length,created:now,updated:now,status:statuses[0],history:[{status:statuses[0],at:now}]}
  const {modified}=await db.setJSON(key,created,{onlyIfNew:true,metadata:{at:now}})
  if(modified)await sendAlert(id)
  return id
}
export async function removeRequest(db,id){
  await db.delete('attachments/'+id)
  await db.delete('requests/'+id)
}
export async function purge(db,now=Date.now()){
  const cutoff=new Date(now)
  cutoff.setUTCFullYear(cutoff.getUTCFullYear()-1)
  for(const group of ['limit','session','requests','attachments','history','media']){
    const used=new Set()
    if(group==='media'){
      const versions=['content',...(await keys(db,'history/'))]
      for(const key of versions){
        const c=await get(db,key)
        if(c)allPhotos(c).forEach(path=>used.add(path))
      }
    }
    await many(await keys(db,group+'/'),async key=>{
      const id=key.split('/')[1]
      if(group==='media'&&used.has('/media/'+id))return
      if(group==='limit'||group==='session'){
        if((await get(db,key))?.until<now)await db.delete(key)
        return
      }
      const time=Number((await db.getMetadata(key))?.metadata?.at)
      if(!time)return
      if(group==='requests'&&time<+cutoff)await removeRequest(db,id)
      if(group==='history'&&time<now-30*day)await db.delete(key)
      if(group==='media'&&time<now-day)await db.delete(key)
      if(group==='attachments'&&time<now-day&&!await db.getMetadata('requests/'+id))await db.delete(key)
    })
  }
}

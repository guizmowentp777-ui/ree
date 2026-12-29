import {$,$$,escape as e,uid,api,photo} from './common.js'

const login=$('#login'), root=$('#admin')
if(login)login.onsubmit=async ev=>{
  ev.preventDefault()
  const b=$('button',login)
  b.disabled=true
  try{await api('connexion',{password:login.elements.password.value});location.reload()}
  catch(err){$('.error',login).textContent=err.message;b.disabled=false}
}
const tabs={box:'Demandes',pieces:'Créations',services:'Prestations',site:'Site et coordonnées',history:'Sauvegardes'}
const statuses=['Nouvelle','En cours','Acceptée','Terminée']
const labels={
  name:'Nom de l’atelier',artisan:'Prénom',location:'Ville',area:'Secteur',address:'Rue',zip:'Code postal',phone:'Téléphone',email:'E-mail',hours:'Horaires',facebook:'Facebook',instagram:'Instagram',shop:'Boutique',
  logo:'Logo',hero:'Image d’accueil',studio:'Photo de l’atelier',portrait:'Portrait',heroAlt:'Description de l’image d’accueil',title:'Titre',accent:'Suite du titre en italique',intro:'Présentation',short:'Présentation de l’artisane',story:'Parcours',approach:'Savoir-faire',galleryIntro:'Introduction de la galerie',servicesIntro:'Introduction des prestations',quoteIntro:'Introduction du devis',contactIntro:'Texte de contact',fee:'Frais d’étude des housses',legal:'Mentions légales',host:'Hébergeur',rights:'Crédits photos',privacyExtra:'Complément de confidentialité',
  category:'Catégorie',description:'Description',technique:'Techniques',options:'Personnalisation',info:'Informations utiles',price:'Tarif',type:'Projet',message:'Message',colors:'Couleurs',size:'Taille ou dimensions',budget:'Budget en euros',date:'Date souhaitée'
}
let data,version,tab='box',area,notice,activeFilter='',busy=false
const stamp=t=>new Date(t).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'})
const action=(id,label,style='outline')=>`<button type="button" class="btn ${style}" id="${id}">${label}</button>`
const download=(obj,name)=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),20000)
}
function message(txt='',error=false){
  notice.textContent=txt;notice.className=error?'error':'notice'
  notice.hidden=!txt
}
async function run(fn){
  if(busy)return
  busy=true;root.inert=true
  message('Un instant…')
  try{await fn();if(notice.textContent==='Un instant…')message()}
  catch(err){message(err.message,true)}
  finally{root.inert=false;busy=false}
}
function adopt(state){data=state.data;version=state.version}
async function save(next){
  adopt(await api('contenu',{data:next,version}))
  await draw()
  message('Modifications enregistrées.')
}
async function allRequests(){
  const all=[]
  for(;;){
    const page=await api('boite?debut='+all.length)
    all.push(...page.items)
    if(all.length>=page.total||!page.items.length)return all
  }
}
async function box(){
  const items=await allRequests()
  area.innerHTML=`<div class="tools">${action('refresh','Actualiser')}<label>État des demandes<select id="status"><option value="">Tous les états</option>${statuses.map(s=>`<option ${s===activeFilter?'selected':''}>${s}</option>`).join('')}</select></label></div><div id="results"></div>`
  const filter=()=>{
    activeFilter=$('#status').value
    $('#results').innerHTML=items.filter(x=>!activeFilter||x.status===activeFilter).map(item=>`<button class="line" data-id="${item.id}"><span><strong>${e(item.name)}</strong><small>${stamp(item.created)} · ${item.kind==='devis'?'Devis':'Contact'} ${e(item.type)}</small></span><b>${e(item.status)}</b></button>`).join('')||'<p class="empty">Aucune demande dans cette sélection.</p>'
    $$('[data-id]',area).forEach(b=>b.onclick=()=>run(()=>readMessage(b.dataset.id)))
  }
  $('#status').onchange=filter;$('#refresh').onclick=()=>run(box);filter()
}
async function readMessage(id){
  const item=await api('message?id='+id)
  area.innerHTML=`<div class="tools">${action('back','Toutes les demandes')}${action('copy','Télécharger la fiche')}</div>
    <article class="panel"><div class="meta">${item.kind==='devis'?'Devis':'Contact'} · ${id.slice(0,10).toUpperCase()}</div><h2>${e(item.name)}</h2>
    <a class="underline" href="mailto:${e(item.email)}">${e(item.email)}</a> ${item.phone?`<a class="underline" href="tel:${e(item.phone.replaceAll(' ',''))}">${e(item.phone)}</a>`:''}
    ${['type','message','colors','size','budget','date'].map(k=>item[k]?`<p><b>${labels[k]}</b><br>${e(item[k])}</p>`:'').join('')}
    <div class="attached">${item.photos.map((src,i)=>`<a href="${src}" download="inspiration-${i+1}.jpg"><img alt="Photo ${i+1}" src="${src}">Télécharger la photo ${i+1}</a>`).join('')}</div>
    <div class="tools"><label>État de la demande<select id="state">${statuses.map(s=>`<option ${item.status===s?'selected':''}>${s}</option>`).join('')}</select></label>${action('change','Enregistrer l’état','')}</div>
    <h3>Historique</h3>${item.history.map(h=>`<p>${stamp(h.at)} · ${h.status}</p>`).join('')}
    ${action('remove','Effacer cette demande','danger')}</article>`
  scrollTo(0,0)
  $('#back').onclick=()=>run(draw)
  $('#copy').onclick=()=>download(item,'demande-'+id.slice(0,10))
  $('#change').onclick=()=>run(async()=>{
    await api('statut',{id,version:item.version,status:$('#state').value});await readMessage(id);message('État enregistré.')
  })
  $('#remove').onclick=()=>{
    if(confirm('Supprimer définitivement la demande, son historique et ses photos ?'))run(async()=>{
      await api('effacer',{id,version:item.version});await draw();message('Demande supprimée.')
    })
  }
}
function field(key,val,required=false,multi=false){
  const attrs=`name="${key}" ${required?'required':''} maxlength="${['title','accent','artisan','location','name'].includes(key)?75:3500}"`
  return `<label>${labels[key]}${required?' *':''}${multi?`<textarea rows="4" ${attrs}>${e(val)}</textarea>`:`<input type="${key==='email'?'email':['shop','facebook','instagram'].includes(key)?'url':'text'}" ${attrs} value="${e(val)}">`}</label>`
}
const buttons=`<div class="tools"><button class="btn" type="submit">Enregistrer</button>${action('cancel','Annuler')}</div>`
const inputPhoto=(key,label,many=false)=>`<div class="picture" data-key="${key}"><label>${label}<input type="file" accept="image/jpeg,image/png,image/webp" ${many?'multiple':''}></label><div class="photo-list"></div></div>`
function photos(container,urls,multiple=false){
  const holder=$('.photo-list',container), input=$('input',container)
  let items=urls.map(url=>({url,preview:url}))
  const show=()=>{
    holder.innerHTML=items.map((item,i)=>`<div><img alt="Aperçu ${i+1}" src="${e(item.preview)}">${multiple?`<button type="button" aria-label="Retirer la photo ${i+1}">×</button>`:''}</div>`).join('')
    $$('button',holder).forEach((btn,i)=>btn.onclick=()=>{items.splice(i,1);show()})
  }
  show()
  input.onchange=()=>{
    const chosen=Array.from(input.files)
    input.value=''
    if(!chosen.length)return
    run(async()=>{
      if(multiple&&items.length+chosen.length>8)throw Error('Huit photos maximum par création.')
      for(const file of chosen){
        const preview=await photo(file)
        if(!multiple)items=[]
        items.push({preview});show()
      }
    })
  }
  return async()=>{
    if(!items.length)throw Error('Choisissez au moins une photo.')
    for(const item of items)if(!item.url)item.url=(await api('photo',{data:item.preview})).url
    return items.map(x=>x.url)
  }
}
function catalogue(){
  const pieces=tab==='pieces'
  area.innerHTML=`<div class="tools">${action('new',pieces?'Ajouter une création':'Ajouter une prestation','')}${pieces?action('categories','Catégories'):''}</div>
    ${pieces?'<p class="note">Les trois premières pièces mises en avant apparaissent sur la page d’accueil.</p>':''}
    ${data[tab].map((x,i)=>`<button class="line" data-index="${i}"><img src="${e(pieces?x.photos[0]:x.photo)}" alt=""><span><strong>${e(x.title)}</strong><small>${pieces?e(x.category)+(x.featured?' · À la une':''):(x.active?'Visible':'Masquée')}</small></span><b>Modifier</b></button>`).join('')}`
  $('#new').onclick=()=>editor(-1)
  if(pieces)$('#categories').onclick=categories
  $$('.line').forEach(b=>b.onclick=()=>editor(Number(b.dataset.index)))
}
function categories(){
  const copy=structuredClone(data)
  area.innerHTML=`<form class="panel"><h2>Catégories</h2><p>Une catégorie apparaît dans la galerie dès qu’elle contient une pièce.</p><div id="cats"></div><label>Nouvelle catégorie<input name="newcat" maxlength="60"></label>${buttons}</form>`
  const list=$('#cats')
  list.innerHTML=copy.categories.map((cat,i)=>`<label>${e(cat)}<input name="cat${i}" maxlength="60" value="${e(cat)}" ${copy.pieces.some(p=>p.category===cat)?'required':''}></label>`).join('')+'<p class="note">Effacez le nom d’une catégorie vide pour la retirer.</p>'
  $('#cancel').onclick=()=>run(draw)
  $('form',area).onsubmit=ev=>{
    ev.preventDefault()
    const fields=new FormData(ev.target)
    const names=copy.categories.map((cat,i)=>fields.get('cat'+i).trim())
    copy.pieces.forEach(p=>p.category=names[copy.categories.indexOf(p.category)])
    copy.categories=[...new Set([...names,fields.get('newcat').trim()].filter(Boolean))]
    run(()=>save(copy))
  }
}
function editor(i){
  const isPiece=tab==='pieces', obj=data[tab][i]||{id:uid(),active:true,photos:[]}
  const key=isPiece?'featured':'active'
  area.innerHTML=`<form class="panel" id="edit"><h2>${i<0?'Ajouter':'Modifier'} ${isPiece?'une création':'une prestation'}</h2>
    ${field('title',obj.title,true)}
    ${isPiece?`<label>Catégorie *<select name="category" required>${data.categories.map(cat=>`<option ${cat===obj.category?'selected':''}>${e(cat)}</option>`).join('')}</select></label>`:''}
    ${field('description',obj.description,true,true)}
    ${isPiece?field('technique',obj.technique):field('options',obj.options,false,true)+field('info',obj.info,false,true)+field('price',obj.price||'Sur devis')}
    <label class="check"><input type="checkbox" name="${key}" ${obj[key]?'checked':''}> ${isPiece?'Mettre en avant sur l’accueil':'Afficher cette prestation'}</label>
    ${inputPhoto('image',isPiece?'Photos (8 maximum, la première sert de couverture)':'Photographie',isPiece)}
    ${buttons}${i>=0?action('remove','Supprimer','danger'):''}</form>`
  scrollTo(0,0)
  const getPhotos=photos($('.picture'),isPiece?obj.photos:obj.photo?[obj.photo]:[],isPiece)
  $('#cancel').onclick=()=>run(draw)
  if(i>=0)$('#remove').onclick=()=>{
    if(!confirm('Supprimer « '+obj.title+' » du site ?'))return
    const copy=structuredClone(data)
    copy[tab].splice(i,1)
    run(()=>save(copy))
  }
  $('#edit').onsubmit=ev=>{
    ev.preventDefault()
    const values=Object.fromEntries(new FormData(ev.target))
    run(async()=>{
      const copy=structuredClone(data)
      const urls=await getPhotos()
      const next={id:obj.id,...values,[key]:!!values[key],...(isPiece?{photos:urls}:{photo:urls[0]})}
      if(i<0)copy[tab].unshift(next);else copy[tab][i]=next
      await save(copy)
    })
  }
}
function settings(){
  const groups=[
    ['Identité et coordonnées','name artisan location area address zip phone email hours facebook instagram shop'],
    ['Accueil et textes','title accent intro short story approach galleryIntro servicesIntro quoteIntro contactIntro fee'],
    ['Photos et logo','logo hero heroAlt portrait studio'],
    ['Mentions et confidentialité','legal host rights privacyExtra']
  ]
  area.innerHTML=`<form class="panel">${groups.map(([label,keys],i)=>`<details ${!i?'open':''}><summary>${label}</summary>${keys.split(' ').map(k=>['logo','hero','portrait','studio'].includes(k)?inputPhoto(k,labels[k]):field(k,data.site[k],['name','title','phone','email','location','heroAlt'].includes(k),(i===1&&!['title','accent'].includes(k))||i===3)).join('')}</details>`).join('')}${buttons}</form>`
  const getters=$$('.picture').map(el=>[el.dataset.key,photos(el,[data.site[el.dataset.key]])])
  $('#cancel').onclick=()=>run(draw)
  const f=$('form',area)
  f.addEventListener('invalid',ev=>{const box=ev.target.closest('details');if(box)box.open=true},true)
  f.onsubmit=ev=>{
    ev.preventDefault()
    const copy=structuredClone(data)
    Object.assign(copy.site,Object.fromEntries(new FormData(f)))
    run(async()=>{
      for(const [k,fn] of getters)copy.site[k]=(await fn())[0]
      await save(copy)
    })
  }
}
async function backups(){
  const entries=await api('historique')
  area.innerHTML=`<div class="panel"><h2>Exporter mes données</h2><p>La copie de la vitrine inclut les photos ajoutées ici. Gardez aussi le dossier d’origine pour ses images. Le fichier des demandes contient des données privées. Conservez-le dans un endroit protégé.</p><div class="tools">${action('export','Vitrine et photos')}${action('requests','Demandes et photos')}</div>
  <h2>Versions de la vitrine</h2><p>Avant chaque modification, la version précédente est conservée pendant 30 jours. Restaurer une version laisse les demandes intactes.</p>${entries.map(k=>`<button class="line" data-key="${e(k)}"><span>${stamp(+k.split('-')[0])}</span><b>Restaurer</b></button>`).join('')||'<p>Aucune modification pour le moment.</p>'}</div>`
  $('#export').onclick=()=>run(async()=>{
    const images={}
    const paths=new Set(JSON.stringify(data).match(/\/media\/[a-f0-9]{48}/g)||[])
    for(const path of paths)images[path]=(await api('photo?id='+path.slice(7))).data
    download({data,images},'vitrine-'+Date.now())
  })
  $('#requests').onclick=()=>run(async()=>{
    const messages=[]
    for(const {id} of await allRequests())messages.push(await api('message?id='+id))
    download(messages,'demandes-privees-'+Date.now())
  })
  $$('.line').forEach(b=>b.onclick=()=>{
    if(confirm('Restaurer la vitrine à cette date ?'))run(async()=>save(await api('version?id='+b.dataset.key)))
  })
}
async function draw(){
  $$('.tags button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)))
  $('.dashboard h1').textContent=tabs[tab]
  if(tab==='box')await box()
  else if(tab==='site')settings()
  else if(tab==='history')await backups()
  else catalogue()
  window.scrollTo(0,0)
}
if(root){
  root.innerHTML=`<div class="tools"><a class="underline" href="/" target="_blank" rel="noopener">Voir le site</a>${action('disconnect','Déconnexion')}</div><div class="tags">${Object.entries(tabs).map(([k,v])=>`<button data-tab="${k}">${v}</button>`).join('')}</div><div class="dashboard"><h1>Demandes</h1><p id="feedback" aria-live="polite"></p><div id="area"></div></div>`
  area=$('#area');notice=$('#feedback')
  $('#disconnect').onclick=()=>run(async()=>{await api('deconnexion',{});location.replace('/admin')})
  $$('.tags button').forEach(b=>b.onclick=()=>run(async()=>{tab=b.dataset.tab;if(!data)adopt(await api('contenu'));await draw()}))
  run(async()=>{adopt(await api('contenu'));await draw()})
  window.addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()})
}


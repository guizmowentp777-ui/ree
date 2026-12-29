import {$,$$,api,photo,uid,escape} from './common.js'

const burger=$('#burger'), menu=$('#mobile-menu')
function toggle(open){
  burger.setAttribute('aria-expanded',String(open))
  burger.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu')
  menu.hidden=!open
}
burger.onclick=()=>toggle(menu.hidden)
document.addEventListener('keydown',evt=>{
  if(evt.key==='Escape'&&!menu.hidden){toggle(false);burger.focus()}
})
for(const evt of ['click','focusin'])document.addEventListener(evt,event=>{if(!menu.hidden&&!event.target.closest('header'))toggle(false)})
matchMedia('(min-width: 1001px)').addEventListener('change',()=>toggle(false))
function swipe(node,fn){
  let start
  node.addEventListener('touchstart',evt=>{start=evt.touches.length===1?evt.touches[0]:null},{passive:true})
  node.addEventListener('touchend',evt=>{
    if(!start)return
    const end=evt.changedTouches[0], dx=start.clientX-end.clientX, dy=start.clientY-end.clientY
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)fn(Math.sign(dx))
    start=null
  },{passive:true})
}
if($('.controls')){
  const slides=$$('.slide'),dots=$$('.dots button'),arrows=$$('.arrows button')
  let index=0
  function go(i){
    index=(i+slides.length)%slides.length
    slides.forEach((s,j)=>{s.hidden=j!==index;dots[j].setAttribute('aria-pressed',j===index)})
  }
  dots.forEach((d,i)=>d.onclick=()=>go(i))
  arrows.forEach((b,i)=>b.onclick=()=>go(index+(i?1:-1)))
  swipe($('.hero'),dir=>go(index+dir))
}
const detail=$('#detail')
if(detail){
  const grid=$$('.piece')
  const filters=$$('[data-filter]')
  filters.forEach(btn=>btn.onclick=()=>{
    filters.forEach(x=>x.setAttribute('aria-pressed',x===btn))
    grid.forEach(p=>p.hidden=!!btn.dataset.filter&&btn.dataset.filter!==p.dataset.cat)
  })
  function openPiece(card){
    const target=$('.inside',detail)
    target.replaceChildren(document.getElementById('piece-'+card.dataset.id).content.cloneNode(true))
    const thumbs=$$('.thumbs button',detail),main=$('.full',detail)
    if(thumbs.length){
      let current=0
      const go=i=>{
        current=(i+thumbs.length)%thumbs.length
        const src=$('img',thumbs[current])
        main.src=src.src;main.alt=src.alt
        thumbs.forEach((t,k)=>t.setAttribute('aria-pressed',k===current))
      }
      thumbs.forEach((t,i)=>t.onclick=()=>go(i))
      swipe(main,dir=>go(current+dir))
      detail.onkeydown=evt=>{
        if(evt.key==='ArrowRight')go(current+1)
        if(evt.key==='ArrowLeft')go(current-1)
      }
    }else detail.onkeydown=null
    detail.showModal()
    detail.scrollTop=0
  }
  grid.forEach(p=>p.onclick=()=>openPiece(p))
  $('.close',detail).onclick=()=>detail.close()
  detail.onclick=evt=>{if(evt.target===detail)detail.close()}
  detail.onclose=()=>{if(location.hash)history.replaceState(null,'',location.pathname)}
  const start=grid.find(x=>x.dataset.id===location.hash.slice(1))
  if(start)openPiece(start)
}
const form=$('#request')
if(form){
  const key=uid(),files=[],picker=$('#inspiration'),submit=$('[type=submit]',form),error=$('.error',form)
  const date=$('[name=date]',form)
  if(date)date.min=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'})
  const draw=()=>{
    $('#previews').innerHTML=files.map((src,i)=>`<div><img src="${src}" alt="Inspiration ${i+1}"><button type="button" aria-label="Retirer la photo ${i+1}">×</button></div>`).join('')
    $$('#previews button').forEach((btn,i)=>btn.onclick=()=>{files.splice(i,1);draw();error.textContent=''})
  }
  if(picker)picker.onchange=async()=>{
    error.textContent=''
    submit.disabled=picker.disabled=true
    try{
      const selected=Array.from(picker.files)
      if(files.length+selected.length>4)throw Error('Vous pouvez joindre quatre photos au maximum.')
      for(const file of selected)files.push(await photo(file))
    }catch(err){error.textContent=err.message}
    finally{picker.value='';submit.disabled=picker.disabled=false;draw()}
  }
  form.onsubmit=async ev=>{
    ev.preventDefault()
    if(submit.disabled)return
    const payload={...Object.fromEntries(new FormData(form)),kind:form.dataset.kind,key,photos:files}
    error.textContent=''
    const label=submit.innerHTML
    $$('input,textarea,button',form).forEach(n=>n.disabled=true)
    submit.textContent='Envoi en cours…'
    try{
      const {reference}=await api('demandes',payload)
      if(!reference)throw Error('Confirmation manquante. Réessayez sans fermer cette page.')
      form.innerHTML=`<div class="success" tabindex="-1" role="status"><span class="meta">Référence ${escape(reference)}</span><h2>Merci, ${escape(payload.name.trim().split(/\s+/)[0])} !</h2><p>Votre ${payload.kind==='devis'?'demande a bien été enregistrée':'message a bien été enregistré'}. Je vous répondrai à l’adresse ${escape(payload.email)}.</p><a class="btn" href="/">Retour à l’accueil</a></div>`
      $('.success',form).focus()
    }catch(err){
      $$('input,textarea,button',form).forEach(n=>n.disabled=false)
      error.textContent=err.message+' Vos informations restent dans ce formulaire.'
      submit.innerHTML=label
    }
  }
}

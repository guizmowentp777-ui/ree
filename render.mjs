import {routes} from './content.mjs'
const e=x=>String(x??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const icons={
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  pen:'<path d="M16 4l4 4M3 21l5.4-1.6L21 6.8a2 2 0 0 0 0-2.8l-1-1a2 2 0 0 0-2.8 0L4.6 15.6Z M5 15l4 4 M14 21h7"/>',
  menu:'<path d="M3 5.5h18M3 12h18M3 18.5h18"/>',
  x:'<path d="M5 5l14 14m0-14L5 19"/>',prev:'<path d="M14.5 5.5L8 12l6.5 6.5"/>',next:'<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M3 6l9 7 9-7"/>',
  phone:'<path d="M5 3l3-.5 2 5-2.5 2c1 3 4 6 7 7l2-2.5 5 2-.5 3c-.5 2.5-2 3-4 2.5A21 21 0 0 1 2.5 7C2 5 2.5 3 5 3Z"/>',
  ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.3"/><circle fill="currentColor" cx="17.5" cy="6.8" r=".6"/>',
  fb:'<path fill="currentColor" stroke="none" d="M14 22v-9h3.2l.6-3.8H14v-2c0-1.4.4-2 2.1-2H18V2.1c-.6-.1-1.8-.2-3-.2-3.4 0-5.3 2-5.3 5.3v2H6.5V13h3.2v9Z"/>',
  photo:'<path d="M3 8a2 2 0 0 1 2-2h3l1-2h6l1 2h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><circle cx="12" cy="13" r="4"/>',
  cut:'<circle cx="6" cy="6" r="3.3"/><circle cx="6" cy="18" r="3.3"/><path d="m8.6 8.2 12.2 11.5M8.6 15.8 21 4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  stack:'<rect x="6" y="6" width="15" height="15" rx="2"/><path d="M17 3H5a2 2 0 0 0-2 2v12"/>'
}
const icon=n=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[n]}</svg>`
const thread=`<svg class="thread" viewBox="0 0 178 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"><path stroke-dasharray="4 5" d="M3 18h51m68 0h53"/><path d="M55 18c13 0 18-11 24-1s-14 10-10 2c5-9 24-2 26 0 3 3-6 7-6 3 1-4 29-19 29-19L94 23c-3 2-9-1-6-4 8-9 17 2 32-1"/></svg>`
const img=(src,alt,props='loading="lazy"')=>`<img src="${e(src)}" alt="${e(alt)}" ${props}>`
const button=(href,label,k='',i='')=>`<a class="btn ${k}" href="${e(href)}">${i?icon(i):''}${e(label)}</a>`
const nav=[['/','Accueil'],['/creations','Mes créations'],['/prestations','Prestations'],['/atelier','L’atelier'],['/contact','Contact']]
const menu=path=>nav.map(([url,label])=>`<a href="${url}"${path===url?' aria-current="page"':''}>${label}</a>`).join('')
const brand=s=>`<a class="brand" href="/">${img(s.logo,'','width="84" height="52"')}<span>${e(s.name)}</span></a>`
const header=(s,path)=>`<a class="skip" href="#contenu">Aller au contenu</a>
<header><div class="top wrap">${brand(s)}<nav class="wide" aria-label="Navigation principale">${menu(path)}</nav>
<a href="/sur-mesure" class="btn quote" ${path==='/sur-mesure'?'aria-current="page"':''}>${icon('pen')}<span>Demander un devis</span><b>Devis</b></a>
<button id="burger" aria-controls="mobile-menu" aria-expanded="false" aria-label="Ouvrir le menu">${icon('menu')}${icon('x')}</button></div>
<nav id="mobile-menu" aria-label="Navigation mobile" hidden>${menu(path)}${button('/sur-mesure','Demander un devis','','pen')}<a href="tel:${e(s.phone.replaceAll(' ',''))}">${icon('phone')} ${e(s.phone)}</a></nav></header>`
function socials(s){
  return `<div class="socials">${[['facebook','fb','Facebook'],['instagram','ig','Instagram']].map(([key,i,name])=>s[key]?`<a href="${e(s[key])}" aria-label="${name}" rel="noopener noreferrer" target="_blank">${icon(i)}</a>`:'').join('')}${s.shop?`<a class="underline" href="${e(s.shop)}" rel="noopener noreferrer" target="_blank">Boutique</a>`:''}</div>`
}
const coords=s=>`<div class="coords"><a href="tel:${e(s.phone.replaceAll(' ',''))}">${icon('phone')}${e(s.phone)}</a><a href="mailto:${e(s.email)}">${icon('mail')}${e(s.email)}</a><a target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(s.address+', '+s.zip+' '+s.location)}">${icon('pin')}<span>${e(s.address)}<br>${e(s.zip)} ${e(s.location)}</span></a>${s.hours?`<p>${icon('clock')}${e(s.hours)}</p>`:''}</div>`
const footer=(s,path)=>`<footer><div class="wrap"><div class="foot-top"><div>${brand(s)}${socials(s)}</div><nav aria-label="Pied de page">${menu(path)}<a href="/sur-mesure">Demander un devis</a></nav>${coords(s)}</div><div class="smallprint"><span>© ${new Date().getFullYear()} ${e(s.name)}</span><a href="/mentions-legales">Mentions légales</a><a href="/confidentialite">Confidentialité</a></div></div></footer>`
const heading=(label,desc='')=>`<div class="heading"><h1>${e(label)}</h1>${thread}${desc?`<p>${e(desc)}</p>`:''}</div>`
function hero(c){
  let s=c.site
  const slides=[{pic:s.hero,alt:s.heroAlt,first:s.title,last:s.accent,text:s.intro,url:'/creations',action:'Découvrir mes créations'},...c.pieces.filter(p=>p.featured).slice(0,2).map(p=>({pic:p.photos[0],alt:p.title,first:p.title,last:'',text:p.description,url:'/creations#'+p.id,action:'Voir la réalisation'}))]
  return `<section class="hero" aria-label="À la une" aria-roledescription="carrousel">
  ${slides.map((slide,i)=>`<div class="slide ${i?'other':''}" ${i?'hidden':''}>
    ${img(slide.pic,slide.alt,i?'loading="lazy"':'fetchpriority="high"')}
    <div class="wrap"><div class="caption"><div class="eyebrow">${icon('pin')} Couturière à ${e(s.location)}</div>
      ${i?`<h2>${e(slide.first)}</h2>`:`<h1>${e(slide.first)}<em>${e(slide.last)}</em></h1>`}
      <p>${e(slide.text)}</p><div class="actions">${i?button(slide.url,slide.action,'light'):'<a class="btn light" href="/creations">'+icon('cut')+'<span><span class="long-label">Découvrir mes</span><span class="short-label">Mes</span> créations</span></a>'}<a class="underline" href="/contact">Me contacter</a></div>
    </div></div></div>`).join('')}
    ${slides.length>1?`<div class="controls"><div class="wrap"><div class="dots">${slides.map((x,i)=>`<button aria-label="Afficher ${e(x.first)}" aria-pressed="${i===0}"></button>`).join('')}</div>
    <div class="arrows"><button aria-label="Photo précédente">${icon('prev')}</button><button aria-label="Photo suivante">${icon('next')}</button></div></div></div>`:''}
  </section>`
}
const card=p=>`<button class="piece" aria-label="${e(p.title)}" data-id="${p.id}" data-cat="${e(p.category)}" aria-haspopup="dialog"><span class="image">${img(p.photos[0],p.title)}${p.photos.length>1?`<span class="count">${icon('stack')} ${p.photos.length}</span>`:''}</span><span class="meta">${e(p.category)}</span><strong>${e(p.title)}</strong></button>`
const gallery=(c,small=false)=>{
  const pieces=small?c.pieces.filter(p=>p.featured).slice(0,3):c.pieces
  if(!pieces.length)return ''
  return `${!small?`<div class="filters" aria-label="Catégories"><button aria-pressed="true" data-filter="">Tout</button>${c.categories.filter(cat=>pieces.some(p=>p.category===cat)).map(cat=>`<button aria-pressed="false" data-filter="${e(cat)}">${e(cat)}</button>`).join('')}</div>`:''}
    <div class="grid pieces">${pieces.map(card).join('')}</div>
    <dialog id="detail" aria-labelledby="detail-title"><button class="close" aria-label="Fermer">${icon('x')}</button><div class="inside"></div></dialog>
    ${pieces.map(p=>`<template id="piece-${p.id}"><div class="photos">${img(p.photos[0],p.title,'class="full"')}${p.photos.length>1?`<div class="thumbs">${p.photos.map((src,i)=>`<button aria-label="Photo ${i+1}" aria-pressed="${!i}">${img(src,p.title+' · vue '+(i+1),'')}</button>`).join('')}</div>`:''}</div><div class="info"><span class="meta">${e(p.category)}</span><h2 id="detail-title">${e(p.title)}</h2><p>${e(p.description)}</p>${p.technique?`<p><b>Technique</b><br>${e(p.technique)}</p>`:''}${button('/sur-mesure?modele='+p.id,'Demander une pièce similaire','','pen')}</div></template>`).join('')}`
}
function processSteps(){
  return `<section class="wrap section center steps"><h2>De l’idée à la création</h2>${thread}<div class="grid">
  <div>${icon('pen')}<h3>Racontez-moi votre idée</h3><p>Quelques mots, une photo ou un croquis suffisent pour commencer.</p></div>
  <div>${icon('phone')}<h3>Affinons les détails</h3><p>Nous précisons les mesures, le choix du tissu, le prix et le délai.</p></div>
  <div>${icon('cut')}<h3>Place à la couture</h3><p>Après votre accord sur le devis, je coupe et j’assemble votre pièce à l’atelier.</p></div>
  </div>${button('/sur-mesure','Demander un devis','','pen')}</section>`
}
function home(c){
  const s=c.site
  return hero(c)+(c.services.length?`<section class="wrap center section offers"><h2>Mes prestations</h2>${thread}
    <div class="grid">${c.services.map(x=>`<a class="service image" aria-label="${e(x.title)}" href="/prestations#${x.id}">${img(x.photo,x.title)}<span>${e(x.title)}</span></a>`).join('')}</div></section>`:'')+
    `<section class="tint"><div class="wrap section duo intro">${img(s.portrait,s.artisan+' dans son atelier')}<div><span class="meta">L’atelier</span><h2>Une histoire <em>de famille</em></h2><p>${e(s.short)}</p><a class="underline" href="/atelier">Découvrir mon histoire</a></div></div></section>`+
    (c.pieces.some(p=>p.featured)?`<section class="wrap section center"><h2>Quelques créations</h2>${thread}${gallery(c,true)}${button('/creations','Toutes mes créations','outline')}</section>`:'')+
    `<div class="tint">${processSteps()}</div>`
}
function services(c){
  return heading("Mes prestations",c.site.servicesIntro)+`<div class="wrap">${c.services.map((x,i)=>`<article class="duo service-info" id="${x.id}">${img(x.photo,x.title,i?'loading="lazy"':'fetchpriority="high"')}<div><h2>${e(x.title)}</h2><p>${e(x.description)}</p><p>${e(x.options)}</p><p class="note">${e(x.info)}</p><b>${e(x.price||'Sur devis')}</b>${x.id==='vans'?`<p class="note">${e(c.site.fee)}</p>`:''}<div>${button('/sur-mesure?service='+x.id,'Demander un devis','','pen')}</div></div></article>`).join('')}</div>`+processSteps()
}
function about(s){
  return heading('Dans mon atelier')+`<div class="wrap"><article class="duo service-info">${img(s.portrait,s.artisan+' à '+s.location,'')}<div><span class="meta">Mon histoire</span><h2>Du fil entre les générations</h2><p>${e(s.short)}</p><p>${e(s.story)}</p></div></article>
    <article class="duo service-info">${img(s.studio,'Machines à coudre et table de coupe de l’atelier')}<div><span class="meta">${e(s.location)} · ${e(s.area)}</span><h2>La vie de l’atelier</h2><p>${e(s.approach)}</p>${button('/contact','Me contacter','','mail')}</div></article></div>`
}

function form(c,quote,params,enabled){
  const s=c.site, piece=c.pieces.find(p=>p.id===params.get('modele')), service=c.services.find(x=>x.id===params.get('service'))
  const ask=quote?'Demander un devis':'Me contacter'
  const contact=`${coords(s)}${socials(s)}`
  return `<section class="wrap form-layout"><div class="form-intro"><span class="meta">${quote?'Création sur mesure':e(s.name)}</span><h1>${ask}</h1><p>${e(quote?s.quoteIntro:s.contactIntro)}</p>
    ${quote?`${piece?`<div class="model">${img(piece.photos[0],piece.title,'')}<div>Votre inspiration<br><b>${e(piece.title)}</b></div></div>`:''}${s.fee&&c.services.some(x=>x.id==='vans')?`<p class="fee">${e(s.fee)}</p>`:''}<p class="note">L’envoi de ce formulaire ne déclenche ni commande ni paiement.</p>`:contact}</div>
    <div class="paper">${enabled?`<form id="request" data-kind="${quote?'devis':'contact'}" method="post" action="/api/demandes">
      <input type="text" name="website" hidden autocomplete="off" tabindex="-1">
      <p class="note">Les champs marqués d’un * sont obligatoires.</p>
      <fieldset><legend>Vos coordonnées</legend>
        <label>Nom et prénom *<input name="name" autocomplete="name" required minlength="2" maxlength="100"></label>
        <div class="row"><label>Adresse e-mail *<input name="email" type="email" autocomplete="email" required maxlength="200"></label><label>Téléphone<input type="tel" name="phone" autocomplete="tel" maxlength="30"></label></div>
      </fieldset>
      <fieldset><legend>${quote?'Votre projet':'Votre message'}</legend>
        ${quote?`<label>Type de création *<input required list="types" name="type" maxlength="160" placeholder="Choisissez ou précisez votre idée" value="${e(piece?'Modèle · '+piece.title:service?.title)}"></label>
        <datalist id="types">${c.services.map(x=>`<option value="${e(x.title)}"></option>`).join('')}</datalist>`:''}
        <label>${quote?'Description détaillée':'Message'} *<textarea rows="5" name="message" minlength="5" maxlength="4000" required placeholder="${quote?'À quoi servira la pièce ? Qu’aimeriez-vous personnaliser ?':'Comment puis-je vous aider ?'}"></textarea></label>
        ${quote?`<div class="row"><label>Couleurs<input name="colors" maxlength="150"></label><label>Dimensions ou taille<input name="size" maxlength="150"></label></div>
        <div class="row"><label>Budget indicatif (€)<input name="budget" type="number" step="0.01" min="0" max="1000000" inputmode="decimal"></label><label>Date souhaitée<input type="date" name="date" max="2100-12-31"></label></div>
        <label class="picker">${icon('photo')} Ajouter des photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple id="inspiration"></label>
        <p class="note">Jusqu’à 4 photos JPG, PNG ou WebP, 15 Mo par fichier. Évitez les visages et les documents personnels.</p><div id="previews"></div>`:''}
      </fieldset>
      <p class="note">Vos informations sont destinées à l’atelier pour traiter votre demande. <a href="/confidentialite" target="_blank" rel="noopener">Utilisation de vos données et droits</a></p>
      <p class="error" role="alert"></p>
      <button type="submit" class="btn">${icon('mail')} ${quote?'Envoyer ma demande':'Envoyer mon message'}</button>
      <noscript>Activez JavaScript ou contactez l’atelier par e-mail.</noscript>
    </form>`:`<h2>Écrire à l’atelier</h2><p>Le formulaire est momentanément fermé. Envoyez votre message et vos photos directement par e-mail.</p>${button('mailto:'+s.email,'Envoyer un e-mail','','mail')}`}</div></section>`
}
const legal=(s,privacy)=>heading(privacy?'Confidentialité':'Mentions légales')+`<div class="prose">${privacy?`
<h2>Vos demandes</h2><p>${e(s.name)} est responsable du traitement des informations saisies dans les formulaires. Les champs obligatoires sont signalés par un astérisque. Sans ces renseignements, l’atelier ne peut pas répondre par ce canal.</p>
<p>Votre demande de devis et les images jointes sont traitées pour préparer une éventuelle commande à votre initiative. Les questions générales relèvent de l’intérêt légitime de l’atelier à répondre aux messages. Aucune prospection commerciale n’est prévue.</p>
<h2>Accès et conservation</h2><p>Seule la personne habilitée par l’atelier consulte les demandes. Netlify assure l’hébergement et le stockage. Si les alertes par e-mail sont activées, Resend achemine une notification sans vos coordonnées, votre texte ni vos photos. Ces services peuvent traiter des données aux États-Unis. Pour connaître les garanties applicables et en demander une copie, écrivez à l’atelier. <a href="https://www.netlify.com/privacy/">Confidentialité chez Netlify</a>.</p>
<p>Les messages et photos sont supprimés de la boîte de réception douze mois après la dernière mise à jour, lors de la purge quotidienne. Les pièces nécessaires à une commande acceptée peuvent être conservées séparément pendant les durées légales applicables. L’atelier peut effacer une demande avant ce délai.</p>
<h2>Vos droits</h2><p>Vous pouvez demander l’accès à vos données, leur rectification, leur effacement ou la limitation du traitement. Selon la base applicable, vous pouvez également vous opposer au traitement ou demander la portabilité des données. Écrivez à <a href="mailto:${e(s.email)}">${e(s.email)}</a> ou à l’adresse de l’atelier. Vous pouvez saisir la <a href="https://www.cnil.fr/fr/plaintes">CNIL</a>.</p>
<h2>Cookies et sécurité</h2><p>Aucun traceur publicitaire ou outil de mesure d’audience n’est intégré. La connexion à l’espace privé utilise un cookie de session de huit heures. Pour limiter les abus, une empreinte pseudonymisée de l’adresse IP est utilisée temporairement. Les liens externes ne chargent les services concernés qu’après votre clic.</p><p>${e(s.privacyExtra)}</p>`:
`<h2>Éditeur</h2><p>${e(s.name)}<br>${e(s.legal)}</p>${coords(s)}<h2>Hébergement</h2><p>${e(s.host)}</p><h2>Crédits</h2><p>${e(s.rights)}</p><p>Les polices Playfair Display et DM Sans sont distribuées sous licence SIL Open Font License.</p><p>Les demandes envoyées sur ce site ne constituent pas une commande. Les ventes réalisées sur la boutique liée sont soumises aux conditions de celle-ci.</p>`}</div>`
const login=s=>`<main class="login paper">${brand(s)}<h1>Espace privé</h1><form id="login" method="post" action="/api/connexion"><label>Mot de passe<input name="password" type="password" required autocomplete="current-password"></label><p class="error" role="alert"></p><button class="btn" type="submit">Se connecter</button></form></main>`
export function render(c,url,enabled=true,authenticated=false){
  const s=c.site, path=url.pathname.replace(/\/+$/,'')||'/', admin=path==='/admin'
  const main={
    '/':()=>home(c),
    '/creations':()=>heading('Mes créations',s.galleryIntro)+`<section class="wrap collection">${gallery(c)}<div class="center">${button('/sur-mesure','Parler de mon projet','','pen')}</div></section>`,
    '/prestations':()=>services(c),
    '/atelier':()=>about(s),
    '/sur-mesure':()=>form(c,true,url.searchParams,enabled),
    '/contact':()=>form(c,false,url.searchParams,enabled),
    '/mentions-legales':()=>legal(s,false),
    '/confidentialite':()=>legal(s,true)
  }
  const texts=[
    ['Couturière à '+s.location+' '+s.area,s.intro],
    ['Mes créations textiles',s.galleryIntro],['Prestations de couture',s.servicesIntro],
    ['Demander un devis de couture',s.quoteIntro],['L’atelier de '+s.artisan,s.short],['Contacter l’atelier',s.contactIntro],
    ['Mentions légales','Édition, hébergement et crédits du site.'],['Confidentialité','Utilisation et protection de vos informations.']
  ][routes.indexOf(path)] || [admin?'Espace privé':'Page introuvable',s.name]
  const title=texts[0]+' | '+s.name, canonical=url.origin+path
  const schema={'@context':'https://schema.org','@type':'LocalBusiness',name:s.name,url:url.origin+'/',image:new URL(s.hero,url).href,telephone:s.phone,email:s.email,sameAs:[s.facebook,s.instagram].filter(Boolean),address:{'@type':'PostalAddress',streetAddress:s.address,postalCode:s.zip,addressLocality:s.location,addressCountry:'FR'}}
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${e(title)}</title><meta name="description" content="${e(texts[1].slice(0,170))}"><meta name="theme-color" content="#fffaf7"><link rel="icon" href="/assets/fil.svg">
  ${admin||!main[path]?'<meta name="robots" content="noindex,nofollow">':`<link rel="canonical" href="${e(canonical)}"><meta property="og:url" content="${e(canonical)}"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(texts[1])}"><meta property="og:type" content="website"><meta property="og:image" content="${e(schema.image)}"><script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>`}
  <link rel="preload" href="/assets/fonts/PlayfairDisplay_400Regular.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/style.css"><script type="module" src="/assets/${admin?'admin':'site'}.js"></script></head>
  <body${admin?' class="backoffice"':''}>${admin?(authenticated?`<main class="wrap" id="admin"><p>Ouverture de l’atelier…</p></main>`:login(s)):
   header(s,path)+`<main id="contenu">${main[path]?main[path]():heading('Page introuvable')+'<div class="center section">'+button('/','Retour à l’accueil')+'</div>'}</main>`+footer(s,path)}
  </body></html>`
}

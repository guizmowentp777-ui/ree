// Génère un aperçu autonome, séparé du répertoire que Netlify publie.
import {readFile,writeFile,readdir} from 'node:fs/promises'
import {initial,routes} from '../server/content.mjs'
import {render} from '../server/render.mjs'
const read=path=>readFile(path,'utf8')
const url=async(path,mime)=>'data:'+mime+';base64,'+(await readFile(path)).toString('base64')
const assets={'/assets/logo.png':await url('assets/logo.png','image/png')}
for(const file of await readdir('assets/photos'))assets['/assets/photos/'+file]=await url('assets/photos/'+file,'image/webp')
let style=await read('assets/style.css')
for(const file of await readdir('assets/fonts'))if(file.endsWith('woff2'))style=style.replaceAll('url(fonts/'+file+')','url('+await url('assets/fonts/'+file,'font/woff2')+')')
style=style.replace('url(chevron.svg)','url('+await url('assets/chevron.svg','image/svg+xml')+')')
const common=(await read('assets/common.js')).replaceAll('export ','')
const client=(await read('assets/site.js')).replace(/^import .*$/m,'')
  .replace('const {reference}=await api(\'demandes\',payload)',"throw Error('Aperçu hors ligne. Aucun envoi à l’atelier.')")
  .replace('const start=grid.find(x=>x.dataset.id===location.hash.slice(1))','const start=grid.find(x=>x.dataset.id===target.hash.slice(1))')
  .replace('history.replaceState(null,\'\',location.pathname)',"history.replaceState(null,'','#/creations')")
const pages={}
for(const path of [...routes,...initial.pieces.map(x=>'/sur-mesure?modele='+x.id),...initial.services.map(x=>'/sur-mesure?service='+x.id)]){
  const html=render(initial,new URL(path,'https://atelier.invalid'))
  pages[path]=html.split('<body>')[1].split('</body>')[0].replaceAll('href="/','href="#/').replaceAll('target="_blank" rel="noopener"','rel="noopener"').replace(/action="\/api\/demandes"/g,'action="#"').replace('id="request"','id="request" onsubmit="return false"').replace('Les champs marqués','Aperçu hors ligne. Aucun envoi possible. Les champs marqués')
}
const script=`const pages=${JSON.stringify(pages)},images=${JSON.stringify(assets)}
const target=new URL(location.hash.slice(1)||'/', 'https://atelier.invalid')
let page=pages[target.pathname+target.search]||pages[target.pathname]||pages['/']
document.body.innerHTML=page.replace(/src="(\\/assets\\/[^"]+)"/g,(_,src)=>'src="'+images[src]+'"')
window.addEventListener('hashchange',()=>{if(location.hash==='#contenu')document.getElementById('contenu').scrollIntoView();else location.reload()})
history.scrollRestoration='manual'
if(target.hash)setTimeout(()=>document.getElementById(target.hash.slice(1))?.scrollIntoView(),60)
${common}
${client}`
new Function(script)
await writeFile('APERCU.html',`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Ô Fil d’Art Mony · Aperçu hors ligne</title><style>${style}</style></head><body><script>${script.replaceAll('</script','<\\/script')}</script></body></html>`)

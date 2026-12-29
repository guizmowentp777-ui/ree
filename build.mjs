import {cp,mkdir,writeFile,access} from 'node:fs/promises'
import {initial,routes,allPhotos} from './server/content.mjs'
import {render} from './server/render.mjs'
import {cleanContent} from './server/data.mjs'
import {config} from './netlify/functions/atelier.mjs'
const data=cleanContent(initial)
for(const src of allPhotos(data))await access('.'+src)
await mkdir('dist',{recursive:true})
await cp('assets','dist/assets',{recursive:true})
for(const path of routes){
  const html=render(data,new URL(path,'https://localhost'))
  if(!config.path.includes(path)||!html.includes('<h1>'))throw Error('Page à vérifier '+path)
}
await writeFile('dist/404.html',render(data,new URL('https://localhost/404')))
console.log('Pages vérifiées. Assets copiés dans dist. Le rendu HTML et les formulaires utilisent la fonction atelier.')

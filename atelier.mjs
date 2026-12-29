import {app} from '../../server/app.mjs'
import {store} from '../../server/data.mjs'
export default (request,context)=>app(request,store(),context.ip)
export const config={
  path:['/','/creations','/creations/','/prestations','/prestations/','/atelier','/atelier/',
        '/sur-mesure','/sur-mesure/','/contact','/contact/','/mentions-legales','/mentions-legales/',
        '/confidentialite','/confidentialite/','/admin','/admin/','/api/:action','/media/:id','/sitemap.xml','/robots.txt']
}

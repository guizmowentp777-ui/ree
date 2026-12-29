// Développement uniquement. Ni alertes ni connexion au stockage de production.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {sandbox} from './support.mjs'
import {app} from '../server/app.mjs'
delete process.env.RESEND_API_KEY
const {db}=await sandbox('.local')
const port=Number(process.env.PORT||process.argv.find((arg,i)=>process.argv[i-1]==='--port')||4173)
const types={'.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml','.txt':'text/plain'}
const server=createServer(async (req,res)=>{
  try{
    const origin=req.headers.origin||''
    const host=req.headers['x-forwarded-host']||req.headers.host
    const base=origin&&new URL(origin).host===host?origin:'http://'+host
    const url=new URL(req.url,base)
    if(url.pathname.startsWith('/assets/')){
      if(!/^\/assets\/[a-zA-Z0-9_/-]+\.[a-z0-9]+$/.test(url.pathname))throw Error()
      const bytes=await readFile('dist'+url.pathname)
      res.writeHead(200,{'Content-Type':types[extname(url.pathname)]||'application/octet-stream','Cache-Control':'no-store'})
      return res.end(bytes)
    }
    const chunks=[]
    for await(const b of req)chunks.push(b)
    const request=new Request(url,{method:req.method,headers:req.headers,body:chunks.length?Buffer.concat(chunks):undefined})
    const response=await app(request,db,'127.0.0.1',true)
    res.writeHead(response.status,Object.fromEntries(response.headers))
    res.end(Buffer.from(await response.arrayBuffer()))
  }catch{res.writeHead(404);res.end('Introuvable')}
})
server.listen(port,process.env.HOST||'127.0.0.1',()=>console.log('Atelier local sur le port '+port))

export const $=(q,node=document)=>node.querySelector(q)
export const $$=(q,node=document)=>Array.from(node.querySelectorAll(q))
export const escape=x=>String(x??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]))
export const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('')
export async function api(endpoint,data){
  let r,body
  try{
    r=await fetch('/api/'+endpoint,{method:data?'POST':'GET',headers:{'Content-Type':'application/json','X-Atelier':'1'},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(35000)})
    body=await r.json()
  }catch{throw Error('Réponse non reçue. Vérifiez la connexion puis réessayez sans quitter cette page.')}
  if(!r.ok)throw Error(body.error||'Impossible de terminer cette action.')
  return body
}
export async function photo(file){
  if(!file||!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>15*1024*1024)
    throw Error('Choisissez une image JPG, PNG ou WebP de moins de 15 Mo.')
  const img=new Image(), url=URL.createObjectURL(file)
  try{
    img.src=url
    await img.decode()
    if(!img.naturalWidth||img.naturalWidth*img.naturalHeight>56000000)throw Error()
    const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d')
    for(let edge of [1550,1250,960,760]){
      const factor=Math.min(1,edge/Math.max(img.naturalWidth,img.naturalHeight))
      canvas.width=Math.max(1,Math.round(img.naturalWidth*factor))
      canvas.height=Math.max(1,Math.round(img.naturalHeight*factor))
      ctx.fillStyle='#fff'
      ctx.fillRect(0,0,canvas.width,canvas.height)
      ctx.drawImage(img,0,0,canvas.width,canvas.height)
      const data=canvas.toDataURL('image/jpeg',.84)
      if(data.length<840000&&data.startsWith('data:image/jpeg;base64,'))return data
    }
    throw Error()
  }catch{throw Error('Une image ne peut pas être traitée. Essayez un fichier JPG plus petit.')}
  finally{URL.revokeObjectURL(url)}
}

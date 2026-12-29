import {BlobsServer} from '@netlify/blobs/server'
import {getStore} from '@netlify/blobs'
import {randomBytes} from 'node:crypto'
export async function sandbox(directory){
  const token=randomBytes(32).toString('hex')
  const server=new BlobsServer({directory,token})
  const {address}=await server.start()
  const db=getStore({name:'atelier-v1',siteID:'atelier-local',apiURL:address,token,consistency:'strong'})
  return {db,server}
}

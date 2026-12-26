import {getServerSession} from 'next-auth/next'
import {options} from './auth/[...nextauth]'
import {run} from '../../lib/service'
export const config={api:{bodyParser:{sizeLimit:'8mb'},responseLimit:false}}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json')||req.headers.origin!==process.env.NEXTAUTH_URL)return res.status(403).json({error:'Access denied'})
 try{
 const session=await getServerSession(req,res,options)
 res.json({result:await run(session?.user?.id,req.body)})
 }catch(e){
 if(!e.public)console.error(e.name,e.code)
 res.status(e.public?(e.message==='Access denied'?403:400):500).json({error:e.public?e.message:'Could not save or load data. Please retry.'})
 }
}
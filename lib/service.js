const {randomUUID}=require('node:crypto')
const {q,org,transaction,local}=require('./db')
const {check,required,validatePostForm,flagReason}=require('./rules')
const {register}=require('./account')
async function savePhoto(data){
 if(!data)return null
 const msg='Photo must be a JPG or PNG file up to 5 MB'
 check(typeof data==='string'&&/^data:image\/(jpeg|png);base64,/.test(data),msg)
 const bytes=Buffer.from(data.split(',')[1],'base64')
 check(bytes.length<=5242880&&bytes.length>12&&bytes.toString('hex',0,8).startsWith(data.startsWith('data:image/png')?'89504e470d0a1a0a':'ffd8ff'),msg)
 let clean
 try{
 const image=require('sharp')(bytes,{limitInputPixels:24000000,failOn:'error'})
 clean='data:image/jpeg;base64,'+(await image.rotate().resize({width:1600,height:1600,fit:'inside',withoutEnlargement:true}).jpeg({quality:86}).toBuffer()).toString('base64')
 }catch{check(false,msg)}
 if(process.env.CLOUDINARY_URL){
 const result=await require('cloudinary').v2.uploader.upload(clean,{folder:'lostlens',resource_type:'image',allowed_formats:['jpg','png']})
 return result.secure_url
 }
 check(local,'Configure image storage first')
 return clean
}
async function run(id,d){
 check(d&&typeof d==="object","Invalid request")
 const a=d.action
 if(a==='register'){await register(d);return 'Registration successful'}
 const [u]=await q('SELECT id,name,role,verification FROM ll_users WHERE org=$1 AND id=$2 AND active=1',org,id||'')
 check(u,'Access denied')
 const admin=u.role==='Admin'
 if(a==='read'){
 const posts=await q("SELECT * FROM ll_posts WHERE org=$1 AND status!='Deleted' AND ($2=1 OR author=$3 OR (kind='Found' AND status='Open')) ORDER BY created DESC",org,+admin,id)
 const claims=await q("SELECT c.*,p.category,p.building,p.room,p.day FROM ll_claims c JOIN ll_posts p ON c.post=p.id WHERE c.org=$1 AND ($2=1 OR claimant=$3) ORDER BY c.created DESC",org,+admin,id)
 if(!admin)claims.forEach(c=>delete c.flag)
 const users=admin?await q('SELECT id,name,email,role,verification,active FROM ll_users WHERE org=$1 ORDER BY name',org):[]
 return {u,posts,claims,users}
 }
 if(a==='post'){
 validatePostForm(d,u)
 const photo=await savePhoto(d.photo)
 await q("INSERT INTO ll_posts VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'Open')",randomUUID(),org,id,d.kind,d.building.trim(),d.room.trim(),d.day,d.approx||null,d.category,d.description.trim(),photo,Date.now())
 return 'Your '+d.kind.toLowerCase()+' item has been posted'
 }
 const lock=local?'':' FOR UPDATE'
 if(a==='claim'){
 required(d,{target:'Item',proof:'Identifying detail',message:'Message'})
 return transaction(async sql=>{
 await sql('SELECT id FROM ll_users WHERE org=$1 AND id=$2'+lock,org,id)
 const [p]=await sql("SELECT * FROM ll_posts WHERE org=$1 AND id=$2 AND kind='Found' AND status='Open'"+lock,org,d.target)
 check(p&&p.author!==id,'Item unavailable')
 const history=await sql('SELECT post,status,created FROM ll_claims WHERE org=$1 AND claimant=$2',org,id)
 check(!history.some(c=>c.post===p.id&&['Approved','Pending'].includes(c.status)),'You already have an active claim')
 const now=Date.now()
 await sql("INSERT INTO ll_claims VALUES($1,$2,$3,$4,$5,$6,$7,$8,'Pending')",randomUUID(),org,p.id,id,d.proof,d.message,now,flagReason(history,now))
 return 'Your claim has been submitted'
 })
 }
 check(admin,'Access denied')
 required(d,{target:'Record'})
 const t=d.target
 if(['verify','deny','deactivate'].includes(a)){
 const result=a==='deactivate'?await q("UPDATE ll_users SET active=0 WHERE org=$1 AND id=$2 AND role!='Admin' RETURNING id",org,t):
 await q("UPDATE ll_users SET verification=$3 WHERE org=$1 AND id=$2 AND role='Staff' RETURNING id",org,t,a==='verify'?'Verified':'Rejected')
 check(result.length,'Account unavailable')
 return 'Account updated'
 }
 return transaction(async sql=>{
 if(['close','delete'].includes(a)){
 const rows=await sql("UPDATE ll_posts SET status=$3 WHERE org=$1 AND id=$2 AND status IN ('Open','Closed') RETURNING id",org,t,a==='close'?'Closed':'Deleted')
 check(rows.length,'Resolve the approved claim first')
 await sql("UPDATE ll_claims SET status='Rejected' WHERE post=$1 AND status='Pending'",t)
 return 'Report updated'
 }
 check(['approve','reject','collect'].includes(a),'Invalid action')
 const [c]=await sql('SELECT post FROM ll_claims WHERE id=$1 AND org=$2',t,org)
 check(c,'Claim unavailable')
 const [p]=await sql('SELECT status FROM ll_posts WHERE id=$1 AND org=$2'+lock,c.post,org)
 check(p.status===(a==='collect'?'Reserved':'Open'),'Item unavailable')
 const rows=await sql('UPDATE ll_claims SET status=$1 WHERE id=$2 AND status=$3 RETURNING id',{approve:'Approved',reject:'Rejected',collect:'Collected'}[a],t,a==='collect'?'Approved':'Pending')
 check(rows.length,'Claim already reviewed')
 if(a!=='reject'){
 await sql('UPDATE ll_posts SET status=$1 WHERE id=$2',a==='collect'?'Closed':'Reserved',c.post)
 await sql("UPDATE ll_claims SET status='Rejected' WHERE post=$1 AND status='Pending'",c.post)
 }
 return 'Claim updated'
 })
}
module.exports={run,savePhoto}
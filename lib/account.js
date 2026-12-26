const {randomBytes,scrypt,timingSafeEqual,randomUUID}=require('node:crypto')
const derive=require('node:util').promisify(scrypt)
const {registration,check}=require('./rules')
const {org,q}=require('./db')
async function register(d){
 registration(d)
 const salt=randomBytes(16).toString('hex')
 const hash=salt+':'+(await derive(d.password,salt,64)).toString('hex')
 const rows=await q("INSERT INTO ll_users(id,org,name,email,digest,role,verification) VALUES($1,$2,$3,$4,$5,$6,'Pending') ON CONFLICT(org,email) DO NOTHING RETURNING id",randomUUID(),org,d.name.trim(),d.email.toLowerCase(),hash,d.role)
 check(rows.length,'This email is already registered')
}
async function login({email,password}){
 if(typeof email!=='string'||typeof password!=='string'||password.length>1000)return null
 const [u]=await q('SELECT * FROM ll_users WHERE org=$1 AND email=$2 AND active=1',org,email.trim().toLowerCase())
 const [salt,hash]=(u?.digest||'missing:').split(':')
 const key=await derive(password,salt,64)
 return u&&timingSafeEqual(key,Buffer.from(hash,'hex'))?{id:u.id,name:u.name}:null
}
module.exports={register,login}
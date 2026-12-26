const fs=require('node:fs')
const {randomBytes}=require('node:crypto')
const {q,local}=require('./lib/db')
if(!local) throw Error('Local setup only')
if(!fs.existsSync('.env.local'))fs.writeFileSync('.env.local','NEXTAUTH_URL=http://127.0.0.1:3210\nNEXTAUTH_SECRET='+randomBytes(36).toString('hex')+'\n',{mode:0o600,flag:'wx'})
if(process.argv[2]){
 if(!process.env.LL_FILE)throw Error('Specify LL_FILE explicitly for local promotion')
 q("UPDATE ll_users SET role='Admin' WHERE org='UCP' AND email=$1 RETURNING id",process.argv[2].toLowerCase()).then(r=>console.log(r.length?'Local admin enabled':'No such user'))
}
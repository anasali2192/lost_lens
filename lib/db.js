const fs=require('node:fs'),path=require('node:path')
const local=!process.env.DATABASE_URL
const org='UCP'
const state=globalThis.llState??={}
async function connect(){
 if(state.db)return state.db
 if(local){
 const {DatabaseSync}=require('node:sqlite')
 state.db=new DatabaseSync(process.env.LL_FILE||'development.sqlite')
 state.db.exec(fs.readFileSync(path.join(process.cwd(),'migrations/001.sql'),'utf8'))
 }else state.db=(await import('postgres')).default(process.env.DATABASE_URL,{prepare:false,max:4})
 return state.db
}
function make(db){
 return async(sql,...args)=>{
 if(!local)return db.unsafe(sql,args)
 const values=[]
 const stmt=db.prepare(sql.replace(/\$(\d+)/g,(_,n)=>{values.push(args[n-1]);return '?'}))
 return stmt.all(...values)
 }}
async function q(...a){return make(await connect())(...a)}
async function transaction(fn){
 const db=await connect()
 if(!local)return db.begin(tx=>fn(make(tx)))
 // Local writes contain only synchronous SQLite work and microtasks.
 db.exec('BEGIN IMMEDIATE')
 try{const out=await fn(make(db));db.exec('COMMIT');return out}
 catch(e){db.exec('ROLLBACK');throw e}
}
module.exports={org,local,q,transaction}
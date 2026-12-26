import {useState,useEffect} from 'react'
import {signIn,signOut,getSession} from 'next-auth/react'
import {categories} from '../lib/rules'
async function api(action,fields={}){
 const r=await fetch('/api/lens',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...fields,action})})
 const j=await r.json()
 if(!r.ok)throw Error(j.error||'Request failed')
 return j.result
}
function Field({name,label,type='text',choices,optional=false}){
 return <label>{label}{choices?<select name={name}>{choices.map(c=><option key={c} value={c}>{c==='Staff'?'Teacher/Staff':c||'All'}</option>)}</select>:type==='area'?<textarea name={name} maxLength={1000}/>:<input name={name} type={type} accept={type==='file'?'image/png,image/jpeg':undefined}/>}</label>
}
function fields(f){return Object.fromEntries(new FormData(f))}
export default function Home(){
 const [s,set]=useState(null),[page,P]=useState('Login'),[msg,M]=useState(''),[busy,B]=useState(false),[filter,F]=useState({}),[search,S]=useState(''),[target,T]=useState(null)
 const {u,posts=[],claims=[],users=[]}=s||{},admin=u?.role==='Admin'
 function go(p){P(p);M('');F({});S('');window.scrollTo(0,0)}
 async function refresh(first=false){const data=await api('read');set(data);if(first)go(data.u.role==='Admin'?'Manage':'Browse')}
 useEffect(()=>{getSession().then(v=>v&&refresh(true)).catch(e=>M(e.message))},[])
 async function act(fn){if(busy)return;B(true);M('');try{await fn()}catch(e){M(e.message);window.scrollTo(0,0)}finally{B(false)}}
 function form(fn){return e=>{e.preventDefault();const d=fields(e.currentTarget);act(()=>fn(d))}}
 async function submit(action,d,next){
 const message=await api(action,d)
 if(action!=='register')await refresh()
 go(next);M(message)
 }
 const btn=(action,id,label)=><button disabled={busy} onClick={()=>{if(action!=='delete'||window.confirm('Are you sure?'))act(()=>submit(action,{target:id},page))}}>{label}</button>
 const matches=(...values)=>values.join(' ').toLowerCase().includes(search.toLowerCase())
 const visible=posts.filter(p=>page==='My posts'?p.author===u.id:page==='Manage'?matches(p.description,p.category,p.building,p.room):p.kind==='Found'&&p.status==='Open'&&['building','room','category'].every(k=>!filter[k]||p[k].toLowerCase()===filter[k].trim().toLowerCase())&&(!filter.from||p.day>=filter.from)&&(!filter.to||p.day<=filter.to))
 const reg=page==='Register'
 return <main><header><strong className="logo">LostLens</strong>{u?<div className="rowline">{u.name} · {u.role}<button onClick={()=>signOut({callbackUrl:location.origin})}>Log out</button></div>:<small>University of Central Punjab</small>}</header>
 {u&&<nav>{(admin?['Manage','Staff verification','Browse']:['Browse','Report lost','Report found','My posts','My claims']).map(p=><button key={p} className={page===p?'primary':''} onClick={()=>go(p)}>{p}</button>)}</nav>}
 {msg&&<div role="status" className="notice">{msg}</div>}
 {!u?<section className="auth"><div><span className="eyebrow">UCP / Campus lost &amp; found</span>
 <svg viewBox="0 0 180 125" fill="none" stroke="#b7edcc" strokeWidth="4"><path d="M25 109V50a34 34 0 0168 0v59zM46 18Q60 -6 73 18M38 96V69h42v27zM46 78h26"/><circle cx="119" cy="53" r="33"/><path d="M142 77l31 33M107 53l9 9 17-19"/></svg>
 <h1>Find what you left behind.</h1><p>Report a missing item, browse campus finds and follow your claim in one place.</p></div>
 <form key={page} noValidate onSubmit={form(async d=>{if(reg)return submit('register',d,'Login')
 const r=await signIn('credentials',{...d,redirect:false});if(!r?.ok)throw Error('Invalid email or password');await refresh(true)})}>
 <h2>{reg?'Create account':'Welcome back'}</h2><p>{reg?'Join with your university email.':'Sign in to your campus account.'}</p>
 {reg&&<Field name="name" label="Full Name"/>}<Field name="email" label="University Email" type="email"/><Field name="password" label="Password" type="password"/>
 {reg&&<><Field name="confirm" label="Confirm Password" type="password"/><Field name="role" label="Role" choices={['Student','Staff']}/></>}
 <button disabled={busy} className="primary">{reg?'Register':'Login'}</button><button type="button" onClick={()=>go(reg?'Login':'Register')}>{reg?'Back to login':'Create an account'}</button></form></section>:
 <><h1>{page==='Browse'?'Browse found items':page==='Manage'?'Manage campus activity':page}</h1>
 {page==='Browse'&&<form className="sheet" style={{maxWidth:'100%'}} onSubmit={form(d=>F(d))}><div className="filters"><Field name="building" label="Building"/><Field name="room" label="Room"/><Field name="from" label="From" type="date"/><Field name="to" label="To" type="date"/><Field name="category" label="Category" choices={['',...categories]}/></div><div className="rowline"><button className="primary">Apply filters</button><button type="reset" onClick={()=>F({})}>Clear Filters</button></div></form>}
 {page.startsWith('Report')&&<form key={page} className="sheet" onSubmit={form(async d=>{
 if(d.photo.size>5242880)throw Error('Photo must be a JPG or PNG file up to 5 MB')
 d.photo=d.photo.size?await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(d.photo)}):null
 await submit('post',{...d,kind:page==='Report lost'?'Lost':'Found'},'My posts')
 })}><div className="two"><Field name="building" label="Building"/><Field name="room" label="Room"/><Field name="day" label="Date" type="date"/><Field name="approx" label={page==='Report lost'?'Approximate time (optional)':'Approximate time'} type="time"/></div>
 <Field name="category" label="Category" choices={categories}/><Field name="description" label="Description" type="area"/><Field name="photo" label={'Photo · JPG or PNG up to 5 MB'+(page==='Report lost'?' (optional)':'')} type="file"/><button className="primary" disabled={busy}>Post item</button></form>}
 {page==='Claim'&&<form className="sheet" onSubmit={form(d=>submit('claim',{...d,target:target.id},'My claims'))}><h2>{target.category} · {target.building} / {target.room}</h2><Field name="proof" label="What detail identifies your item?" type="area"/><Field name="message" label="Message for the office"/><button className="primary" disabled={busy}>Submit claim</button></form>}
 {page==='Manage'&&<input placeholder="Search users, claims and reports" value={search} onChange={e=>S(e.target.value)}/>}
 {['Manage','My claims'].includes(page)&&<><h2>Claims</h2>{!claims.length&&<p>No claims yet</p>}{[...claims].sort((a,b)=>Number(!!b.flag)-Number(!!a.flag)).filter(c=>matches(c.proof,c.message,c.category,c.status,users.find(x=>x.id===c.claimant)?.name)).map(c=><article key={c.id}><b>{c.category} · {c.building} / {c.room} · {c.day}</b> <span className="badge2">{c.status}</span>{c.flag&&<div className="notice">Flagged · {c.flag}</div>}<p>{users.find(x=>x.id===c.claimant)?.name} {c.proof} — {c.message}</p>{admin&&<div className="rowline">{c.status==='Pending'?<>{btn('approve',c.id,'Approve')}{btn('reject',c.id,'Reject')}</>:c.status==='Approved'&&btn('collect',c.id,'Mark collected')}</div>}</article>)}</>}
 {admin&&['Manage','Staff verification'].includes(page)&&<><h2>{page==='Manage'?'Accounts':'Pending accounts'}</h2>{users.filter(x=>page==='Manage'?matches(x.email,x.name,x.role):x.role==='Staff'&&x.verification==='Pending').map(x=><article key={x.id}><b>{x.name} · {x.role}</b><p>{x.email} {x.role==='Staff'&&x.verification}</p><div className="rowline">{x.role==='Staff'&&x.verification==='Pending'&&<>{btn('verify',x.id,'Verify')}{btn('deny',x.id,'Reject')}</>}{x.role!=='Admin'&&(x.active?btn('deactivate',x.id,'Deactivate'):'Inactive')}</div></article>)}</>}
 {['Manage','Browse','My posts'].includes(page)&&<>{page==='Manage'&&<h2>Reports</h2>}{!visible.length&&<p className="mt-4">No items found</p>}<section className="grid">{visible.map(p=><article key={p.id}>{p.photo&&<img src={p.photo} alt={p.category}/>}<small>{p.kind} · {p.day}</small><h2>{p.category}</h2><span className="badge2">{p.status}</span><p>{p.building} / {p.room} · {p.approx}<br/>{p.description}</p>
 {page==='Browse'&&!admin&&p.author!==u.id&&<button className="primary" onClick={()=>{T(p);go('Claim')}}>Claim</button>}
 {page==='Manage'&&<div className="rowline">{btn('close',p.id,'Close')}{btn('delete',p.id,'Delete')}</div>}</article>)}</section></>}
 </>}</main>
}
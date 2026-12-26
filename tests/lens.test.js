process.env.LL_FILE=':memory:'
delete process.env.DATABASE_URL
delete process.env.CLOUDINARY_URL
const {run,savePhoto}=require('../lib/service')
const {q}=require('../lib/db')
const {login}=require('../lib/account')
const {flagReason,validateEmail,validatePostForm}=require('../lib/rules')
const make=(n,role='Student')=>({action:'register',name:n,email:n+'@ucp.edu.pk',password:'Example123!',confirm:'Example123!',role})
const post={action:'post',kind:'Found',day:'2026-01-01',approx:'10:00',building:'A',room:'1',category:'Bag',description:'Blue',photo:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='}
test.each([['a@ucp.edu.pk',true],['',false],['a@',false],['a b@ucp.edu.pk',false],['x@other.edu',false]])('email %s',(s,r)=>expect(validateEmail(s)).toBe(r))
test.each([[2,0,false],[3,0,true],[0,2,true],[0,0,false]])('prior claims %i rejected %i',(a,b,r)=>expect(!!flagReason([...Array(a).fill({created:10}),...Array(b).fill({status:'Rejected',created:-90000000})],11)).toBe(r))
test.each([{day:'2999-01-01'},{room:''},{photo:''},{approx:''}])('bad post %j',x=>expect(()=>validatePostForm({...post,...x},{})).toThrow())
test('optional lost photo',()=>validatePostForm({...post,kind:'Lost',photo:null},{}))
test('GIF rejected',()=>expect(savePhoto('data:image/gif;base64,a')).rejects.toThrow())
test('oversized image',()=>expect(savePhoto('data:image/png;base64,'+'A'.repeat(7200000))).rejects.toThrow())
test('no self promotion',()=>expect(run(null,make('rogue','Admin'))).rejects.toThrow())
test('accounts, permission checks, review, reservation and collection',async()=>{
 for(const n of ['student','staff','admin','other'])await run(null,make(n,n==='staff'?'Staff':'Student'))
 const ids=Object.fromEntries((await q('SELECT name,id FROM ll_users')).map(x=>[x.name,x.id]))
 const {student,staff,admin,other}=ids
 await q("UPDATE ll_users SET role='Admin' WHERE id=$1",admin)
 expect((await login(make('student'))).id).toBe(student)
 expect(await login({...make('student'),password:'incorrect'})).toBeNull()
 await expect(run(null,make('student'))).rejects.toThrow('already registered')
 await expect(run(staff,post)).rejects.toThrow('verified')
 await expect(run(student,{action:'verify',target:staff})).rejects.toThrow('Access denied')
 await run(admin,{action:'verify',target:staff})
 await run(staff,post)
 const read=id=>run(id,{action:'read'})
 const target=(await read(student)).posts[0].id
 const claim={action:'claim',target,proof:'initials',message:'check tag'}
 await run(student,claim)
 await expect(run(student,claim)).rejects.toThrow('active claim')
 await run(other,claim)
 const cid=(await read(student)).claims[0].id
 await run(admin,{action:'approve',target:cid})
 expect((await read(other)).claims[0].status).toBe('Rejected')
 await expect(run(other,claim)).rejects.toThrow('unavailable')
 await run(admin,{action:'collect',target:cid})
 expect((await read(student)).claims[0].status).toBe('Collected')
 await run(admin,{action:'deactivate',target:student})
 await expect(read(student)).rejects.toThrow('Access denied')
})
const categories=['Bag','Laptop','Phone','Bottle','Book','Other']
function check(ok,msg){if(!ok) throw Object.assign(new Error(msg),{public:true})}
function required(d,fields){
 for(const [k,label] of Object.entries(fields)){
 check(typeof d[k]==='string'&&d[k].trim(),label+' is required')
 check(k==='photo'||d[k].length<=1000,label+' is too long')
 }}
function validateEmail(s){return typeof s==='string'&&s.length<=254&&/^[a-z0-9_+.-]+@(?:[a-z0-9-]+\.)*ucp\.edu\.pk$/i.test(s)&&!s.includes('..')&&!s.startsWith('.')&&!s.includes('.@')}
function registration(d){
 required(d,{name:'Full Name',email:'University Email',password:'Password',confirm:'Confirm Password',role:'Role'})
 check(validateEmail(d.email),'Enter a valid university email address')
 check(d.password.length>=8,'Password must be at least 8 characters')
 check(d.password===d.confirm,'Passwords do not match')
 check(['Student','Staff'].includes(d.role),'Invalid role')
}
function validatePostForm(d,u){
 check(['Lost','Found'].includes(d.kind),'Invalid report type')
 if(d.kind==='Found'&&u.role==='Staff')check(u.verification==='Verified',u.verification==='Rejected'?'Your account was not verified':'Your account must be verified by the admin')
 required(d,{building:'Building',room:'Room',day:'Date',category:'Category',description:'Description',...(d.kind==='Found'?{approx:'Time',photo:'Photo'}:{})})
 check(categories.includes(d.category),'Invalid category')
 check(/^\d{4}-\d\d-\d\d$/.test(d.day)&&!isNaN(Date.parse(d.day))&&new Date(d.day).toISOString().startsWith(d.day)&&d.day<=new Date(Date.now()+18000000).toISOString().slice(0,10),'Enter a valid date up to today')
 check(!d.approx||/^([01]\d|2[0-3]):[0-5]\d$/.test(d.approx),'Invalid time')
}
function flagReason(history,now){
 const reasons=[]
 if(history.filter(c=>Number(c.created)>now-86400000).length>=3)reasons.push('More than 3 claims in 24 hours')
 if(history.filter(c=>c.status==='Rejected').length>=2)reasons.push('At least 2 earlier rejections')
 return reasons.join(' / ')
}
module.exports={categories,check,required,registration,validateEmail,validatePostForm,flagReason}
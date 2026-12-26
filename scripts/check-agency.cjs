// Local route tests. All storage and outbound mail calls use in-memory fixtures.
const assert=require("node:assert/strict")
const fs=require("node:fs")
const ts=require("typescript")
const cache=new Map()
const env={ADMIN_PASSWORD:require("node:crypto").randomUUID(),NHOST_ADMIN_SECRET:"fixture",SMTP_HOST:"mock.invalid",SMTP_PORT:"587",SMTP_USER:"test",SMTP_PASS:"test",SMTP_FROM:"test@example.invalid"}
let session,delivery,record,accepted=false
const mocks={
 "server-only":{},
 "next/headers":{cookies:async()=>({get:()=>session})},
 "nodemailer":{createTransport:()=>({sendMail:async mail=>{delivery=mail;return {accepted:[mail.to]}}})},
 "@/lib/nhost":{adminRequest:async(q,v)=>{
   if(q.includes("InsertMessage")){record=v;return {insert_contact_messages_one:{id:"test"}}}
   if(q.includes("GetProjectByToken"))return {projects:[{id:"sample",title:"Test"}]}
   if(q.includes("GetNdaAcceptance"))return {nda_acceptances:accepted?[{id:"ok"}]:[]}
   if(q.includes("GetProjectMessages"))return {project_messages:[]}
   if(q.includes("GetBlogs"))return {blog_posts:[{published:false},{published:true}]}
   if(q.includes("GetPortfolios"))return {portfolio_projects:[]}
   throw Error("Unexpected fixture operation")
 }}
}
function load(name){
 if(mocks[name])return mocks[name]
 if(!name.startsWith("@/"))return require(name)
 if(cache.has(name))return cache.get(name)
 const path=name.replace("@/","src/")+(name==="@/constants"?"/index":"")+".ts"
 const module={exports:{}}
 const code=ts.transpileModule(fs.readFileSync(path,"utf8"),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText
 new Function("module","exports","require","process",code)(module,module.exports,load,{env})
 cache.set(name,module.exports)
 return module.exports
}
const api=p=>load("@/app/api/"+p+"/route")
const post=body=>new Request("http://localhost/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})
async function run(){
 for(const name of ["messages","nda","projects","projects/[id]","projects/[id]/messages"]){
  assert.equal((await api(name).GET(null,{params:Promise.resolve({id:"test"})})).status,401,name)
 }
 for(const name of ["projects","portfolio","blog","upload","setup"]){
  assert.equal((await api(name).POST(post({}))).status,401,name)
 }
 assert.equal((await (await api("blog").GET()).json()).length,1)
 assert.deepEqual(await (await api("portfolio").GET()).json(),[])
 const auth=api("admin-login")
 const login=await auth.POST(post({password:env.ADMIN_PASSWORD}))
 assert.equal(login.status,200)
 session=login.cookies.get("meg_admin_session")
 assert.ok(await load("@/lib/admin-auth").isAdminRequest())
 assert.equal((await (await api("blog").GET()).json()).length,2)
 session=undefined
 assert.equal((await api("messages").POST(post({}))).status,400)
 const form={name:"Test",email:"client@example.invalid",subject:"SEO",message:"Test"}
 assert.equal((await api("messages").POST(post(form))).status,201)
 assert.equal(delivery.to,load("@/constants").siteConfig.email)
 assert.equal(delivery.replyTo,form.email)
 assert.equal(record.subject,form.subject)
 delete env.NHOST_ADMIN_SECRET
 delete env.SMTP_HOST
 assert.equal((await api("messages").POST(post(form))).status,503)
 const params={params:Promise.resolve({token:"test"})}
 for(const state of [false,true]){
  accepted=state
  for(const name of ["track/[token]","track/[token]/messages"]){
    assert.equal((await api(name).GET(null,params)).status,state?200:403)
  }
 }
 console.log("PASS: admin session, route permissions, publication, portfolio, form, mail, tracking and NDA")
}
run().catch(error=>{console.error(error);process.exitCode=1})



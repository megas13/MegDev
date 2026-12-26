import nodemailer from "nodemailer"
import {siteConfig} from "@/constants"
import {isAdminRequest,unauthorized} from "@/lib/admin-auth"
import {adminRequest} from "@/lib/nhost"
import {GET_MESSAGES, INSERT_MESSAGE} from "@/lib/nhost-graphql"
import {limited} from "@/lib/request-limit"

export async function GET(){
  if(!await isAdminRequest())return unauthorized()
  try{
    const data=await adminRequest(GET_MESSAGES)
    return Response.json(data.contact_messages,{headers:{"Cache-Control":"private, no-store"}})
  }catch{return Response.json({error:"Mesajlar alınamadı."},{status:503})}
}

export async function POST(req:Request){
  if(limited(req,"contact",6))return Response.json({error:"Lütfen biraz bekleyin."},{status:429})
  if(!req.headers.get("content-type")?.startsWith("application/json"))return new Response(null,{status:415})
  const body=await req.json().catch(()=>null)
  const clean=(key:string)=>typeof body?.[key]==="string"?body[key].trim() as string:""
  const name=clean("name"),email=clean("email"),phone=clean("phone"),subject=clean("subject"),message=clean("message")
  if(!name||!subject||!message||name.length>120||subject.length>180||message.length>5000||phone.length>40||
     email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||/[\r\n]/.test(subject+name+phone+email)){
    return Response.json({error:"Form alanlarını kontrol edin."},{status:400})
  }
  let saved=false,notified=false
  if(process.env.NHOST_ADMIN_SECRET){
    try{
      const data=await adminRequest(INSERT_MESSAGE,{name,email,phone:phone||null,subject,message})
      saved=Boolean(data.insert_contact_messages_one?.id)
    }catch{console.error("Contact database write failed")}
  }
  const {SMTP_HOST,SMTP_PORT,SMTP_FROM,SMTP_USER,SMTP_PASS}=process.env
  if(SMTP_HOST&&SMTP_PORT&&SMTP_FROM&&SMTP_USER&&SMTP_PASS){
    try{
      const smtp=nodemailer.createTransport({host:SMTP_HOST,port:Number(SMTP_PORT),secure:Number(SMTP_PORT)===465,
        auth:{user:SMTP_USER,pass:SMTP_PASS},connectionTimeout:7000,socketTimeout:10000})
      const result=await smtp.sendMail({from:SMTP_FROM,to:siteConfig.email,replyTo:email,subject:"MegDev · "+subject,
        text:[name,email,phone,"",message].join("\n")})
      notified=result.accepted.length>0
    }catch{console.error("Contact notification failed")}
  }
  if(!saved&&!notified)return Response.json({error:"Mesaj iletilemedi."},{status:503})
  return Response.json({ok:true},{status:201})
}

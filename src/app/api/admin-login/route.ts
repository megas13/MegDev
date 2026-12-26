import { NextResponse } from "next/server"
import { ADMIN_COOKIE, adminSessionValue, sessionSeconds, unauthorized } from "@/lib/admin-auth"
import { limited } from "@/lib/request-limit"
export async function POST(req:Request){
  if(!process.env.ADMIN_PASSWORD)return Response.json({error:"Yönetici girişi yapılandırılmadı."},{status:503})
  if(limited(req,"login",8))return Response.json({error:"Bir dakika sonra tekrar deneyin."},{status:429})
  const body=await req.json().catch(()=>null)
  if(body?.password!==process.env.ADMIN_PASSWORD)return unauthorized()
  const response=NextResponse.json({success:true})
  response.cookies.set(ADMIN_COOKIE,adminSessionValue(),{httpOnly:true,sameSite:"strict",secure:process.env.NODE_ENV==="production",path:"/",maxAge:sessionSeconds})
  return response
}

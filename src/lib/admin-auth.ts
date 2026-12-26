import "server-only"
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"

export const ADMIN_COOKIE = "meg_admin_session"
export const sessionSeconds = 12 * 60 * 60

function signature(payload:string) {
  const password = process.env.ADMIN_PASSWORD
  const secret = process.env.ADMIN_SESSION_SECRET || password
  if (!password || !secret) return null
  return createHmac("sha256",secret).update(JSON.stringify(["meg-admin",password,payload])).digest("base64url")
}

export function adminSessionValue() {
  const payload = [Date.now()+sessionSeconds*1000,randomUUID()].join(".")
  const mac = signature(payload)
  if (!mac) throw new Error("Admin not configured")
  return payload+"."+mac
}

export async function isAdminRequest(){
  const value=(await cookies()).get(ADMIN_COOKIE)?.value
  if (!value) return false
  const [expiry,id,mac,...rest]=value.split(".")
  if (!id || !mac || rest.length || !Number.isSafeInteger(Number(expiry)) || Number(expiry)<=Date.now()) return false
  const expected=signature(expiry+"."+id)
  if(!expected)return false
  const actual=Buffer.from(mac)
  return actual.length===expected.length && timingSafeEqual(actual,Buffer.from(expected))
}

export function unauthorized(){
  return Response.json({error:"Yönetici oturumu gerekli."},{status:401,headers:{"Cache-Control":"no-store"}})
}

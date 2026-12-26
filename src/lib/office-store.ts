import "server-only"
import { cookies } from "next/headers"
import { createHash, randomBytes, randomInt } from "node:crypto"
import nodemailer from "nodemailer"
import { siteConfig } from "@/constants"
import { isAdminRequest } from "./admin-auth"
import type { Entry, Fields, Project } from "./office"

export function fail(message: string, status = 400): never {
  throw Object.assign(new Error(message), { http: status })
}
export function result(error: unknown) {
  const e = error as Error & { http?: number }
  if (!e.http) console.error("Office service unavailable")
  return Response.json(
    { error: e.http ? e.message : "İşlem şu anda tamamlanamadı." },
    { status: e.http || 503 },
  )
}
// Encode values separately. SQL identifiers and fragments are fixed by the server.
export function val(x: string) {
  return (
    "convert_from(decode('" +
    Buffer.from(x).toString("base64") +
    "','base64'),'UTF8')"
  )
}
export const json = (x: unknown) => val(JSON.stringify(x)) + "::jsonb"
export const table = "public.meg_office"
export async function sql(query: string): Promise<string[][]> {
  const secret = process.env.NHOST_ADMIN_SECRET
  if (!secret) fail("Veritabanı bağlantısı hazır değil.", 503)
  const res = await fetch(
    "https://vkzrwkdgjqrsfhxwlxdy.hasura.eu-central-1.nhost.run/v2/query",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-hasura-admin-secret": secret,
      },
      body: JSON.stringify({
        type: "run_sql",
        args: { source: "default", sql: query },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    },
  )
  const body = await res.json()
  if (!res.ok || !body.result_type) {
    if (body.internal?.error?.status_code === "23505")
      fail("Bu kayıt zaten var. Lütfen seçiminizi değiştirin.", 409)
    throw Error("Database failed")
  }
  return body.result?.slice(1) || []
}
export async function rows<T = Entry>(query: string): Promise<T[]> {
  return (await sql("SELECT row_to_json(r) FROM (" + query + ") r")).map((r) =>
    JSON.parse(r[0]),
  )
}
export function uuid(id: string) {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  )
    fail("Geçersiz kayıt.")
  return val(id) + "::uuid"
}
export async function save(kind: string, data: Fields, project?: string) {
  const a = await sql(
    "INSERT INTO " +
      table +
      "(kind,data,project) VALUES(" +
      val(kind) +
      "," +
      json(data) +
      "," +
      (project ? uuid(project) : "null") +
      ") RETURNING id",
  )
  return a[0][0]
}
export async function read(kind: string, id: string) {
  const [r] = await rows(
    "SELECT * FROM " +
      table +
      " WHERE kind=" +
      val(kind) +
      " AND id=" +
      uuid(id),
  )
  if (!r) fail("Kayıt bulunamadı.", 404)
  return r
}
export async function mail(
  subject: string,
  text: string,
  to = process.env.NOTIFY_EMAIL || siteConfig.email,
  template?: { html: string; replyTo: string },
) {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_PORT, SMTP_FROM } = process.env
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !SMTP_FROM || !to) return false
  try {
    const transport = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 5500,
      socketTimeout: 9000,
    })
    const sent = await transport.sendMail({
      from: SMTP_FROM,
      to,
      subject: "MegDev · " + subject,
      text,
      ...(template && {
        html: template.html,
        replyTo: { name: "", address: template.replyTo },
      }),
    })
    return Boolean(sent.accepted.length)
  } catch {
    return false
  }
}
const hash = (s: string) => createHash("sha256").update(s).digest("hex")
const cookieName = "meg_customer"
export const emailOK = (s: string) =>
  /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(s) && s.length <= 254
export async function session() {
  const value = (await cookies()).get(cookieName)?.value
  if (!value) return ""
  const [row] = await sql(
    "SELECT data->>'email' FROM " +
      table +
      " WHERE kind='session' AND data->>'key'=" +
      val(hash(value)) +
      " AND stamp>now()-interval '12 hours'",
  )
  return row?.[0] || ""
}
export async function login(action: string, email: string, code: string) {
  const jar = await cookies()
  if (action === "logout") {
    await sql(
      "DELETE FROM " +
        table +
        " WHERE kind='session' AND data->>'key'=" +
        val(hash(jar.get(cookieName)?.value || "")),
    )
    jar.delete(cookieName)
    return { ok: true }
  }
  if (!emailOK(email)) fail("Geçerli bir e-posta adresi yazın.")
  const key = val(hash(email))
  if (action === "code") {
    const pin = String(randomInt(100000, 1000000))
    const digest = hash(
      process.env.NHOST_ADMIN_SECRET + "|" + email + "|" + pin,
    )
    const inserted = await sql(
      "INSERT INTO " +
        table +
        "(kind,data) SELECT 'code'," +
        json({ key: hash(email), digest, tries: "0" }) +
        " WHERE EXISTS(SELECT 1 FROM public.projects WHERE lower(trim(customer_email))=" +
        val(email) +
        ") ON CONFLICT (kind,(data->>'key')) WHERE data ? 'key' DO UPDATE SET data=excluded.data,stamp=now() WHERE meg_office.stamp<now()-interval '1 minute' RETURNING id",
    )
    if (
      inserted.length &&
      !(await mail(
        "Giriş kodunuz",
        "Tek kullanımlık kodunuz " +
          pin +
          ". Kod 10 dakika geçerlidir. Kodu kimseyle paylaşmayın.",
        email,
      ))
    )
      fail("Kod gönderilemedi. Lütfen daha sonra tekrar deneyin.", 503)
    return { ok: true }
  }
  const digest = hash(process.env.NHOST_ADMIN_SECRET + "|" + email + "|" + code)
  const hit = await sql(
    "UPDATE " +
      table +
      " SET data=CASE WHEN data->>'digest'=" +
      val(digest) +
      " THEN data-'digest' ELSE data||jsonb_build_object('tries',(data->>'tries')::int+1) END WHERE kind='code' AND data->>'key'=" +
      key +
      " AND data ? 'digest' AND stamp>now()-interval '10 minutes' AND (data->>'tries')::int<5 RETURNING data ? 'digest'",
  )
  if (!hit.length || !["f", "false"].includes(String(hit[0][0])))
    fail("Kod geçersiz veya süresi doldu.", 401)
  const token = randomBytes(32).toString("hex")
  await save("session", { key: hash(token), email })
  jar.set(cookieName, token, {
    maxAge: 43200,
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  })
  return { ok: true }
}
export async function authorize(project: string) {
  if (await isAdminRequest()) return true
  const email = await session()
  if (!email) fail("Lütfen giriş yapın.", 401)
  const hit = await sql(
    "SELECT 1 FROM public.projects p JOIN public.nda_acceptances n ON n.project_id=p.id WHERE p.id=" +
      uuid(project) +
      " AND lower(trim(p.customer_email))=" +
      val(email),
  )
  if (!hit.length) fail("Proje erişimi yok veya sözleşme bekliyor.", 403)
  return false
}
export async function projects(email: string) {
  const data = await rows<Project & { description: string }>(
    "SELECT p.id,p.title,p.status,p.description,p.token,exists(SELECT 1 FROM public.nda_acceptances n WHERE n.project_id=p.id) AS accepted FROM public.projects p " +
      (email ? "WHERE lower(trim(p.customer_email))=" + val(email) : "") +
      " ORDER BY p.created_at DESC",
  )
  return data.map(({ description, ...p }) => {
    let progress = 0
    try {
      const steps = JSON.parse(description).roadmap
      if (steps?.length)
        progress = Math.round(
          steps.reduce(
            (n: number, s: { progress: string }) =>
              n + Math.min(100, Math.max(0, parseInt(s.progress) || 0)),
            0,
          ) / steps.length,
        )
    } catch {}
    return { ...p, progress: email && !p.accepted ? 0 : progress }
  })
}

import { isAdminRequest } from "@/lib/admin-auth"
import { limited } from "@/lib/request-limit"
import {
  authorize,
  emailOK,
  fail,
  json,
  login,
  mail,
  projects,
  read,
  result,
  rows,
  save,
  session,
  sql,
  table,
  uuid,
  val,
} from "@/lib/office-store"
import {
  bookingStates,
  estimate,
  packages,
  slots,
  stages,
  ticketStates,
  type Fields,
} from "@/lib/office"
import { catalog } from "@/components/agency/catalog"
import { adminRequest } from "@/lib/nhost"
import { CREATE_QUOTE } from "@/lib/nhost-graphql"
import { quoteNumber, quoteToken } from "@/lib/quotes"
import { createHash } from "node:crypto"

const editable = [
  "task",
  "person",
  "ledger",
  "renew",
  "story",
  "file",
  "ticket",
  "lead",
  "booking",
]
async function rates(): Promise<Fields> {
  return (
    (await rows("SELECT data FROM " + table + " WHERE kind='rates'"))[0]
      ?.data || {}
  )
}
export async function GET() {
  try {
    const [prices, stories, taken] = await Promise.all([
      rates(),
      rows(
        "SELECT * FROM " +
          table +
          " WHERE kind='story' AND data->>'published'='yes' ORDER BY stamp DESC",
      ),
      sql(
        "SELECT data->>'slot' FROM " +
          table +
          " WHERE kind='booking' AND data->>'status'<>'İptal' AND data->>'slot'>=current_date::text",
      ),
    ])
    return Response.json(
      {
        prices,
        stories,
        available: slots().filter((x) => !taken.some((y) => y[0] === x)),
      },
      { headers: { "Cache-Control": "no-store" } },
    )
  } catch (e) {
    return result(e)
  }
}

export async function POST(req: Request) {
  try {
    if (
      !req.headers.get("content-type")?.startsWith("application/json") ||
      Number(req.headers.get("content-length")) > 40000
    )
      fail("Geçersiz istek.")
    const input = await req.json().catch(() => null)
    const field = (k: string, max = 200) =>
      typeof input?.[k] === "string"
        ? String(input[k]).trim().slice(0, max)
        : ""
    const action = field("action"),
      kind = field("kind"),
      id = field("id"),
      project = field("project"),
      email = field("email", 254).toLowerCase()
    if (limited(req, "office", 150)) fail("Lütfen biraz bekleyin.", 429)
    if (["code", "verify", "logout"].includes(action)) {
      if (limited(req, "login", 10)) fail("Lütfen biraz bekleyin.", 429)
      return Response.json(await login(action, email, field("code", 10)))
    }
    if (action === "visit") {
      const visitor = field("visitor")
      if (!/^[0-9a-f-]{36}$/.test(visitor)) fail("Geçersiz ziyaret.")
      const key = createHash("sha256").update(visitor).digest("hex")
      await sql(
        "INSERT INTO " +
          table +
          "(kind,data) VALUES('visit'," +
          json({ key }) +
          ") ON CONFLICT DO NOTHING",
      )
      return Response.json({ ok: true })
    }
    if (action === "lead" || action === "booking") {
      if (limited(req, "lead", 5)) fail("Lütfen biraz bekleyin.", 429)
      const d: Fields = {
        name: field("name", 100),
        email,
        phone: field("phone", 40),
        note: field("note", 1500),
      }
      if (!emailOK(email) || !d.name || /[\r\n]/.test(d.name + d.phone))
        fail("İletişim bilgilerinizi kontrol edin.")
      if (action === "booking") {
        d.slot = field("slot")
        if (!slots().includes(d.slot)) fail("Geçerli bir saat seçin.")
        d.status = bookingStates[0]
      } else {
        const service = catalog.find((s) => s.slug === field("service"))
        const level = field("level"),
          extras: string[] = Array.isArray(input.extras)
            ? Array.from(new Set<string>(input.extras.map(String)))
            : []
        if (
          !service ||
          !packages[Number(level)] ||
          !/^\d$/.test(level) ||
          extras.some(
            (x) => !/^\d+$/.test(x) || !service.features[Number(x)],
          ) ||
          !field("industry") ||
          !field("budget") ||
          !field("deadline")
        )
          fail("Proje detaylarını tamamlayın.")
        const total = estimate(await rates(), service.slug, level, extras)
        Object.assign(d, {
          status: stages[0],
          industry: field("industry"),
          budget: field("budget"),
          deadline: field("deadline"),
          service: service.title,
          package: packages[Number(level)].name,
          features: extras.map((i) => service.features[Number(i)]).join(", "),
          amount: total ? String(total) : "",
        })
      }
      await save(action, d)
      const notified = await mail(
        action === "booking" ? "Ön görüşme talebi" : "Proje talebi",
        [
          d.name,
          email,
          d.phone,
          d.slot,
          d.service,
          d.package,
          d.features,
          d.industry,
          d.budget,
          d.deadline,
          d.note,
          "https://megdev.com.tr/admin/office",
        ]
          .filter(Boolean)
          .join("\n"),
      )
      return Response.json({ ok: true, notified })
    }
    if (action === "account") {
      const user = await session()
      if (!user) return Response.json({ signed: false })
      const list = await projects(user)
      const ids = list.filter((p) => p.accepted).map((p) => uuid(p.id))
      const entries = ids.length
        ? await rows(
            "SELECT * FROM " +
              table +
              " WHERE project IN (" +
              ids.join(",") +
              ") AND (kind IN ('file','renew','ticket') OR (kind='ledger' AND data->>'type' IN ('Tahsilat','Proje bedeli'))) ORDER BY stamp DESC",
          )
        : []
      return Response.json({ signed: true, projects: list, entries })
    }
    if (action === "ticket") {
      if (limited(req, "ticket", 10)) fail("Biraz bekleyin.", 429)
      await authorize(project)
      const text = field("text", 2000),
        type = field("type")
      if (!text || !["Revizyon", "Destek"].includes(type)) fail("Talebi yazın.")
      await save("ticket", { text, type, status: ticketStates[0] }, project)
      const notified = await mail(
        "Yeni müşteri talebi",
        type + "\n" + text + "\nhttps://megdev.com.tr/admin/office",
      )
      return Response.json({ ok: true, notified })
    }
    if (!(await isAdminRequest())) fail("Yönetici girişi gerekli.", 401)
    if (action === "dashboard") {
      const [list, entries, visits, prices, portfolio] = await Promise.all([
        projects(""),
        rows(
          "SELECT * FROM " +
            table +
            " WHERE kind IN ('task','person','ledger','renew','story','file','ticket','lead','booking') ORDER BY stamp DESC",
        ),
        sql(
          "SELECT count(*) FROM " +
            table +
            " WHERE kind='visit' AND stamp>=now()-interval '30 days'",
        ),
        rates(),
        rows(
          "SELECT id,title FROM public.portfolio_projects ORDER BY created_at DESC",
        ),
      ])
      return Response.json({
        projects: list,
        entries,
        visits: Number(visits[0][0]),
        prices,
        portfolio,
      })
    }
    if (action === "prices") {
      const prices: Fields = {}
      for (const s of catalog)
        for (const k of [
          ...packages.map((_, i) => s.slug + "." + i),
          ...s.features.map((_, i) => s.slug + ".extra." + i),
        ]) {
          const value = String(input.prices?.[k] ?? "").trim()
          if (!value) continue
          if (!/^\d{1,9}(\.\d{1,2})?$/.test(value) || Number(value) <= 0)
            fail("Fiyatları kontrol edin.")
          prices[k] = value
        }
      await sql(
        "INSERT INTO " +
          table +
          "(kind,data) VALUES('rates'," +
          json({ ...prices, key: "current" }) +
          ") ON CONFLICT(kind,(data->>'key')) WHERE data ? 'key' DO UPDATE SET data=excluded.data",
      )
      return Response.json({ ok: true })
    }
    if (!editable.includes(kind)) fail("İşlem geçersiz.")
    if (action === "remove") {
      await sql(
        "DELETE FROM " +
          table +
          " WHERE kind=" +
          val(kind) +
          " AND id=" +
          uuid(id),
      )
      return Response.json({ ok: true })
    }
    if (action === "pdf" && kind === "lead") {
      const { data: d } = await read("lead", id)
      const amount = Number(field("amount"))
      if (!(amount > 0 && amount < 1e10)) fail("Teklif tutarını girin.")
      const object = {
        token: quoteToken(),
        quote_number: quoteNumber(),
        customer_name: d.name,
        customer_email: d.email,
        customer_phone: d.phone || null,
        status: "draft",
        currency: "TRY",
        items: [
          {
            description: [d.service, d.package, d.features]
              .filter(Boolean)
              .join(" · "),
            quantity: 1,
            unit_price: amount,
          },
        ],
        discount_type: "percentage",
        discount_value: 0,
        tax_rate: 0,
        valid_until: new Date(Date.now() + 14 * 86400000)
          .toISOString()
          .slice(0, 10),
        subtotal: amount,
        discount_total: 0,
        tax_total: 0,
        total: amount,
      }
      const quote = (await adminRequest(CREATE_QUOTE, { object }))
        .insert_quotes_one
      await sql(
        "UPDATE " +
          table +
          " SET data=data||" +
          json({ pdf: quote.token }) +
          " WHERE id=" +
          uuid(id),
      )
      return Response.json({ ok: true })
    }
    if (action === "state") {
      const entry = await read(kind, id)
      const status = field("status")
      const choices: Record<string, string[]> = {
        lead: stages,
        booking: bookingStates,
        ticket: ticketStates,
        task: ticketStates,
      }
      if (!choices[kind]?.includes(status)) fail("Durumu kontrol edin.")
      const change: Fields = { status }
      if (kind === "ticket") change.reply = field("reply", 1500)
      if (kind === "lead") change.memo = field("memo", 1000)
      await sql(
        "UPDATE " +
          table +
          " SET data=data||" +
          json(change) +
          " WHERE id=" +
          uuid(id),
      )
      let notified = true
      if (
        kind === "booking" &&
        status !== entry.data.status &&
        ["Onaylandı", "İptal"].includes(status)
      )
        notified = await mail(
          "Görüşme güncellemesi",
          entry.data.slot + " (Türkiye saati) · " + status,
          entry.data.email,
        )
      if (kind === "ticket" && entry.project) {
        const [user] = await sql(
          "SELECT customer_email FROM public.projects WHERE id=" +
            uuid(entry.project),
        )
        if (user?.[0] && emailOK(user[0]))
          notified = await mail(
            "Talebiniz güncellendi",
            "Yeni durum: " + status + "\nhttps://megdev.com.tr/musteri",
            user[0],
          )
      }
      return Response.json({ ok: true, notified })
    }
    if (action !== "add") fail("İşlem geçersiz.")
    const data: Fields = {}
    const required = (key: string) => {
      const v = field(key, 500)
      if (!v) fail("Eksik alan var.")
      data[key] = v
    }
    if (kind === "lead") {
      required("name")
      required("service")
      if (!emailOK(email)) fail("E-postayı kontrol edin.")
      Object.assign(data, {
        email,
        phone: field("phone"),
        note: field("note", 500),
        status: stages[0],
        manual: "yes",
      })
    } else if (kind === "story") {
      required("title")
      required("outcome")
      data.quote = field("quote", 800)
      data.author = field("author")
      data.portfolio = field("portfolio")
      if (data.portfolio) uuid(data.portfolio)
      if (data.quote && !data.author) fail("Yorum sahibini ekleyin.")
      for (const k of ["before", "after", "mobile"]) {
        const url = field(k, 1000)
        if (
          url &&
          !/^https:\/\/[^\s]+$/i.test(url) &&
          !/^\/api\/upload\/[\w-]+$/.test(url)
        )
          fail("HTTPS görsel bağlantısı kullanın.")
        data[k] = url
      }
      if (Boolean(data.before) !== Boolean(data.after))
        fail("Önce ve sonra görsellerini birlikte ekleyin.")
      data.published = field("published") === "yes" ? "yes" : "no"
    } else if (kind === "person") {
      required("name")
      required("role")
    } else if (kind === "task") {
      required("title")
      required("owner")
      data.status = ticketStates[0]
      data.date = field("date")
    } else if (kind === "ledger") {
      required("type")
      required("title")
      required("amount")
      if (
        !["Proje bedeli", "Tahsilat", "Gider"].includes(data.type) ||
        !/^\d{1,10}(\.\d{1,2})?$/.test(data.amount) ||
        Number(data.amount) <= 0
      )
        fail("Tutarı kontrol edin.")
      if (!project && data.type !== "Gider") fail("Proje seçin.")
    } else if (kind === "renew") {
      required("title")
      required("date")
      required("type")
      if (
        !project ||
        !/^\d{4}-\d\d-\d\d$/.test(data.date) ||
        !Number.isFinite(Date.parse(data.date))
      )
        fail("Proje ve tarih seçin.")
    } else fail("Kayıt türü geçersiz.")
    if (id && kind === "story")
      await sql(
        "UPDATE " +
          table +
          " SET data=" +
          json(data) +
          " WHERE kind='story' AND id=" +
          uuid(id),
      )
    else await save(kind, data, project || undefined)
    return Response.json({ ok: true })
  } catch (e) {
    return result(e)
  }
}

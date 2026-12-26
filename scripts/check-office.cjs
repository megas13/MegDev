// Isolated integration tests: npm install --no-save @electric-sql/pglite
const { PGlite } = require("@electric-sql/pglite")
const ts = require("typescript"),
  fs = require("node:fs"),
  assert = require("node:assert/strict")
const db = new PGlite(),
  jar = new Map(),
  cache = {}
let lastMail,
  admin = false,
  pin
const env = {
  NHOST_ADMIN_SECRET: "localtest",
  SMTP_USER: "fixture",
  SMTP_PASS: "fixture",
  SMTP_HOST: "fixture",
  SMTP_FROM: "example@example.org",
  CRON_SECRET: "fixture",
}
const mocks = {
  "server-only": {},
  "next/headers": {
    cookies: async () => ({
      get: (k) => ({ value: jar.get(k) }),
      set: (k, v) => jar.set(k, v),
      delete: (k) => jar.delete(k),
    }),
  },
  "@/lib/admin-auth": { isAdminRequest: async () => admin },
  "@/lib/nhost": {
    adminRequest: async (q, v) => ({ insert_quotes_one: v.object }),
  },
  nodemailer: {
    createTransport: () => ({
      sendMail: async (m) => {
        lastMail = m
        if (m.text.includes("kodunuz")) pin = m.text.match(/\d{6}/)[0]
        return { accepted: [m.to] }
      },
    }),
  },
}
async function mockFetch(url, o) {
  assert.match(url, /hasura.*v2\/query/)
  const { sql } = JSON.parse(o.body).args
  try {
    const r = await db.query(sql, [], { rowMode: "array" })
    return Response.json({
      result_type: "TuplesOk",
      result: [
        [],
        ...r.rows.map((row) =>
          row.map((x) =>
            typeof x === "object" ? JSON.stringify(x) : String(x),
          ),
        ),
      ],
    })
  } catch (e) {
    if (e.code !== "23505") console.log(e.message)
    return Response.json(
      { internal: { error: { status_code: e.code } } },
      { status: 400 },
    )
  }
}
function load(k) {
  if (k.startsWith("./")) k = "@/lib/" + k.slice(2)
  if (mocks[k]) return mocks[k]
  if (!k.startsWith("@/")) return require(k)
  if (cache[k]) return cache[k]
  const src = fs.readFileSync(
    k.replace("@/", "src/") + (k === "@/constants" ? "/index" : "") + ".ts",
    "utf8",
  )
  const output = ts.transpileModule(src, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
    },
  }).outputText
  const mod = { exports: {} }
  new Function("module", "exports", "require", "process", "fetch", output)(
    mod,
    mod.exports,
    load,
    { env },
    mockFetch,
  )
  return (cache[k] = mod.exports)
}
async function main() {
  await db.exec(
    "create table projects(id uuid primary key default gen_random_uuid(),title text,status text,description text,customer_email text,token text,created_at timestamptz);create table nda_acceptances(project_id uuid);create table portfolio_projects(id uuid,title text,created_at timestamptz);" +
      fs.readFileSync("scripts/office.sql", "utf8"),
  )
  const api = load("@/app/api/office/route"),
    files = load("@/app/api/office/files/route")
  const request = async (action, body = {}, status = 200) => {
    const r = await api.POST(
      new Request("http://localhost/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...body }),
      }),
    )
    const out = await r.json()
    assert.equal(r.status, status, action + " " + JSON.stringify(out))
    return out
  }
  const email = "local@example.org",
    service = "kurumsal-web-sitesi"
  const project = (
    await db.query(
      "insert into projects(customer_email,description) values($1,$2) returning id",
      [
        email,
        JSON.stringify({ roadmap: [{ progress: "80%" }, { progress: "40%" }] }),
      ],
    )
  ).rows[0].id
  const other = (
    await db.query(
      "insert into projects(customer_email) values('other@example.org') returning id",
    )
  ).rows[0].id
  await request("dashboard", {}, 401)
  await request("prices", {}, 401)
  admin = true
  await request("prices", {
    prices: { [service + ".0"]: "100", [service + ".extra.0"]: "25" },
  })
  const pub = await (await api.GET()).json()
  assert.equal(pub.prices[service + ".0"], "100")
  admin = false
  const slot = pub.available[0],
    name = "O'Neil"
  await request("booking", { email, name, slot })
  assert.match(lastMail.html, /tab=booking/)
  await request("booking", { email, name, slot }, 409)
  await request("lead", {
    email,
    name,
    service,
    level: "0",
    industry: "tech",
    budget: "20000",
    note: "<div>Merhaba</div>",
    deadline: "1",
    extras: [0],
    amount: "10",
  })
  assert.equal(lastMail.replyTo.address, email)
  assert.match(lastMail.text, /Müşteri bütçesi: 20\.000 TL/)
  assert.match(lastMail.text, /Tahmini fiyat: 125 TL/)
  assert.match(lastMail.html, /&lt;div&gt;Merhaba/)
  assert.doesNotMatch(lastMail.html, /<div>Merhaba/)
  await request("code", { email })
  assert.ok(pin)
  await request("verify", { email, code: "bad" }, 401)
  await request("verify", { email, code: pin })
  await request("verify", { email, code: pin }, 401)
  await request("ticket", { project, text: "test", type: "Revizyon" }, 403)
  await db.query("insert into nda_acceptances values($1)", [project])
  await request("ticket", { project, text: "test", type: "Destek" })
  await request("ticket", { project: other, text: "test", type: "Destek" }, 403)
  const form = new FormData()
  form.set("file", new File(["%PDF-test"], "fixture.pdf"))
  const upload = await files.POST(
    new Request("http://localhost/?project=" + project, {
      method: "POST",
      headers: { "x-meg-file": "1" },
      body: form,
    }),
  )
  assert.equal(upload.status, 200)
  admin = true
  for (const type of ["Gider", "Proje bedeli", "Tahsilat"])
    await request("add", {
      kind: "ledger",
      project,
      type,
      title: "test",
      amount: "10",
    })
  const dash = await request("dashboard")
  const lead = dash.entries.find((e) => e.kind === "lead")
  assert.equal(lead.data.amount, "125")
  await request("pdf", { kind: "lead", id: lead.id, amount: "125" })
  await request("add", {
    kind: "renew",
    project,
    title: "Domain",
    type: "Hosting",
    date: new Date().toISOString().slice(0, 10),
  })
  const cron = load("@/app/api/office/reminders/route")
  assert.equal(
    (
      await (
        await cron.GET(
          new Request("http://localhost/", {
            headers: { authorization: "Bearer fixture" },
          }),
        )
      ).json()
    ).count,
    1,
  )
  admin = false
  const account = await request("account")
  assert.equal(account.projects.length, 1)
  assert.equal(account.projects[0].progress, 60)
  assert.equal(account.entries.filter((e) => e.kind === "ledger").length, 2)
  const fileURL = new Request(
    "http://localhost/?id=" + account.entries.find((e) => e.kind === "file").id,
  )
  assert.equal(await (await files.GET(fileURL)).text(), "%PDF-test")
  await request("logout")
  assert.equal((await files.GET(fileURL)).status, 401)
  console.log(
    "PASS office pricing, slot collision, OTP replay, permissions, NDA, attachments, reminders, finance, projects, quote draft",
  )
}
main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => db.close())

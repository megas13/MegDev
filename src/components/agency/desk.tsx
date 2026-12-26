"use client"
import {
  useState,
  useEffect,
  useCallback,
  type FormEvent,
  type ReactNode,
} from "react"
import {
  amounts,
  bookingStates,
  call,
  cleanDate,
  currency,
  packages,
  stages,
  ticketStates,
  type Entry,
  type Fields,
  type Project,
} from "@/lib/office"
import { catalog } from "./catalog"
import "./office.css"

type Data = {
  entries: Entry[]
  projects: Project[]
  visits: number
  prices: Fields
  portfolio: Project[]
  signed: boolean
}
type Run = (action: string, d?: Record<string, unknown>) => Promise<boolean>
const tabs: Fields = {
  lead: "CRM",
  booking: "Randevular",
  ledger: "Finans",
  task: "Görevler",
  person: "Ekip",
  ticket: "Destek",
  file: "Dosyalar",
  renew: "Yenilemeler",
  rates: "Fiyatlar",
  story: "Hikâyeler",
}
const clientTabs: Fields = {
  ticket: "Destek ve revizyon",
  file: "Dosyalar",
  ledger: "Ödemeler",
  renew: "Yenilemeler",
}
const states: Record<string, string[]> = {
  lead: stages,
  booking: bookingStates,
  ticket: ticketStates,
  task: ticketStates,
}
function metrics(items: Record<string, string | number>) {
  return (
    <div className="og metrics">
      {Object.entries(items).map(([label, value]) => (
        <div key={label}>
          <small>{label}</small>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  )
}
function Prices({ data, run }: { data: Data; run: Run }) {
  const [p, set] = useState(data.prices)
  const [index, pick] = useState(0)
  const s = catalog[index]
  function price(key: string, label: string) {
    return (
      <label key={key}>
        {label}
        <input
          type="number"
          min="0.01"
          step="0.01"
          max="999999999"
          placeholder="Teklif iste"
          value={p[key] || ""}
          onChange={(e) => set({ ...p, [key]: e.target.value })}
        />
      </label>
    )
  }
  return (
    <form
      className="surface stack"
      onSubmit={(e) => {
        e.preventDefault()
        void run("prices", { prices: p })
      }}
    >
      <h3>Paket fiyatları · TL</h3>
      <small>
        Boş kalan fiyatlar için teklif istenir. Ek hizmetler seçilen paketin
        üzerine eklenir. Kaydettiğiniz fiyatlar herkese görünür.
      </small>
      <label>
        Hizmet
        <select value={index} onChange={(e) => pick(+e.target.value)}>
          {catalog.map((x, i) => (
            <option key={i} value={i}>
              {x.title}
            </option>
          ))}
        </select>
      </label>
      <div className="og">
        {packages.map((x, i) => price(s.slug + "." + i, x.name))}
      </div>
      <b>Ek hizmetler</b>
      <div className="og">
        {s.features.map((x, i) => price(s.slug + ".extra." + i, x))}
      </div>
      <button className="primary">Tüm fiyatları kaydet ↗</button>
    </form>
  )
}
function select(
  key: string,
  label: string,
  options: string[],
  initial?: string,
) {
  return (
    <label>
      {label}
      <select name={key} defaultValue={initial} required>
        {options.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  )
}
function RecordForm({
  kind,
  run,
  data,
  admin,
  project,
  editing,
  close,
}: {
  kind: string
  run: Run
  data: Data
  admin: boolean
  project: string
  editing?: Entry
  close: () => void
}) {
  const d = editing?.data || {}
  function input(k: string, label: string, type = "text", opt = false) {
    return (
      <label>
        {label}
        <input
          required={!opt}
          type={type}
          name={k}
          defaultValue={d[k]}
          min={type === "number" ? "0.01" : undefined}
          step={type === "number" ? "0.01" : undefined}
          maxLength={k === "text" ? 2000 : 500}
        />
      </label>
    )
  }
  const forms: Record<string, ReactNode> = {
    lead: (
      <>
        {input("name", "Ad soyad")}
        {input("email", "E-posta", "email")}
        {input("phone", "Telefon", "tel", true)}
        {input("service", "İlgilendiği hizmet")}
        {input("note", "Not", "text", true)}
      </>
    ),
    person: (
      <>
        {input("name", "Ad soyad")}
        {input("role", "Görev / uzmanlık")}
      </>
    ),
    task: (
      <>
        {input("title", "Görev")}
        {select("owner", "Sorumlu", [
          "Atanmadı",
          ...data.entries
            .filter((x) => x.kind === "person")
            .map((x) => x.data.name),
        ])}
        {input("date", "Son tarih", "date", true)}
      </>
    ),
    ledger: (
      <>
        {select("type", "İşlem", ["Proje bedeli", "Tahsilat", "Gider"])}
        {input("title", "Açıklama")}
        {input("amount", "Tutar · TL", "number")}
      </>
    ),
    renew: (
      <>
        {select("type", "Hizmet", ["Alan adı", "Hosting"])}
        {input("title", "Alan adı / hizmet")}
        {input("date", "Yenileme tarihi", "date")}
      </>
    ),
    ticket: !admin && (
      <>
        {select("type", "Talep türü", ["Destek", "Revizyon"])}
        <label>
          Ne yapmamızı istersiniz?
          <textarea name="text" required maxLength={2000} />
        </label>
      </>
    ),
    file: (
      <label>
        PDF, PNG veya JPG · En fazla 3 MB
        <input type="file" name="file" required accept=".pdf,.png,.jpg,.jpeg" />
      </label>
    ),
    story: (
      <>
        <label>
          Portföy
          <select name="portfolio" defaultValue={d.portfolio}>
            <option value="">Bağımsız hikâye</option>
            {data.portfolio?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </label>
        {input("title", "Başlık")}
        {input("outcome", "Gerçek proje sonucu")}
        {input("quote", "Müşteri yorumu", "text", true)}
        {input("author", "Yorum sahibi", "text", true)}
        {input("before", "Önce · görsel URL", "text", true)}
        {input("after", "Sonra · görsel URL", "text", true)}
        {input("mobile", "Mobil görsel URL", "text", true)}
        <label className="inline">
          <input
            type="checkbox"
            name="published"
            defaultChecked={d.published === "yes"}
            value="yes"
          />
          İçerik için izin aldım, yayımla
        </label>
      </>
    ),
  }
  if (!forms[kind]) return null
  return (
    <form
      className="surface stack"
      onSubmit={async (e) => {
        e.preventDefault()
        const f = e.currentTarget
        const values = Object.fromEntries(new FormData(f))
        const linked = ["task", "ledger", "renew", "file", "ticket"].includes(
          kind,
        )
        if (
          await run(
            kind === "file" ? "upload" : kind === "ticket" ? "ticket" : "add",
            {
              kind,
              ...values,
              id: editing?.id,
              project: linked ? project : "",
            },
          )
        ) {
          f.reset()
          close()
        }
      }}
    >
      <b>
        {editing
          ? "Kaydı düzenle"
          : kind === "ticket"
            ? "Yeni talep"
            : "Yeni kayıt"}
      </b>
      <div className="og">{forms[kind]}</div>
      {kind === "renew" && (
        <small>Yaklaşan yenilemeler yöneticiye e-postayla hatırlatılır.</small>
      )}
      {kind === "ledger" && (
        <small>
          Proje bedeli ve tahsilat açıklamaları müşteriye görünür. Giderler
          yalnızca panelde listelenir.
        </small>
      )}
      <div className="actions">
        <button className="primary">
          {kind === "file"
            ? "Dosya yükle"
            : kind === "ticket"
              ? "Talep gönder"
              : "Kaydet"}{" "}
          ↗
        </button>
        {editing && (
          <button type="button" onClick={close}>
            Vazgeç
          </button>
        )}
      </div>
    </form>
  )
}
function RecordCard({
  entry: e,
  run,
  admin,
  title,
  edit,
}: {
  entry: Entry
  run: Run
  admin: boolean
  title?: string
  edit: () => void
}) {
  const { data: d, id, kind, stamp } = e
  const labels: Fields = {
    name: "Ad",
    email: "E-posta",
    phone: "Telefon",
    service: "Hizmet",
    package: "Paket",
    industry: "Sektör",
    features: "Kapsam",
    deadline: "Teslim",
    budget: "Bütçe",
    note: "Not",
    memo: "Görüşme",
    role: "Görev",
    owner: "Sorumlu",
    reply: "Yanıt",
    text: "Talep",
    source: "Gönderen",
    outcome: "Sonuç",
    author: "Müşteri",
    quote: "Yorum",
  }
  function handle(event: FormEvent<HTMLFormElement>, action: string) {
    event.preventDefault()
    void run(action, {
      id,
      kind,
      ...Object.fromEntries(new FormData(event.currentTarget)),
    })
  }
  return (
    <article className="surface stack">
      <div className="actions">
        <small>
          {cleanDate(stamp)} {title && " · " + title}
        </small>
        <b>
          {d.status ||
            d.type ||
            (kind === "story"
              ? d.published === "yes"
                ? "Yayında"
                : "Taslak"
              : "")}
        </b>
      </div>
      <h3>{d.slot || d.title || d.name || d.type}</h3>
      {d.date && (
        <b>
          {cleanDate(d.date)}{" "}
          {Date.parse(d.date + "T23:59:59+03:00") < Date.now() &&
          d.status !== "Tamamlandı"
            ? " · Süresi geçti"
            : ""}
        </b>
      )}
      {d.amount && (
        <strong>
          {kind === "lead" ? "Tahmini " : ""}
          {currency(+d.amount)}
        </strong>
      )}
      <div className="og">
        {Object.entries(labels).map(([k, label]) =>
          d[k] && (k !== "name" || d.slot) ? (
            <div key={k}>
              <small>{label}</small>
              {d[k]}
            </div>
          ) : null,
        )}
      </div>
      {kind === "file" && (
        <a href={"/api/office/files?id=" + id}>Dosyayı indir ↓</a>
      )}
      {admin && states[kind] && (
        <form className="actions" onSubmit={(ev) => handle(ev, "state")}>
          {select("status", "Durum", states[kind], d.status)}
          {kind === "ticket" && (
            <label>
              Müşteriye yanıt
              <textarea name="reply" defaultValue={d.reply} maxLength={1500} />
            </label>
          )}
          {kind === "lead" && (
            <label>
              Görüşme notu
              <input name="memo" defaultValue={d.memo} maxLength={1000} />
            </label>
          )}
          <button className="primary">Güncelle</button>
        </form>
      )}
      {admin &&
        kind === "lead" &&
        (d.pdf ? (
          <a
            href={"/api/quotes/public/" + d.pdf + "/pdf"}
            target="_blank"
            rel="noreferrer"
          >
            Teklif PDF ↗
          </a>
        ) : (
          <form className="actions" onSubmit={(ev) => handle(ev, "pdf")}>
            <label>
              Taslak toplamı · TL
              <input
                type="number"
                name="amount"
                min="0.01"
                step="0.01"
                required
                defaultValue={d.amount}
              />
            </label>
            <button>PDF taslağı oluştur ↗</button>
            <small>14 gün · Vergi eklenmez · Müşteriye gönderilmez</small>
          </form>
        ))}
      {admin && (
        <div className="actions">
          {kind === "story" && <button onClick={edit}>Düzenle</button>}
          <button
            className="remove"
            onClick={() => {
              if (confirm("Bu kayıt kalıcı olarak silinsin mi?"))
                void run("remove", { kind, id })
            }}
          >
            Sil
          </button>
        </div>
      )}
    </article>
  )
}
export function Desk({ admin = false }: { admin?: boolean }) {
  const [data, set] = useState<Data | null>(null),
    [busy, wait] = useState(false),
    [note, notify] = useState(""),
    [project, pick] = useState(""),
    [tab, choose] = useState(admin ? "lead" : "ticket"),
    [editing, edit] = useState<Entry>(),
    [email, address] = useState(""),
    [sent, code] = useState(false),
    [search, find] = useState("")
  const load = useCallback(async () => {
    const res = await call(admin ? "dashboard" : "account")
    set(res)
    if (!admin && res.projects?.length)
      pick((prev) =>
        res.projects.some((p: Project) => p.id === prev)
          ? prev
          : res.projects[0].id,
      )
  }, [admin])
  useEffect(() => {
    if (admin && new URLSearchParams(location.search).get("tab") === "booking")
      choose("booking")
    load().catch((e) => notify(e.message))
  }, [admin, load])
  const run: Run = async (action, d = {}) => {
    if (busy) return false
    wait(true)
    notify("")
    try {
      let done
      if (action === "upload") {
        const form = new FormData()
        const file = d.file as File
        if (file.size > 3000000)
          throw Error("Dosya boyutu 3 MB sınırını aşıyor.")
        form.set("file", file)
        const res = await fetch("/api/office/files?project=" + project, {
          method: "POST",
          headers: { "x-meg-file": "1" },
          body: form,
        })
        if (!res.ok) throw Error((await res.json()).error)
      } else done = await call(action, d)
      if (action === "code") {
        code(true)
        notify(
          "Kayıtlı proje adresinize kod gönderildiyse 10 dakika içinde girin.",
        )
        return true
      }
      if (action === "logout" || action === "verify") {
        code(false)
        address("")
        pick("")
        set(null)
      }
      await load()
      notify(
        done?.notified === false
          ? "Kaydedildi ancak bildirim e-postası iletilemedi."
          : action === "logout" || action === "verify"
            ? ""
            : "Kaydedildi.",
      )
      return true
    } catch (e) {
      notify((e as Error).message)
      return false
    } finally {
      wait(false)
    }
  }
  const current = data?.projects?.find((p) => p.id === project)
  const linked = ["ledger", "renew", "task", "ticket", "file"].includes(tab)
  const entries = (data?.entries || []).filter(
    (e) => !linked || !project || e.project === project,
  )
  const filtered = entries.filter(
    (e) =>
      e.kind === tab &&
      JSON.stringify(e.data)
        .toLocaleLowerCase("tr")
        .includes(search.toLocaleLowerCase("tr")),
  )
  const totals = amounts(entries)
  const leads = entries.filter(
    (e) =>
      e.kind === "lead" &&
      !e.data.manual &&
      Date.parse(e.stamp) > Date.now() - 30 * 86400000,
  )
  const won = leads.filter((e) => e.data.status === "Kazanıldı").length
  return (
    <div
      className={"office stack " + (admin ? "adminOffice" : "wrap blockSpace")}
    >
      <div className="actions">
        <h2>
          {admin ? "İş yönetimi" : "Müşteri alanı"}
          <span>.</span>
        </h2>
        {!admin && data?.signed && (
          <button onClick={() => void run("logout")}>Çıkış yap ↗</button>
        )}
      </div>
      {(busy || note) && (
        <div role="status" className="feedback">
          {busy ? "İşleniyor…" : note}
        </div>
      )}
      {!data ? (
        note ? (
          <button
            onClick={() =>
              void load()
                .then(() => notify(""))
                .catch((e) => notify(e.message))
            }
          >
            Yeniden dene
          </button>
        ) : (
          "Yükleniyor…"
        )
      ) : !admin && !data.signed ? (
        <form
          className="surface stack"
          onSubmit={(e) => {
            e.preventDefault()
            void run(sent ? "verify" : "code", {
              email,
              code: new FormData(e.currentTarget).get("code"),
            })
          }}
        >
          <h3>Üyelik ve giriş</h3>
          <p>
            Projenize kayıtlı e-posta adresini doğrulayın. İlk girişinizde
            müşteri alanınız açılır.
          </p>
          <label>
            E-posta
            <input
              type="email"
              autoComplete="email"
              value={email}
              required
              readOnly={sent}
              onChange={(e) => address(e.target.value)}
            />
          </label>
          {sent && (
            <label>
              6 haneli kod
              <input
                name="code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                autoComplete="one-time-code"
                required
              />
            </label>
          )}
          <div className="actions">
            <button className="primary" disabled={busy}>
              {sent ? "Giriş yap" : "Kod gönder"} ↗
            </button>
            {sent && (
              <button
                type="button"
                onClick={() => {
                  code(false)
                  notify("")
                }}
              >
                Adresi değiştir
              </button>
            )}
            <a href="/track">Takip koduyla devam et ↗</a>
          </div>
        </form>
      ) : (
        <fieldset disabled={busy} className="stack">
          {admin && (
            <>
              <small>SON 30 GÜN · SİHİRBAZ</small>
              {metrics({
                "Ziyaret oturumu": data.visits,
                "Proje talebi": leads.length,
                Kazanılan: won,
                "Talep / oturum": data.visits
                  ? "%" + ((100 * leads.length) / data.visits).toFixed(1)
                  : "—",
              })}
            </>
          )}
          <div className="tabs">
            {Object.entries(admin ? tabs : clientTabs).map(([key, label]) => (
              <button
                key={key}
                aria-pressed={tab === key}
                onClick={() => {
                  choose(key)
                  edit(undefined)
                  find("")
                  notify("")
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {linked && (
            <label>
              Proje
              <select value={project} onChange={(e) => pick(e.target.value)}>
                {admin && <option value="">Tüm projeler</option>}
                {data.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!admin && current && (
            <div className="summary">
              <div className="actions">
                <strong>{current.title}</strong>
                <a href={"/track/" + current.token}>
                  {current.accepted ? "Proje detayları" : "Sözleşmeyi incele"} ↗
                </a>
              </div>
              {current.accepted && (
                <>
                  <progress max={100} value={current.progress} />
                  <b>
                    %{current.progress} tamamlandı · {current.status}
                  </b>
                </>
              )}
            </div>
          )}
          {!admin && !current?.accepted ? (
            <p>
              İçeriklere erişmek için projenizin gizlilik sözleşmesini
              onaylayın.
            </p>
          ) : (
            <>
              {tab === "ledger" &&
                metrics({
                  "Proje bedeli": currency(totals.sales),
                  Tahsilat: currency(totals.income),
                  [totals.due < 0 ? "Fazla ödeme" : "Kalan"]: currency(
                    Math.abs(totals.due),
                  ),
                  ...(admin
                    ? {
                        Gider: currency(totals.expense),
                        "Net nakit kârı": currency(totals.profit),
                      }
                    : {}),
                })}
              {tab === "rates" ? (
                <Prices data={data} run={run} />
              ) : (
                <>
                  {admin && ["file", "renew"].includes(tab) && !project ? (
                    <small>Yeni kayıt için bir proje seçin.</small>
                  ) : (
                    <RecordForm
                      key={tab + (editing?.id || "") + project}
                      kind={tab}
                      data={data}
                      run={run}
                      admin={admin}
                      project={project}
                      editing={editing}
                      close={() => edit(undefined)}
                    />
                  )}
                  {admin && (
                    <label>
                      Kayıtlarda ara
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => find(e.target.value)}
                        placeholder="İsim, durum veya açıklama"
                      />
                    </label>
                  )}
                  {!filtered.length && <p>Gösterilecek kayıt yok.</p>}
                  {filtered.map((e) => (
                    <RecordCard
                      key={e.id}
                      entry={e}
                      admin={admin}
                      run={run}
                      title={
                        data.projects.find((p) => p.id === e.project)?.title
                      }
                      edit={() => {
                        edit(e)
                        window.scrollTo(0, 0)
                      }}
                    />
                  ))}
                </>
              )}
            </>
          )}
        </fieldset>
      )}
    </div>
  )
}

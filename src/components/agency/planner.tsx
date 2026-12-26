"use client"
import { useState, useEffect } from "react"
import Link from "@/components/i18n/link"
import { catalog } from "./catalog"
import { call, currency, estimate, packages, type Fields } from "@/lib/office"
import { ArrowUpRight, Check, CalendarDays, Globe, Layers } from "lucide-react"
import "./office.css"

const steps = [
  "Hizmet seçimi",
  "Sektörünüz",
  "Paket ve kapsam",
  "Bütçe",
  "Teslim takvimi",
  "İletişim",
]
const titles = [
  "Neye ihtiyacınız var?",
  "Hangi sektörde çalışıyorsunuz?",
  "Kapsamı belirleyelim.",
  "Bütçe aralığınız nedir?",
  "Ne zaman hazır olmalı?",
  "Size nasıl ulaşalım?",
]
const tools = [
  ["Proje sihirbazı", "Paketleri karşılaştır ve maliyeti hesapla", Layers],
  ["Görüşme planla", "Ücretsiz ön görüşme için saat seç", CalendarDays],
  ["Site analizi", "Mobil hız ve SEO raporunu incele", Globe],
] as const
export function ToolLinks() {
  return (
    <section className="wrap office linksBox">
      <div className="og">
        {tools.map(([title, note, Icon], i) => (
          <Link href={"/basla?tab=" + i} key={title}>
            <Icon />
            <strong>{title} ↗</strong>
            <span>{note}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
function Audit() {
  const [url, set] = useState(""),
    [report, show] = useState(""),
    [scores, score] = useState<number[]>([]),
    [running, start] = useState(false)
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault()
        try {
          const u = new URL(/^https?:\/\//i.test(url) ? url : "https://" + url)
          if (
            !/^https?:$/.test(u.protocol) ||
            u.username ||
            u.password ||
            !u.hostname.includes(".")
          )
            throw Error()
          u.hash = ""
          u.search = ""
          const link =
            "https://pagespeed.web.dev/analysis?url=" +
            encodeURIComponent(u.href) +
            "&form_factor=mobile"
          show(link)
          score([])
          start(true)
          const params = new URLSearchParams({
            url: u.href,
            strategy: "mobile",
            locale: "tr",
          })
          for (const c of ["performance", "seo", "accessibility"])
            params.append("category", c)
          fetch(
            "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?" +
              params,
            { signal: AbortSignal.timeout(55000) },
          )
            .then((r) => r.json())
            .then((x) => {
              const cats = x.lighthouseResult.categories
              score(
                ["performance", "seo", "accessibility"].map((k) =>
                  Math.round(100 * cats[k].score),
                ),
              )
            })
            .catch(() => score([-1]))
            .finally(() => start(false))
        } catch {
          show("invalid")
        }
      }}
    >
      <h2>Siteniz ne kadar hızlı?</h2>
      <p>
        Google PageSpeed Insights ile mobil performans, erişilebilirlik ve SEO
        puanlarını ücretsiz öğrenin. Tam raporu ayrı sekmede inceleyebilirsiniz.
      </p>
      <label>
        Herkese açık web adresi
        <input
          disabled={running}
          required
          placeholder="ornek.com"
          value={url}
          onChange={(e) => {
            set(e.target.value)
            show("")
            score([])
          }}
        />
      </label>
      <small>
        Adres Google’a gönderilir. Özel bağlantı veya müşteri paneli adresi
        girmeyin.
      </small>
      <button disabled={running} className="primary">
        {running ? "Analiz ediliyor…" : "Ücretsiz analiz et"} <ArrowUpRight />
      </button>
      {scores.length === 3 && (
        <div className="og metrics">
          {scores.map((n, i) => (
            <div key={i}>
              <small>{["Performans", "SEO", "Erişilebilirlik"][i]}</small>
              <strong>{n} / 100</strong>
            </div>
          ))}
        </div>
      )}
      {scores[0] === -1 && (
        <p>
          Özet alınamadı. Aşağıdaki bağlantıdan Google raporunu açabilirsiniz.
        </p>
      )}
      {report === "invalid" ? (
        <p role="alert">Geçerli bir site adresi yazın.</p>
      ) : (
        report && (
          <a href={report} target="_blank" rel="noreferrer">
            Google raporunu aç ↗
          </a>
        )
      )}
    </form>
  )
}
export function Planner() {
  const [mode, modeSet] = useState(0),
    [step, go] = useState(0),
    [d, set] = useState<Fields>({ service: catalog[0].slug, level: "0" }),
    [extras, toggle] = useState<string[]>([])
  const [prices, rates] = useState<Fields>({}),
    [slots, times] = useState<string[]>([]),
    [error, warn] = useState(""),
    [busy, wait] = useState(false),
    [done, finish] = useState(false),
    [offline, fail] = useState(false)
  const service = catalog.find((s) => s.slug === d.service)!,
    amount = estimate(prices, d.service, d.level, extras)
  const update = (k: string, v: string) => set((x) => ({ ...x, [k]: v }))
  const load = () =>
    fetch("/api/office")
      .then((r) => {
        if (!r.ok) throw Error()
        return r.json()
      })
      .then((x) => {
        rates(x.prices)
        times(x.available)
        fail(false)
      })
      .catch(() => fail(true))
  useEffect(() => {
    const q = new URLSearchParams(location.search)
    modeSet(["1", "2"].includes(q.get("tab") || "") ? Number(q.get("tab")) : 0)
    if (catalog.some((s) => s.slug === q.get("service")))
      update("service", q.get("service")!)
    void load()
  }, [])
  function input(key: string, label: string, type = "text", required = true) {
    return (
      <label>
        {label}
        <input
          type={type}
          required={required}
          value={d[key] || ""}
          maxLength={key === "phone" ? 40 : 100}
          onChange={(e) => update(key, e.target.value)}
        />
      </label>
    )
  }
  const details = (
    <>
      <div className="og">
        {input("name", "Ad soyad")}
        {input("email", "E-posta", "email")}
        {input("phone", "Telefon (isteğe bağlı)", "tel", false)}
      </div>
      <label>
        Eklemek istedikleriniz
        <textarea
          value={d.note || ""}
          maxLength={1500}
          onChange={(e) => update("note", e.target.value)}
        />
      </label>
      <small>
        Bilgilerinizi talebinizi yanıtlamak için kullanıyoruz.{" "}
        <Link href="/kvkk">KVKK ve gizlilik ↗</Link>
      </small>
    </>
  )
  const booking = mode === 1
  return (
    <div className="wrap office blockSpace">
      <div className="tag">MEGDEV / PROJE MERKEZİ</div>
      <h1>
        Birlikte başlayalım<span>.</span>
      </h1>
      <div className="tabs">
        {tools.map(([title], i) => (
          <button
            key={i}
            aria-pressed={i === mode}
            onClick={() => {
              modeSet(i)
              finish(false)
              warn("")
              history.replaceState(null, "", "?tab=" + i)
            }}
          >
            {title}
          </button>
        ))}
      </div>
      {mode === 2 ? (
        <div className="surface">
          <Audit />
        </div>
      ) : done ? (
        <div className="surface stack" role="status">
          <Check />
          <h2>Talebiniz alındı.</h2>
          <p>
            {booking
              ? d.slot +
                " için onay bekleniyor. Kesinleştiğinde e-posta göndereceğiz."
              : "Proje detaylarını inceleyip sizinle iletişime geçeceğiz."}
          </p>
          <Link href="/">Ana sayfaya dön ↗</Link>
        </div>
      ) : (
        <div className="planGrid">
          <aside className="summary">
            <small>
              {booking
                ? "ÜCRETSİZ ÖN GÖRÜŞME"
                : "ADIM 0" + (step + 1) + " / 06"}
            </small>
            {booking ? (
              <>
                <strong>30 dakika</strong>
                <p>Türkiye saati · Hafta içi</p>
                <b>{d.slot}</b>
              </>
            ) : (
              <>
                <progress value={step + 1} max={6} />
                {steps.map((s, i) => (
                  <button
                    disabled={i > step}
                    key={s}
                    aria-current={i === step ? "step" : undefined}
                    onClick={() => go(i)}
                  >
                    0{i + 1} &nbsp; {s}
                  </button>
                ))}
                <hr />
                <b>
                  {service.title} · {packages[+d.level].name}
                </b>
                <small>
                  {extras.map((i) => service.features[+i]).join(" · ")}
                </small>
                <strong>{amount ? currency(amount) : "Teklif isteyin"}</strong>
                <small>
                  {amount
                    ? "Tahmini tutar. Kesin fiyat teklifinizde yer alır."
                    : "Seçiminize özel fiyatı görüşme sonrası paylaşacağız."}
                </small>
              </>
            )}
          </aside>
          <form
            className="surface stack"
            style={{ scrollMarginTop: 110 }}
            onSubmit={async (e) => {
              e.preventDefault()
              warn("")
              if (!booking && step < 5) {
                go(step + 1)
                e.currentTarget.scrollIntoView({ block: "start" })
                return
              }
              wait(true)
              try {
                await call(booking ? "booking" : "lead", { ...d, extras })
                finish(true)
                void load()
              } catch (e) {
                warn((e as Error).message)
                void load()
              } finally {
                wait(false)
              }
            }}
          >
            <h2>{booking ? "Size uygun zamanı seçin." : titles[step]}</h2>
            {offline && (
              <p role="alert">
                Bağlantı kurulamadı.{" "}
                <button type="button" onClick={() => void load()}>
                  Yeniden dene
                </button>
              </p>
            )}
            {booking ? (
              <>
                <label>
                  Gün ve saat
                  <select
                    value={d.slot || ""}
                    required
                    onChange={(e) => update("slot", e.target.value)}
                  >
                    <option value="">Saat seçin</option>
                    {slots.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                {details}
              </>
            ) : (
              <>
                {step === 0 && (
                  <div className="og">
                    {catalog.map((s, i) => (
                      <button
                        className="choice"
                        type="button"
                        aria-pressed={d.service === s.slug}
                        key={s.slug}
                        onClick={() => {
                          update("service", s.slug)
                          toggle([])
                        }}
                      >
                        <small>0{i + 1}</small>
                        <b>{s.title}</b>
                      </button>
                    ))}
                  </div>
                )}
                {step === 1 && input("industry", "Sektör veya faaliyet alanı")}
                {step === 2 && (
                  <>
                    <div className="og">
                      {packages.map((p, i) => (
                        <button
                          className="choice"
                          type="button"
                          key={i}
                          aria-pressed={+d.level === i}
                          onClick={() => update("level", String(i))}
                        >
                          <b>{p.name}</b>
                          <small>{p.note}</small>
                          {p.items.map((s) => (
                            <span key={s}>✓ {s}</span>
                          ))}
                          <b>
                            {prices[d.service + "." + i]
                              ? currency(+prices[d.service + "." + i])
                              : "Teklif alın"}
                          </b>
                        </button>
                      ))}
                    </div>
                    <b>Ek ihtiyaçlarınız</b>
                    {service.features.map((f, i) => (
                      <label className="inline" key={i}>
                        <input
                          type="checkbox"
                          checked={extras.includes(String(i))}
                          onChange={(e) =>
                            toggle(
                              e.target.checked
                                ? [...extras, String(i)]
                                : extras.filter((x) => +x !== i),
                            )
                          }
                        />
                        {f}{" "}
                        {prices[d.service + ".extra." + i] &&
                          " + " + currency(+prices[d.service + ".extra." + i])}
                      </label>
                    ))}
                  </>
                )}
                {step === 3 && (
                  <>
                    <p>
                      Hedef bütçenizi TL cinsinden yazabilir veya “Henüz
                      belirlemedim” diyebilirsiniz.
                    </p>
                    {input("budget", "Bütçe")}
                  </>
                )}
                {step === 4 && (
                  <label>
                    Teslim hedefi
                    <select
                      required
                      value={d.deadline || ""}
                      onChange={(e) => update("deadline", e.target.value)}
                    >
                      <option value="">Seçin</option>
                      {[
                        "2 hafta içinde",
                        "1 ay",
                        "2–3 ay",
                        "3 aydan uzun",
                        "Esnek",
                      ].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                )}
                {step === 5 && (
                  <>
                    <p>
                      {d.industry} · {d.budget} · {d.deadline}
                    </p>
                    {details}
                  </>
                )}
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <div className="actions">
              {!booking && step > 0 && (
                <button type="button" onClick={() => go(step - 1)}>
                  ← Geri
                </button>
              )}
              <button className="primary" disabled={busy}>
                {busy
                  ? "Gönderiliyor…"
                  : booking
                    ? "Görüşme talep et"
                    : step === 5
                      ? "Teklif iste"
                      : "Devam et"}{" "}
                ↗
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

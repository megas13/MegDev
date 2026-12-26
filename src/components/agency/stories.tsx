"use client"
import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { Laptop, Smartphone, Tablet } from "lucide-react"
import type { Entry } from "@/lib/office"
import "./office.css"
export function Visit() {
  const path = usePathname()
  useEffect(() => {
    try {
      if (navigator.doNotTrack === "1" || sessionStorage.getItem("megVisit"))
        return
      const visitor = crypto.randomUUID()
      sessionStorage.setItem("megVisit", visitor)
      fetch("/api/office", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "visit", visitor }),
        keepalive: true,
      })
        .then((r) => {
          if (!r.ok) sessionStorage.removeItem("megVisit")
        })
        .catch(() => sessionStorage.removeItem("megVisit"))
    } catch {}
  }, [path])
  return null
}
function Devices({
  after,
  before,
  mobile,
  title,
}: {
  after: string
  before?: string
  mobile?: string
  title: string
}) {
  const [device, set] = useState(0),
    [split, move] = useState(45)
  const src = device === 2 && mobile ? mobile : after
  const compare = before && src === after
  return (
    <div className="stack">
      <div className="tabs">
        {[Laptop, Tablet, Smartphone].map((Icon, i) => (
          <button aria-pressed={device === i} key={i} onClick={() => set(i)}>
            <Icon size={17} />
            {["Bilgisayar", "Tablet", "Telefon"][i]}
          </button>
        ))}
      </div>
      <div className={"preview device" + device}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          referrerPolicy="no-referrer"
          alt={title}
          loading="lazy"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {compare && (
          <img
            src={before}
            referrerPolicy="no-referrer"
            alt="Önceki tasarım"
            style={{ clipPath: "inset(0 " + (100 - split) + "% 0 0)" }}
          />
        )}
        {compare && <i style={{ left: split + "%" }} />}
      </div>
      {compare && (
        <label className="inline">
          Önce
          <input
            type="range"
            aria-label="Önce ve sonra"
            value={split}
            onChange={(e) => move(+e.target.value)}
          />
          Sonra
        </label>
      )}
    </div>
  )
}
export function Stories({
  project,
  image,
  title,
}: {
  project?: string
  image?: string
  title?: string
}) {
  const [entries, set] = useState<Entry[] | null>(null)
  useEffect(() => {
    fetch("/api/office")
      .then((r) => r.json())
      .then((x) => set(x.stories || []))
      .catch(() => set([]))
  }, [])
  const stories = entries?.filter(
    (e) => !project || e.data.portfolio === project,
  )
  if (!stories?.length)
    return image ? (
      <div className="office">
        <Devices after={image} title={title || "Proje"} />
      </div>
    ) : null
  return (
    <section className={"office stack " + (project ? "" : "wrap section")}>
      {!project && (
        <h2>
          Başarı hikâyeleri<span>.</span>
        </h2>
      )}
      {stories.map(({ id, data: d }) => (
        <article className="surface stack" key={id}>
          <h3>{d.title}</h3>
          <p>{d.outcome}</p>
          {(d.after || image) && (
            <Devices
              after={d.after || image!}
              before={d.before}
              mobile={d.mobile}
              title={d.title}
            />
          )}
          {d.quote && (
            <blockquote>
              “{d.quote}”<small>— {d.author}</small>
            </blockquote>
          )}
          {d.portfolio && !project && (
            <a href={"/portfolio/" + d.portfolio}>Projeyi incele ↗</a>
          )}
        </article>
      ))}
    </section>
  )
}

export const packages = [
  {
    name: "Başlangıç",
    note: "Tek bir hedefe odaklanan ilk çalışma",
    items: ["İhtiyaç analizi", "Temel kurulum", "Teslim görüşmesi"],
  },
  {
    name: "Profesyonel",
    note: "Birden çok kanalı birlikte yöneten ekipler",
    items: ["Strateji ve tasarım", "Özel entegrasyon", "Performans raporu"],
  },
  {
    name: "Kurumsal",
    note: "Özel süreçler ve sürekli destek",
    items: ["Özel yol haritası", "Ekip eğitimi", "Düzenli optimizasyon"],
  },
]
export const stages = [
  "Yeni",
  "Görüşüldü",
  "Teklif verildi",
  "Kazanıldı",
  "Kaybedildi",
]
export const bookingStates = ["Bekliyor", "Onaylandı", "Tamamlandı", "İptal"]
export const ticketStates = ["Açık", "İşlemde", "Tamamlandı"]
export const times = ["10:00", "11:00", "14:00", "15:00", "16:00"]
export type Fields = Record<string, string>
export type Entry = {
  id: string
  kind: string
  stamp: string
  project?: string
  data: Fields
}
export type Project = {
  id: string
  title: string
  progress: number
  token?: string
  status: string
  accepted?: boolean
}
export const currency = (n: number) =>
  n.toLocaleString("tr-TR", { style: "currency", currency: "TRY" })
export function slots(now = Date.now()) {
  const result: string[] = []
  for (let i = 1; i <= 15; i++) {
    const day = new Date(now + 10800000 + i * 86400000)
    if (day.getUTCDay() % 6)
      for (const time of times)
        result.push(day.toISOString().slice(0, 10) + " " + time)
  }
  return result
}
export function estimate(
  prices: Fields,
  service: string,
  level: string,
  extras: string[],
) {
  const keys = [
    service + "." + level,
    ...extras.map((x) => service + ".extra." + x),
  ]
  const values = keys.map((k) => Number(prices[k]))
  return values.every((x) => Number.isFinite(x) && x > 0)
    ? Math.round(values.reduce((a, b) => a + b, 0) * 100) / 100
    : null
}
export function amounts(entries: Entry[]) {
  const sum = (type: string) =>
    entries
      .filter((e) => e.kind === "ledger" && e.data.type === type)
      .reduce((n, e) => n + Math.round(100 * Number(e.data.amount)), 0) / 100
  const sales = sum("Proje bedeli"),
    income = sum("Tahsilat"),
    expense = sum("Gider")
  return {
    sales,
    income,
    expense,
    profit: income - expense,
    due: sales - income,
  }
}
export const cleanDate = (s: string) =>
  new Date(s).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Europe/Istanbul",
  })
export async function call(action: string, body: Record<string, unknown> = {}) {
  const res = await fetch("/api/office", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, action }),
  })
  const result = await res.json().catch(() => null)
  if (!res.ok || !result)
    throw Error(result?.error || "İşlem tamamlanamadı. Tekrar deneyin.")
  return result
}

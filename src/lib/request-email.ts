import type { Fields } from "./office"

const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
const tl = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 })
function budget(value: string) {
  if (!/^\d{1,12}(,\d{1,2})?$/.test(value)) return value
  return tl.format(Number(value.replace(",", "."))) + " TL"
}
export function requestEmail(kind: "lead" | "booking", d: Fields) {
  const booking = kind === "booking"
  const title = booking ? "Ön görüşme talebi" : "Yeni proje talebi"
  const url =
    "https://megdev.com.tr/admin/office" + (booking ? "?tab=booking" : "")
  const button = booking ? "Randevuları aç" : "CRM’de görüntüle"
  const info = booking
    ? d.slot.slice(0, 10).split("-").reverse().join(".") +
      " · " +
      d.slot.slice(11) +
      " (TSİ)"
    : d.service + " · " + d.package
  const subject =
    title + " — " + (booking ? d.slot : d.service) + " · " + d.name
  const groups: [string, string[][]][] = [
    [
      "İletişim",
      [
        ["Ad soyad", d.name],
        ["E-posta", d.email],
        ["Telefon", d.phone],
      ],
    ],
    booking
      ? [
          "Görüşme",
          [
            ["Tarih ve saat", info],
            ["Süre", "30 dakika"],
            ["Durum", "Onay bekliyor"],
          ],
        ]
      : [
          "Proje detayları",
          [
            ["Hizmet", d.service],
            ["Paket", d.package],
            ["Sektör", d.industry],
            ["Ek hizmetler", d.features],
            ["Müşteri bütçesi", budget(d.budget)],
            [
              "Tahmini fiyat",
              d.amount
                ? tl.format(Number(d.amount)) + " TL"
                : "Teklif hazırlanacak",
            ],
            ["Teslim hedefi", d.deadline],
          ],
        ],
  ]
  const text = [
    title,
    ...groups.map(
      ([name, items]) =>
        name +
        "\n" +
        items
          .filter(([, v]) => v)
          .map(([k, v]) => k + ": " + v)
          .join("\n"),
    ),
    d.note && "Müşteri notu\n" + d.note,
    button + "\n" + url,
  ]
    .filter(Boolean)
    .join("\n\n")
  const details = groups
    .map(
      ([name, items]) => `
 <tr><td colspan="2" style="padding:24px 0 8px;color:#a63709;font-size:12px;letter-spacing:1.3px;font-weight:bold;text-transform:uppercase">${name.toLocaleUpperCase("tr")}</td></tr>
 ${items
   .filter(([, v]) => v)
   .map(([label, v]) => {
     const href =
       label === "E-posta"
         ? "mailto:" + encodeURIComponent(v).replace("%40", "@")
         : label === "Telefon" && /^\+?[\d ()-]+$/.test(v)
           ? "tel:" + v.replace(/[^\d+]/g, "")
           : ""
     return `<tr><td valign="top" width="38%" style="font-size:14px;color:#645f58;border-bottom:1px solid #eae7e1;padding:11px 8px 11px 0">${label}</td>
 <td valign="top" style="font-size:15px;border-bottom:1px solid #eae7e1;padding:11px 0;font-weight:600;overflow-wrap:anywhere;word-break:break-word">${href ? '<a style="color:#171715;text-decoration:underline" href="' + escape(href) + '">' + escape(v) + "</a>" : escape(v)}</td></tr>`
   })
   .join("")}`,
    )
    .join("")
  const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
 <body style="margin:0;background:#f5f4ef;font-family:Arial,Helvetica,sans-serif;color:#171715">
 <div style="display:none;max-height:0;overflow:hidden">${escape(d.name + " · " + info)}</div>
 <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f5f4ef"><tr><td align="center" style="padding:20px 8px">
 <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="max-width:580px;border-radius:18px;border:1px solid #e6e2db;overflow:hidden;font-family:Arial,Helvetica,sans-serif">
 <tr><td bgcolor="#171715" style="padding:23px 6%;border-radius:17px 17px 0 0;color:#ffffff;font-weight:bold;font-size:26px;letter-spacing:-1.3px"><span style="color:#ff6828;letter-spacing:1px;font-style:italic">///</span> megdev</td></tr>
 <tr><td style="padding:26px 6% 0"><h1 style="margin:0;font-size:28px;letter-spacing:-1px;line-height:1.2">${title}<span style="color:#ff570f">.</span></h1>
 <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="table-layout:fixed;line-height:1.45"><colgroup><col width="38%"><col width="62%"></colgroup>${details}</table>
 ${d.note ? '<div style="background:#f7f6f2;padding:16px;margin-top:20px;font-size:15px;line-height:1.5;overflow-wrap:anywhere;border-left:3px solid #ff570f"><b>Müşteri notu</b><br>' + escape(d.note).replace(/\r?\n/g, "<br>") + "</div>" : ""}
 </td></tr>
 <tr><td style="padding:25px 6%"><table role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="#ff6926" style="border-radius:28px"><a href="${url}" style="display:inline-block;color:#171715;text-decoration:none;font-size:15px;font-weight:bold;padding:14px 21px">${button} &nbsp;↗</a></td></tr></table>
 <p style="margin:18px 0 0;font-size:13px;line-height:1.5;color:#645f58">Bu e-postayı yanıtladığınızda mesajınız doğrudan müşteriye gider.</p></td></tr>
 </table></td></tr></table></body></html>`
  return { subject, text, html, replyTo: d.email }
}

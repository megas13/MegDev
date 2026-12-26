import { readFile } from "node:fs/promises"
import path from "node:path"
import fontkit from "@pdf-lib/fontkit"
import {
  PDFDocument,
  PDFName,
  PDFString,
  rgb,
  type PDFFont,
  type RGB,
} from "pdf-lib"
import type { QuoteItem } from "@/lib/quotes"

const W = 595.28
const H = 841.89
const M = 42
const RIGHT = W - M
const WIDTH = W - 2 * M
const BOTTOM = 752
const C = {
  paper: rgb(0.995, 0.991, 0.974),
  orange: rgb(1, 0.36, 0.07),
  rust: rgb(0.73, 0.22, 0.03),
  line: rgb(0.82, 0.81, 0.78),
  ink: rgb(0.084, 0.084, 0.075),
  muted: rgb(0.34, 0.33, 0.31),
}
const statusLabels: Record<string, string> = {
  draft: "Taslak",
  sent: "Gönderildi",
  viewed: "Görüntülendi",
  accepted: "Kabul edildi",
  rejected: "Reddedildi",
  expired: "Süresi doldu",
  converted: "Projeye dönüştürüldü",
}

function number(value: unknown) {
  const result = Number(value)
  return Number.isFinite(result) ? result : 0
}

function date(value: unknown) {
  if (!value) return "Belirtilmedi"
  const parsed = new Date(String(value))
  return Number.isNaN(parsed.getTime())
    ? "Belirtilmedi"
    : new Intl.DateTimeFormat("tr-TR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "Europe/Istanbul",
      }).format(parsed)
}

export async function createQuotePdf(quote: Record<string, unknown>) {
  const pdf = await PDFDocument.create()
  pdf.registerFontkit(fontkit)
  // Bundle fonts with the function: PDF downloads do not depend on an external font service.
  const [regularBytes, boldBytes] = await Promise.all([
    readFile(path.join(process.cwd(), "public/fonts/NotoSans-Regular.ttf")),
    readFile(path.join(process.cwd(), "public/fonts/NotoSans-Bold.ttf")),
  ])
  const regular = await pdf.embedFont(regularBytes, { subset: true })
  const bold = await pdf.embedFont(boldBytes, { subset: true })
  const supported = new Set(regular.getCharacterSet())
  const clean = (value: unknown) =>
    Array.from(
      String(value ?? "")
        .normalize("NFC")
        .replace(/\r\n?/g, "\n"),
    )
      .map((char) =>
        char === "\n"
          ? char
          : char === "\t"
            ? "    "
            : supported.has(char.codePointAt(0)!)
              ? char
              : "?",
      )
      .join("")
  const code = String(quote.currency || "TRY").toUpperCase()
  const currency = code === "TRY" ? "TL" : code
  const decimal = new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  const amount = (value: unknown) =>
    `${decimal.format(number(value))} ${currency}`
  const quantity = (value: unknown) =>
    new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 }).format(
      number(value),
    )
  const items = (Array.isArray(quote.items) ? quote.items : []) as QuoteItem[]
  const reference = clean(quote.quote_number || "Teklif")
  const status = statusLabels[String(quote.status)] || "Teklif"
  pdf.setTitle(`${reference} | MegDev Hizmet Teklifi`)
  pdf.setAuthor("MegDev")
  pdf.setSubject("Hizmet kapsamı, fiyatlandırma ve teklif koşulları")
  pdf.setLanguage("tr-TR")
  pdf.setCreator("MegDev Teklifler")

  let page = pdf.addPage([W, H])
  let cursor = 0
  function box(
    x: number,
    top: number,
    width: number,
    height: number,
    color: RGB,
  ) {
    page.drawRectangle({ x, y: H - top - height, width, height, color })
  }
  function text(
    value: unknown,
    x: number,
    top: number,
    size = 10,
    font = regular,
    color = C.ink,
  ) {
    page.drawText(clean(value).replace(/\n/g, " "), {
      x,
      y: H - top - size,
      size,
      font,
      color,
    })
  }
  function fit(
    value: unknown,
    x: number,
    top: number,
    width: number,
    size = 10,
    font = regular,
    color = C.ink,
    right = false,
  ) {
    const str = clean(value).replace(/\n/g, " ")
    const actual = Math.min(
      size,
      width / Math.max(font.widthOfTextAtSize(str, 1), 1),
    )
    text(
      str,
      right ? x + width - font.widthOfTextAtSize(str, actual) : x,
      top,
      actual,
      font,
      color,
    )
  }
  function rule(top: number, x = M, width = WIDTH) {
    box(x, top, width, 0.65, C.line)
  }
  function lines(
    value: unknown,
    width: number,
    size: number,
    font: PDFFont = regular,
  ) {
    const result: string[] = []
    for (const paragraph of clean(value).split(/\r?\n/)) {
      let current = ""
      for (const word of paragraph.split(/\s+/).filter(Boolean)) {
        const candidate = current ? `${current} ${word}` : word
        if (font.widthOfTextAtSize(candidate, size) <= width) {
          current = candidate
          continue
        }
        if (current) {
          result.push(current)
          current = ""
        }
        // URLs and long words are broken by measured glyph width, never truncated.
        for (const char of word) {
          if (font.widthOfTextAtSize(current + char, size) > width && current) {
            result.push(current)
            current = ""
          }
          current += char
        }
      }
      result.push(current)
    }
    return result
  }
  function frame(first = false) {
    box(0, 0, W, H, C.paper)
    for (let i = 0; i < 3; i++) {
      page.drawSvgPath("M0 17 L6 0 H11 L5 17 Z", {
        x: M + i * 8.5,
        y: H - 36,
        color: C.orange,
      })
    }
    text("megdev", M + 33, 28, 22, bold)
    fit(reference, 305, 30, RIGHT - 305, 10, bold, C.ink, true)
    fit(
      status.toLocaleUpperCase("tr"),
      305,
      47,
      RIGHT - 305,
      8,
      bold,
      C.muted,
      true,
    )
    rule(73)
    cursor = 90
    if (first) {
      text("Hizmet teklifi", M - 2, cursor, 35, bold)
      page.drawCircle({
        x: M + bold.widthOfTextAtSize("Hizmet teklifi", 35) + 4,
        y: H - cursor - 32,
        size: 3.8,
        color: C.orange,
      })
      cursor += 62
    }
  }
  function next() {
    page = pdf.addPage([W, H])
    frame()
  }
  function ensure(height: number) {
    if (cursor + height > BOTTOM) next()
  }
  frame(true)
  const customer = [
    ...lines(
      quote.customer_company || quote.customer_name || "Belirtilmedi",
      275,
      12,
      bold,
    ).map((value) => ({ value, primary: true })),
    ...[
      quote.customer_company && quote.customer_name,
      quote.customer_email,
      quote.customer_phone,
    ]
      .filter(Boolean)
      .flatMap((v) =>
        lines(v, 275, 9.5).map((value) => ({ value, primary: false })),
      ),
  ]
  text("MÜŞTERİ", M, cursor, 8, bold, C.muted)
  text("DÜZENLEME", 345, cursor, 8, bold, C.muted)
  text("GEÇERLİLİK SONU", 455, cursor, 8, bold, C.muted)
  fit(date(quote.created_at), 345, cursor + 16, 103, 9.3, bold)
  fit(date(quote.valid_until), 455, cursor + 16, RIGHT - 455, 9.3, bold)
  cursor += 15
  for (const row of customer) {
    ensure(17)
    text(
      row.value,
      M,
      cursor,
      row.primary ? 12 : 9.5,
      row.primary ? bold : regular,
      row.primary ? C.ink : C.muted,
    )
    cursor += row.primary ? 18 : 14
  }
  cursor += 19
  function tableHeader() {
    ensure(90)
    box(M, cursor, WIDTH, 29, C.ink)
    text("HİZMET VE KAPSAM", M + 12, cursor + 9, 8, bold, C.paper)
    for (const [label, x, w] of [
      ["ADET", 301, 37],
      ["BİRİM FİYAT", 344, 95],
      ["TUTAR", 445, 96],
    ] as const)
      fit(label, x, cursor + 9, w, 8, bold, C.paper, true)
    cursor += 29
  }
  tableHeader()
  items.forEach((item, index) => {
    const [title, ...rest] = clean(item.description).split("\n")
    const desc = [
      ...lines(title, 222, 9.5, bold).map((value) => ({ value, head: true })),
      ...rest.flatMap((s) =>
        lines(s, 222, 9).map((value) => ({ value, head: false })),
      ),
    ]
    let offset = 0
    do {
      const min = 21 + Math.min(desc.length - offset, 3) * 13
      if (
        cursor + min > BOTTOM ||
        (desc.length * 13 + 21 < 220 &&
          !offset &&
          cursor + desc.length * 13 + 21 > BOTTOM)
      ) {
        next()
        tableHeader()
      }
      const count = Math.floor((BOTTOM - cursor - 21) / 13)
      const segment = desc.slice(offset, offset + count)
      const height = 21 + segment.length * 13
      text(
        offset ? "··" : String(index + 1).padStart(2, "0"),
        M + 10,
        cursor + 11,
        8,
        bold,
        C.rust,
      )
      segment.forEach(({ value, head }, j) =>
        text(
          value,
          M + 31,
          cursor + 10 + j * 13,
          head ? 9.5 : 9,
          head ? bold : regular,
          head ? C.ink : C.muted,
        ),
      )
      if (!offset) {
        fit(
          quantity(item.quantity),
          301,
          cursor + 10,
          37,
          9,
          regular,
          C.ink,
          true,
        )
        fit(
          amount(item.unit_price),
          344,
          cursor + 10,
          95,
          9,
          regular,
          C.ink,
          true,
        )
        fit(
          amount(number(item.quantity) * number(item.unit_price)),
          445,
          cursor + 10,
          96,
          9.5,
          bold,
          C.ink,
          true,
        )
      }
      cursor += height
      rule(cursor)
      offset += segment.length
    } while (offset < desc.length)
  })
  const totals: [string, string][] = [["Ara toplam", amount(quote.subtotal)]]
  if (number(quote.discount_total)) {
    const label =
      quote.discount_type === "percentage"
        ? "İndirim (%" + quantity(quote.discount_value) + ")"
        : "İndirim"
    totals.push(
      [label, "−" + amount(quote.discount_total)],
      [
        "KDV matrahı",
        amount(number(quote.subtotal) - number(quote.discount_total)),
      ],
    )
  }
  totals.push([
    "KDV (%" + quantity(quote.tax_rate) + ")",
    amount(quote.tax_total),
  ])
  const notes = clean(quote.notes).trim()
  const summaryHeight = totals.length * 18 + 66
  if (cursor + summaryHeight + (notes ? 50 : 0) > BOTTOM) next()
  else cursor += 12
  const top = cursor
  text("Fiyat özeti", M, top + 2, 14, bold)
  text("Para birimi  /  " + currency, M, top + 26, 8, regular, C.muted)
  for (const [label, value] of totals) {
    text(label, 300, cursor + 2, 9, regular, C.muted)
    fit(value, 394, cursor + 2, 147, 9, bold, C.ink, true)
    cursor += 18
  }
  cursor += 7
  box(290, cursor, RIGHT - 290, 40, C.orange)
  text("TOPLAM", 301, cursor + 14, 9, bold)
  fit(amount(quote.total), 376, cursor + 8, 165, 16, bold, C.ink, true)
  cursor += 57
  if (notes) {
    ensure(46)
    rule(cursor)
    cursor += 12
    text("Teklif notları", M, cursor, 13, bold)
    cursor += 24
    for (const line of lines(notes, WIDTH, 9.5)) {
      if (cursor + 14 > BOTTOM) {
        next()
        text("Teklif notları  /  Devam", M, cursor, 13, bold)
        cursor += 26
      }
      if (line) text(line, M, cursor, 9.5, regular, C.ink)
      cursor += line ? 14 : 6
    }
  }
  const pages = pdf.getPages()
  const token = String(quote.token || "")
  pages.forEach((current, i) => {
    page = current
    rule(772)
    text("megdev.com.tr", M, 785, 9, bold)
    text("destek@megdev.info", M, 801, 8.5, regular, C.muted)
    if (/^[a-zA-Z0-9_-]{16,128}$/.test(token)) {
      const x = 244,
        w = 127
      box(x, 784, w, 29, C.ink)
      text("Teklifi çevrimiçi aç", x + 11, 792, 9, bold, C.paper)
      page.drawSvgPath("M0 8 L8 0 M1 0 H8 V7", {
        x: x + w - 20,
        y: H - 794,
        borderColor: C.orange,
        borderWidth: 1.4,
      })
      const link = pdf.context.obj({
        Type: "Annot",
        Subtype: "Link",
        Rect: [x, H - 813, x + w, H - 784],
        Border: [0, 0, 0],
        A: {
          Type: "Action",
          S: "URI",
          URI: PDFString.of("https://megdev.com.tr/teklif/" + token),
        },
      })
      page.node.set(
        PDFName.of("Annots"),
        pdf.context.obj([pdf.context.register(link)]),
      )
    }
    fit(
      "SAYFA   " + (i + 1) + " / " + pages.length,
      400,
      792,
      RIGHT - 400,
      8,
      bold,
      C.muted,
      true,
    )
  })
  return pdf.save()
}

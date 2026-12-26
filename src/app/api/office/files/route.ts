import {
  authorize,
  fail,
  json,
  mail,
  read,
  result,
  sql,
  table,
  uuid,
} from "@/lib/office-store"
import { limited } from "@/lib/request-limit"
export async function POST(req: Request) {
  try {
    if (req.headers.get("x-meg-file") !== "1" || limited(req, "file", 8))
      fail("Yükleme sınırına ulaşıldı.", 429)
    const project = new URL(req.url).searchParams.get("project") || ""
    const admin = await authorize(project)
    const file = (await req.formData()).get("file")
    if (!(file instanceof File) || !file.size || file.size > 3000000)
      fail("En fazla 3 MB dosya seçin.")
    const bytes = Buffer.from(await file.arrayBuffer())
    const types: Record<string, string> = {
      "25504446": "pdf",
      "89504e47": "png",
      ffd8ff: "jpg",
    }
    const ext = Object.keys(types).find((x) =>
      bytes.subarray(0, 4).toString("hex").startsWith(x),
    )
    if (!ext) fail("PDF, JPG veya PNG yükleyin.")
    const name =
      file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[^\p{L}\d _-]/gu, "")
        .slice(0, 75) +
      "." +
      types[ext]
    const data = { name, source: admin ? "MegDev" : "Müşteri" }
    const inserted = await sql(
      "WITH f AS (INSERT INTO " +
        table +
        "(kind,project,data) SELECT 'file'," +
        uuid(project) +
        "," +
        json(data) +
        " WHERE (SELECT count(*) FROM " +
        table +
        " WHERE kind='file' AND project=" +
        uuid(project) +
        ")<40 RETURNING id) INSERT INTO public.meg_attachments SELECT id,decode('" +
        bytes.toString("base64") +
        "','base64') FROM f RETURNING id",
    )
    if (!inserted.length) fail("Projenin 40 dosyalık sınırına ulaşıldı.")
    if (!admin)
      await mail(
        "Proje dosyası",
        "Yeni dosya yüklendi. https://megdev.com.tr/admin/office",
      )
    return Response.json({ ok: true })
  } catch (e) {
    return result(e)
  }
}
export async function GET(req: Request) {
  try {
    const id = new URL(req.url).searchParams.get("id") || ""
    const file = await read("file", id)
    await authorize(file.project!)
    const [row] = await sql(
      "SELECT encode(content,'base64') FROM public.meg_attachments WHERE id=" +
        uuid(id),
    )
    return new Response(new Uint8Array(Buffer.from(row[0], "base64")), {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition":
          "attachment; filename*=UTF-8''" + encodeURIComponent(file.data.name),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (e) {
    return result(e)
  }
}

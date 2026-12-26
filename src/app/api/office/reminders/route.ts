import { mail, result, rows, sql, table, uuid } from "@/lib/office-store"
export async function GET(req: Request) {
  if (
    !process.env.CRON_SECRET ||
    req.headers.get("authorization") !== "Bearer " + process.env.CRON_SECRET
  )
    return new Response(null, { status: 401 })
  try {
    await sql(
      "DELETE FROM " +
        table +
        " WHERE (kind IN ('code','session') AND stamp<now()-interval '1 day') OR (kind='visit' AND stamp<now()-interval '31 days')",
    )
    const due = await rows(
      "SELECT m.id,m.data||jsonb_build_object('project',p.title) AS data FROM " +
        table +
        " m JOIN public.projects p ON p.id=m.project WHERE kind='renew' AND (data->>'date')::date BETWEEN current_date AND current_date+30 AND coalesce((data->>'reminded')::date,current_date-40) <= current_date - CASE WHEN (data->>'date')::date<=current_date+1 THEN 1 WHEN (data->>'date')::date<=current_date+7 THEN 6 ELSE 23 END",
    )
    if (due.length) {
      const sent = await mail(
        "Yaklaşan yenilemeler",
        due
          .map(({ data: d }) =>
            [d.project, d.type, d.title, d.date].join(" · "),
          )
          .join("\n") + "\nhttps://megdev.com.tr/admin/office",
      )
      if (!sent) return new Response(null, { status: 503 })
      await sql(
        "UPDATE " +
          table +
          " SET data=data||jsonb_build_object('reminded',current_date) WHERE id IN (" +
          due.map((r) => uuid(r.id)).join(",") +
          ")",
      )
    }
    return Response.json({ count: due.length })
  } catch (e) {
    return result(e)
  }
}

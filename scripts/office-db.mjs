export async function sql(sql, read_only = false) {
  const res = await fetch(
    "https://vkzrwkdgjqrsfhxwlxdy.hasura.eu-central-1.nhost.run/v2/query",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-hasura-admin-secret": process.env.NHOST_ADMIN_SECRET,
      },
      body: JSON.stringify({
        type: "run_sql",
        args: { sql, read_only, source: "default" },
      }),
      signal: AbortSignal.timeout(12000),
    },
  )
  const obj = await res.json().catch(() => null)
  if (!res.ok || !obj?.result_type)
    throw Error("Database status " + res.status + " " + obj?.code)
  return obj.result
}

if (
  process.env.MEG_OFFICE_SETUP === "1" &&
  process.env.VERCEL_ENV === "preview"
) {
  const { readFile } = await import("node:fs/promises")
  const check = await sql(
    "SELECT to_regclass('public.projects'),to_regclass('public.quotes'),to_regclass('public.nda_acceptances')",
    true,
  )
  console.log("Office schema prerequisites", check)
  if (!check[1].includes("projects")) throw Error("Projects unavailable")
  await sql(await readFile("scripts/office.sql", "utf8"))
  console.log(
    "Office tables ready",
    await sql("select count(*) from public.meg_office where false", true),
  )
}

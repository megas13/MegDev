import { createNhostClient } from "@nhost/nhost-js"

export const nhost = createNhostClient({
  subdomain: "vkzrwkdgjqrsfhxwlxdy",
  region: "eu-central-1",
})

const NHOST_ADMIN_SECRET = process.env.NHOST_ADMIN_SECRET

const NHOST_GRAPHQL_URL =
  "https://vkzrwkdgjqrsfhxwlxdy.graphql.eu-central-1.nhost.run/v1"

export async function adminRequest(query: string, variables?: Record<string, unknown>) {
  if(!NHOST_ADMIN_SECRET)throw new Error("Nhost configuration missing")
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10000)
  try {
    const res = await fetch(NHOST_GRAPHQL_URL, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "x-hasura-admin-secret": NHOST_ADMIN_SECRET!,
      },
      body: JSON.stringify({ query, variables }),
      signal: controller.signal,
    })
    const json = await res.json()
    if (!res.ok || json.errors?.length || !json.data) throw new Error("Veri işlemi tamamlanamadı.")
    return json.data
  } finally {
    clearTimeout(timeout)
  }
}

import { GET } from "./og-image.png/route"

export const alt = "MegDev | Kreatif Dijital Ajans"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function OpengraphImage() {
  return GET()
}

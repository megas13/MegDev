import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MegDev | Kreatif Dijital Ajans",
    short_name: "MegDev",
    description:
      "Web tasarımı, reklam yönetimi ve yazılımla markanızı doğru kitleyle buluşturuyoruz.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f8f7f2",
    theme_color: "#f8f7f2",
    lang: "tr",
    icons: [
      { src: "/favicon.png", sizes: "96x96", type: "image/png" },
      { src: "/megdevicon.png", sizes: "1254x1254", type: "image/png" },
    ],
  }
}


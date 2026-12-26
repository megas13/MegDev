import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { isLocale, basePath, preferredLocale, languageCookie, localizedHref } from "@/lib/i18n/config"

export async function proxy(req: NextRequest) {
  const host = (req.headers.get("host") ?? "").split(":")[0].toLowerCase()
  const rootDomain = (process.env.DEMO_ROOT_DOMAIN || "megdev.com.tr").toLowerCase()
  const suffix = `.${rootDomain}`

  if (host.endsWith(suffix) && !req.nextUrl.pathname.startsWith("/api/demo-pages/render/")) {
    const subdomain = host.slice(0, -suffix.length)
    if (subdomain && !subdomain.includes(".") && subdomain !== "www") {
      const url = req.nextUrl.clone()
      const rest = req.nextUrl.pathname === "/" ? "" : req.nextUrl.pathname
      url.pathname = `/api/demo-pages/render/${encodeURIComponent(subdomain)}${rest}`
      const requestHeaders = new Headers(req.headers)
      requestHeaders.set("x-megdev-demo-host", subdomain)
      return NextResponse.rewrite(url, { request: { headers: requestHeaders } })
    }
  }

  const pathname = req.nextUrl.pathname
  if (/^\/(api|_next)(\/|$)/.test(pathname) || /\.[a-z0-9]+$/i.test(pathname)) return NextResponse.next()
  const prefix = pathname.split("/")[1]
  // Keep canonical Turkish URLs stable, including requests rewritten by Next.
  const forwarded = req.headers.get("x-megdev-locale")
  const locale = isLocale(prefix) ? prefix : isLocale(forwarded) ? forwarded : "tr"
  if(!isLocale(prefix)&&!isLocale(forwarded)&&process.env.NODE_ENV==="production"&&req.method==="GET"){
    const preferred=preferredLocale(req.headers.get("accept-language"),req.cookies.get(languageCookie)?.value)
    if(preferred!=="tr"){
      const url=req.nextUrl.clone()
      url.pathname=localizedHref(pathname,preferred)
      const redirect=NextResponse.redirect(url)
      redirect.headers.set("Cache-Control","private, no-store")
      redirect.headers.set("Vary","Cookie, Accept-Language")
      return redirect
    }
  }
  const requestHeaders = new Headers(req.headers)
  requestHeaders.set("x-megdev-locale", locale)
  requestHeaders.set("x-megdev-path", basePath(pathname))
  if (isLocale(prefix)) {
    const url = req.nextUrl.clone()
    url.pathname = basePath(pathname)
    return NextResponse.rewrite(url, { request: { headers: requestHeaders } })
  }
  return NextResponse.next({ request: { headers: requestHeaders } })
}


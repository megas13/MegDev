"use client"
import { Agency } from "@/components/agency/frame"
import type { ReactNode } from "react"
import { usePathname } from "next/navigation"
import { MotionConfig } from "framer-motion"
import { basePath } from "@/lib/i18n/config"
export function SiteFrame({children}:{children:ReactNode}){
 const path=basePath(usePathname())
 if(path==="/panel-preview"||path==="/admin"||path.startsWith("/admin/"))return <div className="admin-site">{children}</div>
 return <MotionConfig reducedMotion="user"><Agency key={path}>{children}</Agency></MotionConfig>
}

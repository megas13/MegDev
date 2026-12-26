"use client"

import { T } from "@/components/i18n/text"
import type { ReactNode } from "react"



interface PageIntroProps {
  eyebrow: string
  title: string
  description?: string
  index?: string
  children?: ReactNode
}

export function PageIntro({eyebrow,title,description,children}:PageIntroProps){
 return <section className="agency"><div className="wrap inside"><div className="headline"><div className="tag"><svg><use href="#star"/></svg>{eyebrow}</div><h1><T>{title.replace(/\.$/,"")}</T><span>.</span></h1><p><T>{description}</T></p>{children}</div></div></section>
}
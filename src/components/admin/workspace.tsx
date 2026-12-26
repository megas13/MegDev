"use client"

import { basePath } from "@/lib/i18n/config"


import { T } from "@/components/i18n/text"
import { useState } from "react"
import Link from "@/components/i18n/link"
import { usePathname } from "next/navigation"
import "./studio.css"
import { cn } from "@/lib/utils"
import { ReceiptText, FileCode2, FileText, FolderKanban, Inbox, LogOut, LayoutDashboard, Menu, X, Kanban, ScrollText, Handshake } from "lucide-react"

const navItems = [
  { href: "/admin", label: "Genel Bakış", icon: LayoutDashboard },
  { href: "/admin/office", label: "İş Yönetimi", icon: Kanban },
  { href: "/admin/projects", label: "Projeler", icon: Kanban },
  { href: "/admin/quotes", label: "Teklifler", icon: ReceiptText },
  { href: "/admin/contracts", label: "Sözleşmeler", icon: ScrollText },
  { href: "/admin/referral-contracts", label: "Müşteri Bulma", icon: Handshake },
  { href: "/admin/blogs", label: "Bloglar", icon: FileText },
  { href: "/admin/portfolio", label: "Portföy", icon: FolderKanban },
  { href: "/admin/pages", label: "Sayfalar", icon: FileCode2 },
  { href: "/admin/messages", label: "Mesajlar", icon: Inbox },
]


export function Workspace({children,signOut}:{children:React.ReactNode;signOut?:()=>void}){
 const [open,setOpen]=useState(false)
 const current=usePathname()
 const pathname=signOut?basePath(current):"/admin"
 return <div className="studio" onKeyDown={e=>{if(e.key==="Escape")setOpen(false)}}>
 {open&&<button className="shade" aria-label="Menüyü kapat" onClick={()=>setOpen(false)}/>}
 <aside className={cn(open&&"shown")}>
 <div className="brand"><Link href="/"><em>{"///"}</em> megdev</Link><button onClick={()=>setOpen(false)} aria-label="Kapat"><X/></button></div>
 <nav>{navItems.map(({href,label,icon:Icon},i)=><div key={href}>
 {[0,3,6].includes(i)&&<small>{i===0?"ÇALIŞMA ALANI":i===3?"MÜŞTERİ İŞLERİ":"İÇERİK"}</small>}
 <Link href={href} aria-current={href===pathname?"page":undefined} onClick={()=>setOpen(false)}><Icon size={18}/><T>{label}</T></Link></div>)}</nav>
 {signOut?<button className="logout" onClick={signOut}><LogOut size={18}/> Çıkış yap</button>:<Link className="logout" href="/admin">Giriş ekranı ↗</Link>}
 </aside>
 <div className="desk"><header><button aria-label="Menü" onClick={()=>setOpen(true)}><Menu/></button>
 <span>{signOut?"Yönetim":"Örnek veriler"} &nbsp; / &nbsp; <b>{navItems.find(i=>i.href===pathname)?.label}</b></span>
 <Link href="/">Siteyi gör ↗</Link></header><main>{children}</main></div></div>
}

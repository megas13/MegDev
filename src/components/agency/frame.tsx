"use client"
import {T} from "@/components/i18n/text"
import {useState, type ReactNode} from "react"
import Link from "@/components/i18n/link"
import {useLanguage} from "@/components/i18n/provider"
import {usePathname} from "next/navigation"
import {basePath} from "@/lib/i18n/config"
import {siteConfig} from "@/constants"
import {Menu,X,ArrowUpRight,MessageCircle} from "lucide-react"
import {Visit} from "./stories"
import {Symbols} from "./art"
import "./agency.css"

const links=[["/","Ana Sayfa"],["/services","Hizmetler"],["/portfolio","Projeler"],["/about","Ajans"],["/processes","Süreç"],["/blog","Blog"]]
const customerLinks=[["/musteri","Müşteri paneli"],["/basla","Proje sihirbazı"],["/track","Proje takibi"],["/odeme","Ödeme"],["/downloads","İndirmeler"],["/subtrack","SubTrack"]]
export function Agency({children}:{children:ReactNode}){
 const {locale,t}=useLanguage()
 const [open,setOpen]=useState(false)
 const path=basePath(usePathname())
 const close=()=>setOpen(false)
 const editorial=["/basla","/musteri","/","/portfolio","/contact","/blog","/about","/processes","/services","/track","/downloads","/odeme","/gizlilik-sozlesmesi"].includes(path)||path.startsWith("/services/")||path.startsWith("/portfolio/")
 const light=["/kvkk","/kosullar","/subtrack-hesap-silme","/subtrack-gizlilik-sozlesmesi"].includes(path)
 return <div className="siteShell" id="top" onKeyDown={e=>{if(e.key==="Escape")close()}}>
 <div className="agency mast" onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))close()}}>
 <Symbols/>{editorial&&<Visit/>}
 <header className="wrap">
 <Link className="logo" href="/" aria-label="MegDev"><svg viewBox="0 0 54 36" fill="currentColor"><path d="M0 34 11 2h10L10 34zm16 0L27 2h10L26 34zm16 0L43 2h10L42 34z"/></svg>megdev</Link>
 <nav id="nav" className={open?"open":""} onClick={e=>{if((e.target as Element).closest("a"))close()}}>
 {links.map(([href,label])=><Link key={href} href={href} className={path===href||href==="/services"&&path.startsWith("/services/")||href==="/portfolio"&&path.startsWith("/portfolio/")?"active":""}><T>{label}</T></Link>)}
 </nav>
 <Link className="btn dark" aria-current={path==="/contact"?"page":undefined} href="/contact"><T>İletişime Geç</T> <ArrowUpRight/></Link>
 <button id="menu" aria-expanded={open} aria-controls="nav" aria-label={t("Menü")} onClick={()=>open?close():setOpen(true)}>{open?<X/>:<Menu/>}</button>
 </header>
 </div>
 <main key={path} onClick={close} className={editorial?"agency":light?"reading":"special"}>{children}</main>
 <div className="agency">
 {editorial&&path!=="/contact"&&path!=="/basla"&&<a className="quickChat" href={"https://wa.me/"+siteConfig.whatsapp.replace(/\D/g,"")} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><MessageCircle size={25}/></a>}
 <footer id="iletisim"><div className="wrap">
 <div className="footGrid"><div><Link href="/basla"><h2><T>Projeni anlat</T><span>↗</span></h2></Link>
 <a href={"mailto:"+siteConfig.email}>{siteConfig.email}</a><a href={"tel:"+siteConfig.whatsapp}>{siteConfig.phone}</a>
 <div className="footSocial">
 <a href={siteConfig.instagram}>Instagram ↗</a>
 <a href={siteConfig.linkedin}>LinkedIn ↗</a>
 </div>
 </div>
 <div><strong>MegDev</strong>{links.slice(1).map(([href,title])=><Link key={href} href={href}><T>{title}</T></Link>)}<Link href="/contact"><T>İletişim</T></Link></div>
 <div><strong><T>Müşteri alanı</T></strong>{customerLinks.map(([href,title])=><Link key={href} href={href}><T>{title}</T></Link>)}</div></div>
 <div className="footLine">
 <div className="footLegal">
 <Link href="/kvkk"><T>KVKK ve gizlilik</T></Link>
 <Link href="/gizlilik-sozlesmesi"><T>Gizlilik sözleşmesi</T></Link>
 <Link href="/kosullar"><T>Kullanım koşulları</T></Link>
 </div>
 <div className="languages" aria-label={t("Dil")}>{["tr","en","de"].map(lang=><a href={lang==="tr"?path:"/"+lang+(path==="/"?"":path)} key={lang} hrefLang={lang} aria-current={locale===lang?"page":undefined} onClick={()=>{document.cookie="megdev-language="+lang+"; Path=/; Max-Age=31536000; SameSite=Lax"}}>{lang.toUpperCase()}</a>)}</div><a href="#top"><T>Yukarı</T> ↑</a></div></div></footer></div>
 </div>
}

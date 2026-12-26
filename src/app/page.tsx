import {ToolLinks} from "@/components/agency/planner"
import {Stories} from "@/components/agency/stories"
import Image from "next/image"
import {T} from "@/components/i18n/text"
import {Projects} from "@/components/agency/projects"
import { GlassCube } from "@/components/sections/glass-cube"
import { ServiceList, Ticker } from "@/components/agency/list"
import Link from "@/components/i18n/link"

import {getLanguage} from "@/lib/i18n/server"
export default async function Home(){
 const {locale,t}=await getLanguage()
 const ring=locale==="tr"?"DİJİTAL AJANS":locale==="de"?"DIGITALAGENTUR":"DIGITAL AGENCY"
return <>
<section className="hero wrap">
<div className="copy">
<div className="tag"><svg><use href="#star"/></svg> <T>KREATİF DİJİTAL AJANS</T></div>
<h1><T>Dijitalde</T><br/><span><T>ses</T><svg viewBox="0 0 180 18"><path d="M2 14Q74 -4 177 7Q180 9 174 10Q83 7 3 18Z" fill="currentColor"/></svg></span> <T>getirin.</T></h1>
<p><T>Web tasarımı, reklam yönetimi ve yazılımla markanızı doğru kitleyle buluşturuyoruz.</T></p>
<div className="buttons"><Link className="btn orange" href="/basla"><T>Projeni Anlat</T> <svg><use href="#arrow"/></svg></Link><Link className="more" href="/portfolio"><T>İşlerimizi Gör</T> <svg><use href="#arrow"/></svg></Link></div>
</div>
<div className="visual">
<Image src="/meg.webp" width={1100} height={1100} preload unoptimized alt={t("Turuncu kulaklık ve siyah güneş gözlüğü takan mermer heykel")} />
<svg className="rays" viewBox="0 0 110 100" aria-hidden="true"><path d="M10 54 25 4Q31 0 32 6L15 56ZM34 66 88 21Q97 19 94 28L37 71ZM50 86l53 -9q7 2 3 9l-56 6Z"/></svg>
<svg className="curl" viewBox="0 0 170 125" aria-hidden="true"><path d="M166 9C137 92 36 112 50 62C61 24 124 79 8 106M29 81 6 106 39 118" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/></svg>
<Link href="#hizmetler" className="seal" aria-label={t("Hizmetlerimize kaydır")}><svg viewBox="0 0 120 120"><defs><path id="circle" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1 -86 0"/></defs><text><textPath href="#circle" textLength="269">MEGDEV • {ring} • MEGDEV • {ring} • </textPath></text><path d="M60 36v47M40 64l20 20 20-20" stroke="currentColor" strokeWidth="4" fill="none"/></svg></Link>
</div>
</section>
<Ticker />
<ToolLinks/>
<section className="wrap section" id="hizmetler">
<div className="tag"><svg><use href="#star"/></svg> <T>HİZMETLERİMİZ</T></div>
<h2><T>Neler yapıyoruz</T><span>?</span></h2>
<ServiceList compact />
<Link className="btn dark" href="/services"><T>Tüm hizmetler</T> ↗</Link>
</section>
<Projects connected={Boolean(process.env.NHOST_ADMIN_SECRET)} compact/>
<Stories/>
<section className="wrap section" id="ajans"><div>
<div className="tag"><svg><use href="#star"/></svg> <T>AJANS</T></div>
<h2><T>Biz MegDev’iz</T><span>.</span></h2>
<p><T>Bir reklamın ilk karesinden web sitenizdeki son tıklamaya kadar tüm süreci birlikte tasarlıyoruz. Tasarımcılarımız, yazılımcılarımız ve reklam ekibimiz aynı masada çalışıyor.</T></p><Link className="more" href="/about"><T>Ajansı tanı</T> ↗</Link></div><div className="cube"><strong>MEG<span>DEV</span></strong><GlassCube/><small><T>Sürükle ve döndür</T> ↻</small></div>
</section>
</>
}

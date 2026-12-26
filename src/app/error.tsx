"use client"
import {T} from "@/components/i18n/text"
import {Intro} from "@/components/agency/intro"
import Link from "@/components/i18n/link"
export default function ErrorPage({reset}:{reset:()=>void}){
 return <div className="agency"><div className="wrap inside">
 <Intro label="MEGDEV" title="Sayfa yüklenemedi" description="Lütfen tekrar deneyin veya bize ulaşın."/>
 <div className="buttons"><button onClick={reset} className="btn dark"><T>Tekrar dene</T> ↻</button><Link href="/contact"><T>İletişim</T> ↗</Link></div>
 </div></div>
}

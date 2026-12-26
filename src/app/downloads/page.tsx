import {T} from "@/components/i18n/text"
import { localizeMetadata } from "@/lib/i18n/server"

import type { Metadata } from "next"
import { ArrowRight, ExternalLink, Smartphone } from "lucide-react"
import Link from "@/components/i18n/link"

import {Intro} from "@/components/agency/intro"

const downloads = [
  {
    name: "SubTrack",
    description: "Android APK — En son sürüm · 68 MB · 29 Ağustos 2026",
    href: "https://github.com/megas13/MegDev/raw/refs/heads/main/public/downloads/SubTrack-release.apk",
    fileName: "SubTrack-release.apk",
  },
  {
    name: "NexCounter",
    description: "Android · Güncel sürüm için bizimle iletişime geçin.",
    href: "/contact",
    fileName: "NexCounter.apk",
  },
]

const sourceMetadata: Metadata = {
  title: "İndirmeler",
  description: "Meg Dev mobil uygulamalarını indirin.",
}

export default function DownloadsPage() {
  return (
<div className="wrap inside"><Intro label="UYGULAMALAR" title="İndirmeler"/>
 <div className="grid">{downloads.map(d=><article className="sheet" key={d.name}><Smartphone size={38}/><h3>{d.name}</h3><p><T>{d.description}</T></p>
 {d.href==="/contact"?<Link href="/contact" className="btn dark"><T>Destek al</T> <ArrowRight/></Link>:<><a href={d.href} download={d.fileName} className="btn dark"><T>İndir</T> <ExternalLink/></a><Link className="more" href="/subtrack"><T>Uygulamayı incele</T> ↗</Link></>}</article>)}</div>
 </div>)
}
export async function generateMetadata(){return localizeMetadata(sourceMetadata)}

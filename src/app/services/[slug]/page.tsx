import {JsonLd} from "@/components/seo/json-ld"
import {serviceJsonLd,breadcrumbJsonLd} from "@/lib/seo"
import {getLanguage} from "@/lib/i18n/server"
import {localizeMetadata} from "@/lib/i18n/server"
import {T} from "@/components/i18n/text"
import {catalog} from "@/components/agency/catalog"
import {notFound} from "next/navigation"
import Link from "@/components/i18n/link"
import {Globe2,Megaphone,MessagesSquare,ShoppingBag,Code2,Search,Smartphone,Users,BrainCircuit,ArrowUpRight} from "lucide-react"
type Props={params:Promise<{slug:string}>}
export function generateStaticParams(){return catalog.map(({slug})=>({slug}))}
export async function generateMetadata({params}:Props){
 const {slug}=await params
 const s=catalog.find(item=>item.slug===slug)
 return s?localizeMetadata({title:s.title,description:s.description}):{}
}
export default async function Detail({params}:Props){
 const {slug}=await params
 const i=catalog.findIndex(item=>item.slug===slug)
 if(i<0)notFound()
 const s=catalog[i],next=catalog[(i+1)%catalog.length]
 const {locale,t}=await getLanguage()
 const Icon=[Globe2,Megaphone,MessagesSquare,ShoppingBag,Code2,Search,Smartphone,Users,BrainCircuit][i]
 return <div className="wrap service">
 <JsonLd data={{"@context":"https://schema.org","@graph":[serviceJsonLd(s,locale,t),breadcrumbJsonLd([{name:"MegDev",path:"/"},{name:t("Hizmetler"),path:"/services"},{name:t(s.title),path:"/services/"+slug}],locale)]}}/>
 <section className="section intro"><div>
 <Link className="tag" href="/services"><T>← TÜM HİZMETLER / 0</T>{i+1}</Link>
 <h1><T>{s.title}</T><span>.</span></h1><p><T>{s.description}</T></p>
 <Link className="btn dark" href={"/contact?service="+s.slug}><T>Teklif al</T> <ArrowUpRight/></Link></div>
 <div className="stamp"><Icon strokeWidth={1.3}/></div></section>
 <section className="section split"><div><div className="tag"><T>01 / KAPSAM</T></div><h2><T>Neler dahil</T><span>?</span></h2><p><T>{s.outcome}</T></p></div>
 <ul>{s.features.map(f=><li key={f}><svg><use href="#star"/></svg><T>{f}</T></li>)}</ul></section>
 <section className="section split"><div><div className="tag"><T>02 / SÜREÇ</T></div><h2><T>Nasıl ilerliyoruz</T><span>?</span></h2></div>
 <ol>{s.process.map((f,n)=><li key={f}><small>0{n+1}</small><T>{f}</T></li>)}</ol></section>
 <div className="tools">{s.technologies.map(t=><b key={t}><T>{t}</T></b>)}</div>
 <Link className="nextLink" href={"/services/"+next.slug}><div className="tag"><T>SIRADAKİ HİZMET</T></div><h2><T>{next.title}</T> ↗</h2></Link></div>
}

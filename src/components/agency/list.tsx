import {T} from "@/components/i18n/text"
import Link from "@/components/i18n/link"
import {ArrowUpRight} from "lucide-react"
import {catalog} from "./catalog"
export function Ticker(){return <div className="strip" aria-hidden="true"><div id="ticker">{[...catalog,...catalog].map((s,i)=><div key={i} style={{display:"flex",alignItems:"center"}}><svg><use href="#star"/></svg><T>{s.title}</T></div>)}</div></div>}
export function ServiceList({compact=false}:{compact?:boolean}){
 return <div className="items">{catalog.slice(0,compact?6:catalog.length).map((s,i)=>
 <Link key={s.slug} href={"/services/"+s.slug}><small>0{i+1}</small><b><T>{s.title}</T></b>{!compact&&<p><T>{s.description}</T></p>}<ArrowUpRight/></Link>)}</div>
}

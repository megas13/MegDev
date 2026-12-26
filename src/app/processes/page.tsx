import {JsonLd} from "@/components/seo/json-ld"
import {faqJsonLd} from "@/lib/seo"
import {faqs} from "@/constants"
import {getLanguage} from "@/lib/i18n/server"
import {localizeMetadata} from "@/lib/i18n/server"
import {T} from "@/components/i18n/text"
import {Intro,Questions} from "@/components/agency/intro"
import {processes} from "@/constants"
import Link from "@/components/i18n/link"
export async function generateMetadata(){return localizeMetadata({title:"Çalışma sürecimiz"})}
export default async function Processes(){const {locale,t}=await getLanguage();return <><div className="wrap inside">
<Intro label="SÜREÇ" title="Çalışma sürecimiz" description="İlk görüşmeden yayına kadar her aşamada neyi teslim edeceğimizi birlikte belirliyoruz."/>
<div className="steps">{processes.map(p=><article key={p.id}><small>0{p.id}</small><h3><T>{p.title}</T></h3><p><T>{p.description}</T></p></article>)}</div>
<Link className="btn dark" href="/track"><T>Projemi takip et</T> ↗</Link></div><JsonLd data={faqJsonLd(faqs.map(f=>({question:t(f.question),answer:t(f.answer)})),locale,"/processes")}/><Questions/></>}

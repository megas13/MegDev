import {localizeMetadata} from "@/lib/i18n/server"
import {T} from "@/components/i18n/text"
import {Intro} from "@/components/agency/intro"
import {GlassCube} from "@/components/sections/glass-cube"
import {whyUs} from "@/constants"
import Link from "@/components/i18n/link"
export async function generateMetadata(){return localizeMetadata({title:"Ajans"})}
export default function About(){return <div className="wrap inside">
<section id="ajans"><div><Intro label="AJANS" title="Biz MegDev’iz" description="Kayseri’de web tasarımı, reklam yönetimi ve yazılım üzerine çalışıyoruz. Bir kampanyayı planlarken reklamı gören kişinin web sitesinde neyle karşılaşacağını da tasarlıyoruz."/>
<Link className="btn dark" href="/processes"><T>Nasıl çalışıyoruz?</T> ↗</Link></div><div className="cube"><strong>MEG<span>DEV</span></strong><GlassCube/><small><T>Sürükle ve döndür</T> ↻</small></div></section>
<section className="section"><h2><T>Birlikte çalışmak</T><span>.</span></h2><div className="steps">{whyUs.map(w=><article key={w.id}><small>0{w.id}</small><h3><T>{w.title}</T></h3><p><T>{w.description}</T></p></article>)}</div></section>
</div>}

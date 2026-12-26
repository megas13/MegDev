import {localizeMetadata} from "@/lib/i18n/server"
import {ToolLinks} from "@/components/agency/planner"
import {T} from "@/components/i18n/text"
import {ServiceList} from "@/components/agency/list"
export async function generateMetadata(){return localizeMetadata({title:"Hizmetlerimiz",description:"Web tasarımı, reklam yönetimi, sosyal medya ve özel yazılım hizmetleri."})}
export default function Services(){
return <section className="wrap section service"><div className="tag"><svg><use href="#star"/></svg><T>MEGDEV / 01—09</T></div>
<h1><T>Hizmetlerimiz</T><span>.</span></h1><ServiceList/><ToolLinks/></section>
}


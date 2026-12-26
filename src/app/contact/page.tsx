import {JsonLd} from "@/components/seo/json-ld"
import {faqJsonLd} from "@/lib/seo"
import {faqs} from "@/constants"
import {localizeMetadata} from "@/lib/i18n/server"
import {Questions} from "@/components/agency/intro"
import {ContactSection} from "@/components/sections/contact-section"
import {catalog} from "@/components/agency/catalog"
import {getLanguage} from "@/lib/i18n/server"
export async function generateMetadata(){return localizeMetadata({title:"İletişim",description:"Web tasarımı, reklam ve yazılım projeleriniz için MegDev ekibinden teklif alın."})}
export default async function Contact({searchParams}:{searchParams:Promise<{service?:string}>}){
 const {service}=await searchParams
 const selected=catalog.find(item=>item.slug===service)
 const {locale,t}=await getLanguage()
 return <><ContactSection key={service} subject={selected?t(selected.title):""}/><JsonLd data={faqJsonLd(faqs.map(f=>({question:t(f.question),answer:t(f.answer)})),locale,"/contact")}/><Questions/></>
}

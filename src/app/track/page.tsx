import {localizeMetadata} from "@/lib/i18n/server"
import {Access} from "@/components/agency/access"
export async function generateMetadata(){return localizeMetadata({title:"Proje takibi",robots:{index:false}})}
export default function Track(){return <Access/>}

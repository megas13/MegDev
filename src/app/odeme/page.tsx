import {localizeMetadata} from "@/lib/i18n/server"
import {IBANSection} from "@/components/sections/iban-section"
export async function generateMetadata(){return localizeMetadata({title:"Ödeme"})}
export default function Payment(){return <div className="wrap inside"><IBANSection/></div>}

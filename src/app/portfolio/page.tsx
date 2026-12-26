import {localizeMetadata} from "@/lib/i18n/server"
import {Projects} from "@/components/agency/projects"
import {Stories} from "@/components/agency/stories"
import {Intro} from "@/components/agency/intro"
export async function generateMetadata(){return localizeMetadata({title:"Projeler"})}
export default function Portfolio(){return <div className="wrap inside"><Intro label="PORTFOLYO" title="Projelerimiz"/><Projects connected={Boolean(process.env.NHOST_ADMIN_SECRET)}/><Stories/></div>}

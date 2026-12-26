import {cache} from "react"
import {notFound} from "next/navigation"
import Image from "next/image"
import Link from "@/components/i18n/link"
import {adminRequest} from "@/lib/nhost"
import {GET_PORTFOLIO} from "@/lib/nhost-graphql"
import {localizeMetadata} from "@/lib/i18n/server"
import {T} from "@/components/i18n/text"

type Props={params:Promise<{id:string}>}
const project=cache(async(id:string)=>{
 if(!process.env.NHOST_ADMIN_SECRET||!(/^[a-f0-9-]{36}$/i.test(id)))notFound()
 const p=(await adminRequest(GET_PORTFOLIO,{id})).portfolio_projects_by_pk
 if(!p)notFound()
 return p
})
export async function generateMetadata({params}:Props){
 const p=await project((await params).id)
 return localizeMetadata({title:p.title,description:p.description?.slice(0,160)})
}
export default async function Project({params}:Props){
 const p=await project((await params).id)
 const image=p.image_url?.replace(/^https:\/\/vkzrwkdgjqrsfhxwlxdy\.storage\.eu-central-1\.nhost\.run\/v1\/files\//,"/api/upload/")
 return <div className="wrap inside">
 <Link href="/portfolio" className="tag">← <T>Projeler</T></Link>
 <div className="headline"><h1>{p.title}<span>.</span></h1><p>{p.category}</p></div>
 {image&&<div className="workCover"><Image src={image} alt={p.title} fill unoptimized/></div>}
 <p style={{whiteSpace:"pre-line",maxWidth:"46em"}}>{p.description}</p>
 <div className="chips">{p.technologies?.map((t:string)=><b key={t}>{t}</b>)}</div>
 {/^https?:\/\//i.test(p.project_url)&&<a className="btn dark" href={p.project_url} target="_blank" rel="noopener noreferrer"><T>Projeyi aç</T> ↗</a>}
 </div>
}

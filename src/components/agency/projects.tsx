"use client"
import {T} from "@/components/i18n/text"
import {useState,useEffect} from "react"
import Image from "next/image"
import {ArrowUpRight} from "lucide-react"
import Link from "@/components/i18n/link"
type Work={id:string|number;title:string;category:string|null;description:string;technologies:string[];project_url?:string;image_url?:string;featured?:boolean}
export function Projects({compact=false,connected=false}:{compact?:boolean;connected?:boolean}){
 const [rows,setRows]=useState<Work[]|null>(connected?null:[])
 const [category,select]=useState("Tümü")
 const [failed,fail]=useState(false)
 useEffect(()=>{
 if(!connected)return
 const c=new AbortController()
 fetch("/api/portfolio",{signal:c.signal,cache:"no-store"}).then(async r=>{
 if(!r.ok)throw Error()
 const items:Work[]=await r.json()
 setRows(items.sort((a,b)=>Number(!!b.featured)-Number(!!a.featured)))
 }).catch(()=>{if(!c.signal.aborted)fail(true)})
 return ()=>c.abort()
 },[connected])
 if(compact&&(failed||!rows?.length))return null
 if(failed)return <p role="status"><T>Projeler yüklenemedi. Lütfen daha sonra tekrar deneyin.</T></p>
 if(!rows)return <p role="status"><T>Projeler yükleniyor…</T></p>
 if(!rows.length)return <p><T>Projelerimizi yakında burada paylaşacağız.</T></p>
 const tags=["Tümü",...new Set(rows.flatMap(p=>p.category?[p.category]:[]))]
 const grid=<>
 {!compact&&<div className="filters">{tags.map(t=><button key={t} aria-pressed={t===category} onClick={()=>select(t)}>{t}</button>)}</div>}
 <div className="grid works">{rows.filter(p=>category==="Tümü"||category===p.category).slice(0,compact?2:undefined).map(p=>
 <article key={p.id}>
 <Link href={"/portfolio/"+p.id}><div className={"poster art"+(rows.indexOf(p)%5)}>{p.image_url?<Image fill unoptimized sizes="(max-width: 960px) 100vw, 45vw" src={p.image_url} alt={p.title}/>:<strong>{p.title.split(" ")[0]}</strong>}</div>
 <h3>{p.title} ↗</h3></Link>
 {compact?<p>{p.technologies?.slice(0,2).join(" · ")||p.category}</p>:<>
 <p>{p.description}</p>
 <div className="chips">{p.technologies?.map(t=><b key={t}>{t}</b>)}</div>
 {p.project_url&&/^https?:\/\//i.test(p.project_url)&&<a className="more" href={p.project_url} target="_blank" rel="noopener noreferrer"><T>Projeyi aç</T> <ArrowUpRight/></a>}
 </>}
 </article>)}</div></>
 if(!compact)return grid
 return <section className="wrap section" id="projeler">
 <div className="tag"><svg><use href="#star"/></svg> <T>PORTFOLYO</T></div>
 <h2><T>Seçili işler</T><span>.</span></h2>
 {grid}
 <Link className="more" href="/portfolio"><T>Tüm projeler</T> ↗</Link>
 </section>
}

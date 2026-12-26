"use client"
import {useState} from "react"
import Image from "next/image"
import {AppWindow, BrainCircuit, Smartphone} from "lucide-react"
import {useLanguage} from "@/components/i18n/provider"

type Props={title:string;date:string;author:string;excerpt:string;id?:string;body?:string;image?:string;index:number}
export function Article({title,date,author,excerpt,id,body,image,index}:Props){
 const [text,setText]=useState(body)
 const {t}=useLanguage()
 const Icon=[AppWindow,BrainCircuit,Smartphone][index%3]
 return <details name="article" className="story" onToggle={async e=>{
 if(!e.currentTarget.open||!id||text)return
 try{
 const r=await fetch("/api/blog/"+encodeURIComponent(id))
 const item=await r.json()
 if(!r.ok||!item.published)throw Error()
 setText(item.content?.replace(/<br\s*\/?>|<\/p>/gi,"\n").replace(/<[^>]*>/g,"")||excerpt)
 }catch{setText(t("Yazı yüklenemedi."))}
 }}><summary>
 <div className={"thumbnail tone"+index%3}>{image?<Image fill unoptimized src={image} alt=""/>:<Icon strokeWidth={1.4}/>}</div>
 <div><time>{date}</time>{id?title:t(title)}</div></summary>
 <p>{id?excerpt:t(excerpt||"")}</p><p>{text?(id?text:t(text)):t("Yükleniyor…")}</p><b>{author}</b></details>
}

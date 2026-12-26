"use client"
import {T} from "@/components/i18n/text"
import {useState} from "react"
import Link from "@/components/i18n/link"
import {useRouter} from "next/navigation"
import {localizedHref} from "@/lib/i18n/config"
import {useLanguage} from "@/components/i18n/provider"
import {Intro} from "./intro"
export function Access({contract=false}:{contract?:boolean}){
 const [error,setError]=useState(false)
 const {locale,t}=useLanguage()
 const router=useRouter()
 const route=contract?"gizlilik-sozlesmesi":"track"
 return <div className="wrap inside access">
 <Intro label="MÜŞTERİ ALANI" title={contract?"Gizlilik sözleşmesi":"Proje takibi"} description={contract?"Size iletilen müşteri kodunu veya sözleşme bağlantısını girin.":"Projenizin güncel aşamasını görmek için takip kodunuzu veya size gönderilen bağlantıyı girin."}/>
 <form className="sheet" onSubmit={e=>{
 e.preventDefault()
 const input=String(new FormData(e.currentTarget).get("code")).trim()
 const parts=input.split(/[?#]/)[0].split("/").filter(Boolean)
 const code=parts.at(-1)||""
 if(!/^[a-zA-Z0-9_-]+$/.test(code)||code.length<(contract?8:1)||(parts.length>1&&parts.at(-2)!==route)){setError(true);return}
 router.push(localizedHref("/"+route+"/"+encodeURIComponent(code),locale))
 }}>
 <label>{t(contract?"Müşteri kodu veya bağlantı":"Takip kodu veya bağlantı")}<input name="code" autoComplete="off" required onChange={()=>setError(false)} placeholder={t("Kodu veya bağlantıyı yapıştırın")}/></label>
 {error&&<p role="alert"><T>Lütfen geçerli bir kod veya bağlantı girin.</T></p>}
 <button className="btn dark">{t(contract?"Sözleşmeye devam et":"Projemi görüntüle")} ↗</button>
 <Link className="more" href="/contact"><T>Bağlantım yok, destek al</T> ↗</Link>
 </form></div>
}

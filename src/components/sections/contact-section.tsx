"use client"

import { T, LocalizedElement } from "@/components/i18n/text"
import { useState, type FormEvent, useRef } from "react"
import emailjs from "@emailjs/browser"
import { Intro } from "@/components/agency/intro"
import { Clock, Loader2, Mail, MapPin, MessageCircle, Phone, Send, ArrowUpRight } from "lucide-react"
import { siteConfig } from "@/constants"

export function ContactSection({subject=""}:{subject?:string}) {
  const form = useRef<HTMLFormElement>(null)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject,
    message: "",
  })
  const [loading, setLoading] = useState(false)
  const [failed,setFailed]=useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.current||loading) return
    setFailed(false)
    setLoading(true)
    try {
      const res=await fetch("/api/messages",{
        method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(formData)
      })
      if(res.status===503){
        // Existing EmailJS template is a fallback when neither server channel is available.
        await emailjs.sendForm("service_ckoiehh","template_hlabb18",form.current,"D6k1lT8mhR4rjyNoD")
      }else if(!res.ok||!(await res.json()).ok){throw Error("Contact failed")}
      setSubmitted(true)
    } catch (err) {
      console.error("Gönderme hatası:", err)
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  const contactInfo = [
    { icon: <Phone className="w-5 h-5" />, label: "Telefon", value: siteConfig.phone, href: `tel:${siteConfig.phone}` },
    { icon: <Mail className="w-5 h-5" />, label: "E-posta", value: siteConfig.email, href: `mailto:${siteConfig.email}` },
    { icon: <MapPin className="w-5 h-5" />, label: "Adres", value: siteConfig.address },
    { icon: <Clock className="w-5 h-5" />, label: "Çalışma Saatleri", value: siteConfig.workingHours },
  ]


 return <section className="wrap inside contactPage">
 <div><Intro label="İLETİŞİM" title="Hadi konuşalım" description="Aklınızdaki projeyi anlatın. Kapsamı, takvimi ve bütçeyi birlikte netleştirelim."/>
 {contactInfo.map(info=><div key={info.label} className="contactRow">{info.icon}<div><small><T>{info.label}</T></small>{info.href?<a href={info.href}>{info.value}</a>:info.value}</div>
 {info.label==="E-posta"&&<button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(siteConfig.email);setCopied(true);setTimeout(()=>setCopied(false),2000)}catch{window.prompt("E-posta adresi",siteConfig.email)}}}><T>{copied?"Kopyalandı":"Kopyala"}</T></button>}</div>)}
 <a className="more" href={"https://wa.me/"+siteConfig.whatsapp.replace(/\D/g,"")} target="_blank" rel="noopener noreferrer"><MessageCircle/> <T>WhatsApp’tan yaz</T> <ArrowUpRight/></a></div>
 <div className="sheet">{submitted?<div role="status"><Send/><h3><T>Mesajınız alındı.</T></h3><p><T>En kısa sürede size dönüş yapacağız.</T></p></div>:<>
 <h3><T>{subject?"Teklif iste":"Projeni anlat"}</T><span>.</span></h3>
 <form ref={form} onSubmit={handleSubmit}><div className="pair">
                  <div ><label htmlFor="contact-name"><T>{"Adınız Soyadınız *"}</T></label><LocalizedElement as="input" id="contact-name" type="text" name="name" maxLength={120} required autoComplete="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}  placeholder="Adınız Soyadınız" /></div>
                  <div ><label htmlFor="contact-email"><T>{"E-posta Adresiniz *"}</T></label><LocalizedElement as="input" id="contact-email" type="email" name="email" maxLength={254} required autoComplete="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}  placeholder="ornek@email.com" /></div>
                </div>
                <div className="pair">
                  <div ><label htmlFor="contact-phone"><T>{"Telefon"}</T></label><LocalizedElement as="input" id="contact-phone" type="tel" name="phone" maxLength={40} autoComplete="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })}  placeholder="05xx xxx xx xx" /></div>
                  <div ><label htmlFor="contact-subject"><T>{"Konu *"}</T></label><LocalizedElement as="input" id="contact-subject" type="text" name="subject" maxLength={180} required value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })}  placeholder="Proje başlığı" /></div>
                </div>
                <div ><label htmlFor="contact-message"><T>{"Mesajınız *"}</T></label><LocalizedElement as="textarea" id="contact-message" name="message" maxLength={5000} required rows={4} value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })}  placeholder="Projeniz hakkında kısa bilgi verin..." /></div>
                
 {failed&&<p role="alert"><T>Gönderim doğrulanamadı. Lütfen e-posta veya telefonla bize ulaşın.</T></p>}
 <button className="btn dark" disabled={loading}>{loading?<><Loader2 className="animate-spin"/> <T>Gönderiliyor…</T></>:<><T>Mesajı gönder</T> <ArrowUpRight/></>}</button></form></>}</div></section>
}

import {T} from "@/components/i18n/text"
import {faqs} from "@/constants"
export function Intro({label,title,description}:{label:string;title:string;description?:string}){
 return <div className="headline"><div className="tag"><svg><use href="#star"/></svg><T>{label}</T></div>
 <h1><T>{title}</T><span>.</span></h1>{description&&<p><T>{description}</T></p>}</div>
}
export function Questions(){
 return <section className="wrap section questions"><h2><T>Sık sorulan sorular</T><span>.</span></h2>
 {faqs.map(f=><details key={f.id} name="faq"><summary><T>{f.question}</T></summary><p><T>{f.answer}</T></p></details>)}</section>
}

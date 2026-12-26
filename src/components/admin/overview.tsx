import Link from "@/components/i18n/link"
import {ArrowUpRight,Inbox,FileText,FolderKanban} from "lucide-react"
export type Stats={blogs:number;portfolio:number;messages:number;unread:number;recent:{name:string;subject:string;read:boolean}[]}
export function Overview({stats}:{stats?:Stats}){
 const cards=[
 {name:"Mesajlar",value:stats?.messages,icon:Inbox,path:"messages"},
 {name:"Portföy",value:stats?.portfolio,icon:FolderKanban,path:"portfolio"},
 {name:"Blog yazıları",value:stats?.blogs,icon:FileText,path:"blogs"}]
 return <div className="overview"><h1>Genel bakış<span>.</span></h1>
 <div className="metrics">{cards.map(({name,value,icon:Icon,path})=>
 <Link key={name} href={"/admin/"+path}><Icon/><span>{name}</span><ArrowUpRight/><strong>{value??"—"}</strong>
 {path==="messages"&&stats&&<small>{stats.unread} okunmamış</small>}</Link>)}</div>
 <div className="columns"><section><h2>Son mesajlar</h2>
 {stats?.recent.map((r,i)=><Link key={i} href="/admin/messages"><b>{r.name}</b><span>{r.subject}</span>{!r.read&&<small>Yeni</small>}</Link>)}
 {stats&&!stats.recent.length&&<p>Henüz mesaj yok.</p>}
 <Link href="/admin/messages">Gelen kutusu <ArrowUpRight/></Link></section>
 <section><h2>Hızlı erişim</h2>
 {[["Projeler","projects"],["Teklifler","quotes"],["Sözleşmeler","contracts"],["Sayfalar","pages"]].map(([title,p])=><Link key={p} href={"/admin/"+p}>{title}<ArrowUpRight/></Link>)}</section>
 </div></div>
}

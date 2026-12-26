"use client"
import {useState} from "react"
import Link from "@/components/i18n/link"
import {AuthProvider,useAuth} from "@/components/admin/auth-provider"
import {Workspace} from "@/components/admin/workspace"
import {Eye,EyeOff,ArrowUpRight} from "lucide-react"

function AdminShell({children}:{children:React.ReactNode}){
 const {isAuthenticated,isLoading,signIn,signOut}=useAuth()
 const [visible,toggle]=useState(false)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState<string|null>(null)
 if(isLoading)return <div className="login">Yükleniyor…</div>
 if(isAuthenticated)return <Workspace signOut={signOut}>{children}</Workspace>
 return <div className="login">
 <div className="cover"><div>Ajans<br/>merkezi<span>.</span></div><img src="/meg.webp" alt=""/></div>
 <form onSubmit={async e=>{
   e.preventDefault()
   const password=String(new FormData(e.currentTarget).get("password"))
   setBusy(true);setError(null)
   try{setError(await signIn(password))}catch{setError("Bağlantı kurulamadı. Tekrar deneyin.")}finally{setBusy(false)}
 }}>
 <Link className="brand" href="/"><em>{"///"}</em> megdev</Link>
 <h1>Yönetici girişi</h1>
 <label htmlFor="password">Şifre</label>
 <div className="field"><input name="password" id="password" type={visible?"text":"password"} autoComplete="current-password" required/>
 <button type="button" aria-label={visible?"Şifreyi gizle":"Şifreyi göster"} onClick={()=>toggle(!visible)}>{visible?<EyeOff/>:<Eye/>}</button></div>
 {error&&<p role="alert">{error}</p>}
 <button disabled={busy}>{busy?"Kontrol ediliyor…":"Giriş yap"} <ArrowUpRight/></button>
 {process.env.NODE_ENV==="development"&&<Link className="sample" href="/panel-preview">Örnek verilerle paneli incele ↗</Link>}
 </form></div>
}
export default function AdminLayout({children}:{children:React.ReactNode}){
 return <AuthProvider><AdminShell>{children}</AdminShell></AuthProvider>
}
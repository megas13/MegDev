"use client"
import {useEffect,useState} from "react"
import {Overview,type Stats} from "@/components/admin/overview"
export default function Dashboard(){
 const [stats,setStats]=useState<Stats>()
 const [error,setError]=useState(false)
 useEffect(()=>{
 const controller=new AbortController()
 Promise.all(["blog","portfolio","messages"].map(async route=>{
 const res=await fetch("/api/"+route,{signal:controller.signal,cache:"no-store"})
 const rows=await res.json()
 if(!res.ok||!Array.isArray(rows))throw new Error(route)
 return rows
 })).then(([blogs,portfolio,messages])=>setStats({blogs:blogs.length,portfolio:portfolio.length,messages:messages.length,unread:messages.filter(m=>!m.read).length,recent:messages.slice(0,4)}))
 .catch(()=>{if(!controller.signal.aborted)setError(true)})
 return ()=>controller.abort()
 },[])
 return <>{error&&<p role="alert">Veriler alınamadı. Bağlantıyı kontrol edip sayfayı yenileyin.</p>}<Overview stats={stats}/></>
}

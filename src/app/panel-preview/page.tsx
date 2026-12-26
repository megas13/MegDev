import {notFound} from "next/navigation"
import {Workspace} from "@/components/admin/workspace"
import {Overview} from "@/components/admin/overview"
export default function Preview(){
 if(process.env.NODE_ENV!=="development")notFound()
 return <Workspace><Overview stats={{blogs:12,portfolio:8,messages:24,unread:2,recent:[
 {name:"Nova",subject:"Web sitesi teklifi",read:false},
 {name:"Pulse",subject:"Reklam planı",read:false},
 {name:"Atölye",subject:"Sosyal medya",read:true}
 ]}}/></Workspace>
}

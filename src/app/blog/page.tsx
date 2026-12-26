import {localizeMetadata,getLanguage} from "@/lib/i18n/server"
import {Intro} from "@/components/agency/intro"
import {blogPosts} from "@/constants"
import {adminRequest} from "@/lib/nhost"
import {GET_BLOGS} from "@/lib/nhost-graphql"
import {Article} from "./article"
export async function generateMetadata(){return localizeMetadata({title:"Blog"})}
const notes=[
"Bir ürün sayfasında fiyat ve stok bilgisi sunucuda hazırlanabilir. Ziyaretçinin renk seçtiği veya sepete ürün eklediği bölümlerde ise etkileşim gerekir. Bu ayrım, tarayıcının indireceği kodu azaltmaya yardımcı olur. Yapay zekâ destekli arama eklemeden önce müşterilerinizin hangi sorgularda sonuç bulamadığını inceleyin.",
"Önce tekrarlanan bir görev seçin. Örneğin gelen talepleri konuya göre ayırın ve her talep için bir yanıt taslağı hazırlayın. Taslağı müşteriyle paylaşmadan önce ekipten biri kontrol etsin. Kazanılan süreyi ve düzeltme sayısını birlikte izleyin.",
"İlk ekranda temel işlemi gösterin. Gereksiz kayıt adımlarını kaldırın. Bağlantı koptuğunda kullanıcının ilerlemesini koruyun. Farklı ekran boyutlarında dokunma alanlarını test edin. Yayından sonra kullanıcıların hangi adımda ayrıldığını takip edin."
]
type Post={image_url?:string;id:string;published:boolean;author:string;title:string;excerpt:string;created_at:string}
export default async function Blog(){
 const {locale}=await getLanguage()
 const dateFormat=locale==="tr"?"tr-TR":locale==="en"?"en-GB":"de-DE"
 let posts:Post[]=[]
 if(process.env.NHOST_ADMIN_SECRET){
 try{posts=(await adminRequest(GET_BLOGS)).blog_posts.filter((p:Post)=>p.published)}catch{}
 }
 return <div className="wrap inside"><Intro label="BLOG" title="Ajans notları"/>
 {posts.length?posts.map((p,i)=><Article index={i} image={p.image_url} key={p.id} title={p.title} date={new Date(p.created_at).toLocaleDateString(dateFormat)} id={p.id} author={p.author} excerpt={p.excerpt}/>):blogPosts.map((p,i)=><Article index={i} key={p.id} title={p.title} date={new Date(["2026-03-15","2026-02-28","2026-02-10"][i]+"T12:00:00Z").toLocaleDateString(dateFormat,{day:"numeric",month:"long",year:"numeric"})} author={p.author} excerpt={p.excerpt} body={notes[i]}/>)}</div>
}

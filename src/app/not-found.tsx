import {T} from "@/components/i18n/text"
import Link from "@/components/i18n/link"
import {Intro} from "@/components/agency/intro"
export default function NotFound(){
 return <div className="agency"><div className="wrap inside">
 <Intro label="404" title="Sayfa bulunamadı" description="Bağlantı değişmiş olabilir. Ana sayfadan devam edebilirsiniz."/>
 <Link href="/" className="btn dark"><T>Ana Sayfa</T> ↗</Link></div></div>
}

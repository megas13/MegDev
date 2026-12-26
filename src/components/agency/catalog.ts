import {services} from "@/constants"
const [web,shop,crm,mobile,ai,software]=services
export const catalog=[
 {...web,title:"Web Tasarımı"},
 {slug:"reklam-yonetimi",title:"Reklam Yönetimi",description:"Google ve Meta reklamlarınızı satış, randevu veya teklif hedeflerinize göre planlıyoruz.",outcome:"Hangi reklamın ne kadar bütçeyle kaç müşteri getirdiğini tek raporda takip edin.",features:["Kitle araştırması","Kampanya kurulumu","Reklam görselleri ve metinleri","Dönüşüm takibi"],process:["Hedef ve bütçeyi belirliyoruz","Ölçüm altyapısını kuruyoruz","Farklı reklamları test ediyoruz","Sonuçlara göre bütçeyi dağıtıyoruz"],technologies:["Google Ads","Meta Ads","GA4","Tag Manager"]},
 {slug:"sosyal-medya",title:"Sosyal Medya",description:"Markanız için bir yayın dili oluşturuyor, fikirden paylaşıma kadar içerik sürecini yönetiyoruz.",outcome:"Her kanal için neyi, ne zaman ve hangi amaçla paylaşacağınızı önceden görün.",features:["İçerik takvimi","Kısa video","Gönderi tasarımı","Aylık analiz"],process:["Hesapları inceliyoruz","İçerik serilerini tasarlıyoruz","Onayınızla yayınlıyoruz","Etkileşimi değerlendiriyoruz"],technologies:["Instagram","LinkedIn","TikTok","Meta Business Suite"]},
 {...shop,title:"E-Ticaret"}, {...software,title:"Özel Yazılım"},
 {slug:"seo",title:"SEO",description:"Müşterilerinizin arama alışkanlıklarını inceliyor, sitenizi ilgili aramalarda bulunabilecek şekilde düzenliyoruz.",outcome:"Organik aramalardan hangi sayfalara ziyaretçi geldiğini ve bu ziyaretlerin satışa etkisini izleyin.",features:["Teknik SEO denetimi","Anahtar kelime analizi","İçerik planı","Organik trafik raporu"],process:["Siteyi tarıyoruz","Arama niyetlerini grupluyoruz","Sayfa yapısını ve içerikleri güncelliyoruz","Sıralama ve dönüşümleri izliyoruz"],technologies:["Search Console","GA4","PageSpeed Insights"]},
 mobile,crm,ai
]

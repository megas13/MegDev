import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://megdev.com.tr'

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/track', '/teklif/', '/panel-preview', '/test-home', '/gizlilik-sozlesmesi', '/musteri-bulma-sozlesmesi/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}

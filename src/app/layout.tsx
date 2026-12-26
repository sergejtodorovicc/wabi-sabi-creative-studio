import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque } from 'next/font/google'
import './globals.css'
import SmoothScroll from '@/components/smooth-scroll'
import { faqs, services, SITE_URL } from '@/lib/site'

const bricolage = Bricolage_Grotesque({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-bricolage',
  axes: ['opsz'],
  display: 'swap',
})

const title = 'Wabi Sabi Creative Studio, AI video ads, product motion and statics'
const description =
  'A creative studio in Belgrade. We make video ads, product motion, static ads and stills with AI, without a camera, a crew or a location.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: '%s, Wabi Sabi' },
  description,
  authors: [{ name: 'Wabi Sabi Creative Studio', url: SITE_URL }],
  alternates: { canonical: SITE_URL },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-video-preview': -1, 'max-snippet': -1 } },
  openGraph: {
    title,
    description,
    type: 'website',
    url: SITE_URL,
    siteName: 'Wabi Sabi Creative Studio',
    locale: 'en_US',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'The Wabi Sabi wordmark cut out of cream paper, with a film showing through the letters' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.jpg'] },
}

export const viewport: Viewport = { themeColor: '#E0D0B0' }

const org = `${SITE_URL}/#organization`
const schema = [
  { '@context': 'https://schema.org', '@type': 'Organization', '@id': org, name: 'Wabi Sabi Creative Studio', alternateName: 'Wabi Sabi', url: SITE_URL, logo: `${SITE_URL}/media/img/wabi-sabi-logo-dark.svg`, description },
  {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'Wabi Sabi Creative Studio',
    url: SITE_URL,
    address: { '@type': 'PostalAddress', addressLocality: 'Belgrade', addressCountry: 'RS' },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Services',
      itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, description: s.text } })),
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
]

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={bricolage.variable}>
      <body className="bg-carbon font-sans antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        {children}
        <SmoothScroll />
      </body>
    </html>
  )
}

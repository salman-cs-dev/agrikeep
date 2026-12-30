import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import env from '@/config/env'

/**
 * Reusable per-page SEO tags. `path` is the route path (e.g. "/", "/login")
 * used to build the canonical and Open Graph URLs from VITE_SITE_URL.
 */
export default function Seo({ title, description, path = '/', image, jsonLd, noIndex = false }) {
  const { i18n } = useTranslation()
  const url = `${env.siteUrl}${path}`
  const fullTitle = `${title} | AgriKeep`

  return (
    <Helmet>
      <html lang={i18n.resolvedLanguage ?? i18n.language} />
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta name="robots" content={noIndex ? 'noindex, nofollow' : 'index, follow'} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="AgriKeep" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      {image && <meta property="og:image" content={image} />}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {image && <meta name="twitter:image" content={image} />}

      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Helmet>
  )
}

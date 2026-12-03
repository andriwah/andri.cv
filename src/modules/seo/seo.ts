export type SeoLocale = 'id' | 'en'

export type PublicSeoHeadInput = {
  siteOrigin: string
  path: string
  locale: SeoLocale
  title: string
  description: string
  indexingEnabled: boolean
  indexable: boolean
  type?: 'website' | 'article'
  alternates?: Partial<Record<SeoLocale, string>>
  imagePath?: string | null
}

export const absoluteSiteUrl = (siteOrigin: string, path: string) =>
  new URL(path, `${siteOrigin}/`).toString()

export const createPublicSeoHead = ({
  siteOrigin,
  path,
  locale,
  title,
  description,
  indexingEnabled,
  indexable,
  type = 'website',
  alternates,
  imagePath,
}: PublicSeoHeadInput) => {
  const canonicalUrl = absoluteSiteUrl(siteOrigin, path)
  const hasBothLocales = Boolean(alternates?.id && alternates.en)
  const links: Array<{ rel: string; href: string; hrefLang?: string }> = [
    { rel: 'canonical', href: canonicalUrl },
  ]
  if (hasBothLocales && alternates) {
    const idPath = alternates.id
    const enPath = alternates.en
    if (idPath && enPath)
      links.push(
        { rel: 'alternate', hrefLang: 'id', href: absoluteSiteUrl(siteOrigin, idPath) },
        { rel: 'alternate', hrefLang: 'en', href: absoluteSiteUrl(siteOrigin, enPath) },
        { rel: 'alternate', hrefLang: 'x-default', href: absoluteSiteUrl(siteOrigin, idPath) },
      )
  }
  const meta = [
    { title },
    { name: 'description', content: description },
    {
      name: 'robots',
      content: indexingEnabled && indexable ? 'index, follow' : 'noindex, nofollow',
    },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: canonicalUrl },
    { property: 'og:locale', content: locale === 'id' ? 'id_ID' : 'en_US' },
    { property: 'og:type', content: type },
    ...(locale === 'id'
      ? [{ property: 'og:locale:alternate', content: 'en_US' }]
      : [{ property: 'og:locale:alternate', content: 'id_ID' }]),
    ...(imagePath
      ? [{ property: 'og:image', content: absoluteSiteUrl(siteOrigin, imagePath) }]
      : []),
  ]
  return { meta, links }
}

export const createNoIndexHead = (title: string) => ({
  meta: [{ title }, { name: 'robots', content: 'noindex, nofollow' }],
})

export const escapeXml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

export type SitemapEntry = {
  path: string
  lastModified?: Date | null
  alternates?: Partial<Record<SeoLocale, string>>
}

export const createSitemapXml = (siteOrigin: string, entries: SitemapEntry[]) => {
  const urls = entries
    .map((entry) => {
      const lastModified = entry.lastModified
        ? `<lastmod>${escapeXml(entry.lastModified.toISOString())}</lastmod>`
        : ''
      const idAlternate = entry.alternates?.id
      const enAlternate = entry.alternates?.en
      const alternates =
        idAlternate && enAlternate
          ? (['id', 'en'] as const)
              .map((locale) => {
                const alternatePath = locale === 'id' ? idAlternate : enAlternate
                return `<xhtml:link rel="alternate" hreflang="${locale}" href="${escapeXml(absoluteSiteUrl(siteOrigin, alternatePath))}"/>`
              })
              .join('') +
            `<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(absoluteSiteUrl(siteOrigin, idAlternate))}"/>`
          : ''
      const location = escapeXml(absoluteSiteUrl(siteOrigin, entry.path))
      return `<url><loc>${location}</loc>${lastModified}${alternates}</url>`
    })
    .join('')
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`
}

export const createRobotsTxt = (siteOrigin: string, indexingEnabled: boolean) =>
  indexingEnabled
    ? `User-agent: *\nDisallow: /admin\nDisallow: /login\nDisallow: /api/\nSitemap: ${absoluteSiteUrl(siteOrigin, '/sitemap.xml')}\n`
    : 'User-agent: *\nDisallow: /\n'

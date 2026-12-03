export type SeoEnvironment = {
  SITE_ORIGIN?: string
  SEO_INDEXING_ENABLED?: string
  NODE_ENV?: string
}

export type SeoConfig = {
  siteOrigin: string
  indexingEnabled: boolean
}

export const parseSiteOrigin = (value: string): string => {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new Error('SITE_ORIGIN must be a valid HTTP or HTTPS origin.')
  }
  if (
    (url.protocol !== 'http:' && url.protocol !== 'https:') ||
    url.username !== '' ||
    url.password !== '' ||
    url.pathname !== '/' ||
    url.search !== '' ||
    url.hash !== '' ||
    url.origin !== value
  )
    throw new Error(
      'SITE_ORIGIN must contain only an HTTP or HTTPS origin without a trailing slash.',
    )
  return url.origin
}

export const readSeoConfig = (environment: SeoEnvironment = process.env): SeoConfig => {
  const siteOriginValue =
    environment.SITE_ORIGIN ??
    (environment.NODE_ENV === 'production' ? undefined : 'http://127.0.0.1:3000')
  if (!siteOriginValue) throw new Error('SITE_ORIGIN is required in production.')
  const indexingValue = environment.SEO_INDEXING_ENABLED
  if (indexingValue !== undefined && indexingValue !== 'true' && indexingValue !== 'false')
    throw new Error('SEO_INDEXING_ENABLED must be either true or false.')
  return {
    siteOrigin: parseSiteOrigin(siteOriginValue),
    indexingEnabled: indexingValue === 'true',
  }
}

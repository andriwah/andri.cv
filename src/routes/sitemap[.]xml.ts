import { createFileRoute } from '@tanstack/react-router'

import { readPublicSitemap } from '../modules/seo/sitemap.server'

const getSitemap = async () => {
  try {
    const sitemap = await readPublicSitemap()
    return new Response(sitemap, {
      headers: {
        'cache-control': 'no-store',
        'content-type': 'application/xml; charset=utf-8',
        'x-robots-tag': 'noindex, nofollow',
      },
    })
  } catch {
    return new Response('Sitemap temporarily unavailable.\n', {
      status: 503,
      headers: {
        'cache-control': 'no-store',
        'content-type': 'text/plain; charset=utf-8',
        'x-robots-tag': 'noindex, nofollow',
      },
    })
  }
}

export const Route = createFileRoute('/sitemap.xml')({
  server: { handlers: { GET: getSitemap } },
})

import { createFileRoute } from '@tanstack/react-router'

import { createRobotsTxt } from '../modules/seo/seo'
import { readSeoConfig } from '../modules/seo/seo-config.server'

const getRobots = () => {
  try {
    const config = readSeoConfig()
    return new Response(createRobotsTxt(config.siteOrigin, config.indexingEnabled), {
      headers: {
        'cache-control': 'no-store',
        'content-type': 'text/plain; charset=utf-8',
        'x-robots-tag': 'noindex, nofollow',
      },
    })
  } catch {
    return new Response('Service unavailable\n', {
      status: 500,
      headers: {
        'cache-control': 'no-store',
        'content-type': 'text/plain; charset=utf-8',
        'x-robots-tag': 'noindex, nofollow',
      },
    })
  }
}

export const Route = createFileRoute('/robots.txt')({
  server: { handlers: { GET: getRobots } },
})

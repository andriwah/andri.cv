import { paraglideMiddleware } from './paraglide/server.js'
import handler from '@tanstack/react-start/server-entry'

const createInvalidPathResponse = (): Response =>
  new Response('Invalid request path.\n', {
    status: 400,
    headers: {
      'cache-control': 'no-store',
      'content-type': 'text/plain; charset=utf-8',
    },
  })

const createTrailingSlashRedirect = (request: Request): Response | null => {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null
  const url = new URL(request.url)
  // A protocol-relative Location would allow a path such as //host to escape this origin.
  if (url.pathname.startsWith('//')) return createInvalidPathResponse()

  const normalizedPath = url.pathname.replace(/\/+$/, '') || '/'
  if (!normalizedPath.startsWith('/') || normalizedPath.startsWith('//'))
    return createInvalidPathResponse()
  if (normalizedPath === url.pathname) return null
  return new Response(null, {
    status: 308,
    headers: { location: `${normalizedPath}${url.search}` },
  })
}

const fetchRequest = (request: Request): Promise<Response> => {
  const trailingSlashRedirect = createTrailingSlashRedirect(request)
  if (trailingSlashRedirect) return Promise.resolve(trailingSlashRedirect)
  return paraglideMiddleware(request, () => handler.fetch(request))
}

const server = { fetch: fetchRequest }

export default server

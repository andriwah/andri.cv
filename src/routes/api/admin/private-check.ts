import { createFileRoute } from '@tanstack/react-router'

import { getOwnerAccess } from '../../../modules/auth/server/owner-access.server'

const checkOwnerAccess = async ({ request }: { request: Request }) => {
  const access = await getOwnerAccess(request.headers)

  if (access.status === 'anonymous') {
    return Response.json({ error: 'unauthorized' }, { status: 401 })
  }
  if (access.status === 'non-owner') {
    return Response.json({ error: 'forbidden' }, { status: 403 })
  }
  if (access.status === 'unavailable') {
    return Response.json({ error: 'temporarily_unavailable' }, { status: 503 })
  }

  return Response.json({ privateOperation: 'allowed' })
}

export const Route = createFileRoute('/api/admin/private-check')({
  server: { handlers: { GET: checkOwnerAccess } },
})

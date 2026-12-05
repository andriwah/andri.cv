import { createFileRoute } from '@tanstack/react-router'

import {
  ownerFailureResponse,
  safeOperationError,
} from '../../../../modules/projects/server/http.server'
import { unpublishProfile } from '../../../../modules/profile/server/profile.server'

const unpublishProfileHandler = async ({ request }: { request: Request }) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  try {
    await unpublishProfile()
    return Response.json({ success: true }, { headers: { 'cache-control': 'private, no-store' } })
  } catch {
    return safeOperationError('Profil tidak dapat ditarik dari publikasi.')
  }
}

export const Route = createFileRoute('/api/admin/profile/unpublish')({
  server: { handlers: { POST: unpublishProfileHandler } },
})

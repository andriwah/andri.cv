import { createFileRoute } from '@tanstack/react-router'

import {
  ownerFailureResponse,
  safeOperationError,
} from '../../../../modules/projects/server/http.server'
import { publishProfile } from '../../../../modules/profile/server/profile.server'

const publishProfileHandler = async ({ request }: { request: Request }) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  try {
    const result = await publishProfile()
    if (!result.success)
      return Response.json(
        { errors: result.errors },
        { status: result.status, headers: { 'cache-control': 'private, no-store' } },
      )
    return Response.json({ success: true }, { headers: { 'cache-control': 'private, no-store' } })
  } catch {
    return safeOperationError('Profil tidak dapat diterbitkan.')
  }
}

export const Route = createFileRoute('/api/admin/profile/publish')({
  server: { handlers: { POST: publishProfileHandler } },
})

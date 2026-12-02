import { createFileRoute } from '@tanstack/react-router'

import {
  ownerFailureResponse,
  safeOperationError,
} from '../../../../modules/projects/server/http.server'
import { readProfileDraft } from '../../../../modules/profile/server/profile.server'

const getProfilePreview = async ({ request }: { request: Request }) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  try {
    return Response.json(await readProfileDraft(), {
      headers: { 'cache-control': 'private, no-store' },
    })
  } catch {
    return safeOperationError('Preview profil tidak dapat dimuat.')
  }
}

export const Route = createFileRoute('/api/admin/profile/preview')({
  server: { handlers: { GET: getProfilePreview } },
})

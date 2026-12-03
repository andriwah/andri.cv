import { createFileRoute } from '@tanstack/react-router'

import {
  ownerFailureResponse,
  safeOperationError,
} from '../../../../modules/projects/server/http.server'
import { readProfileDraftState } from '../../../../modules/profile/server/profile.server'

const getProfilePreview = async ({ request }: { request: Request }) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  try {
    const state = await readProfileDraftState()
    return Response.json(
      { ...state.profile, cvMediaId: state.cvMediaId },
      {
        headers: { 'cache-control': 'private, no-store' },
      },
    )
  } catch {
    return safeOperationError('Preview profil tidak dapat dimuat.')
  }
}

export const Route = createFileRoute('/api/admin/profile/preview')({
  server: { handlers: { GET: getProfilePreview } },
})

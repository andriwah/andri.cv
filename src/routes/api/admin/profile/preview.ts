import { createFileRoute } from '@tanstack/react-router'

import {
  ownerFailureResponse,
  safeOperationError,
} from '../../../../modules/projects/server/http.server'
import { readProfileDraftState } from '../../../../modules/profile/server/profile.server'

const stateMediaReferences = (state: Awaited<ReturnType<typeof readProfileDraftState>>) => ({
  cvMediaId: state.cvMediaId,
  logoLightMediaId: state.logoLightMediaId,
  logoDarkMediaId: state.logoDarkMediaId,
  homeImageOneMediaId: state.homeImageOneMediaId,
  homeImageTwoMediaId: state.homeImageTwoMediaId,
  homeMapMediaId: state.homeMapMediaId,
})

const getProfilePreview = async ({ request }: { request: Request }) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  try {
    const state = await readProfileDraftState()
    return Response.json(
      { ...state.profile, ...stateMediaReferences(state) },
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

import { createFileRoute } from '@tanstack/react-router'

import {
  ownerFailureResponse,
  readJson,
  safeOperationError,
} from '../../../modules/projects/server/http.server'
import {
  readProfileDraftState,
  saveProfileDraft,
} from '../../../modules/profile/server/profile.server'

const getProfileDraft = async ({ request }: { request: Request }) => {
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
    return safeOperationError('Profil draft tidak dapat dimuat.')
  }
}

const putProfileDraft = async ({ request }: { request: Request }) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  try {
    const result = await saveProfileDraft(await readJson(request))
    if (!result.success)
      return Response.json(
        { errors: result.errors },
        {
          status: result.status,
          headers: { 'cache-control': 'private, no-store' },
        },
      )
    return Response.json({ success: true }, { headers: { 'cache-control': 'private, no-store' } })
  } catch {
    return safeOperationError('Profil draft tidak dapat disimpan.')
  }
}

export const Route = createFileRoute('/api/admin/profile')({
  server: { handlers: { GET: getProfileDraft, PUT: putProfileDraft } },
})

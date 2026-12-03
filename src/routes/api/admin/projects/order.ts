import { createFileRoute } from '@tanstack/react-router'

import {
  applyProjectOrder,
  saveProjectOrder,
} from '../../../../modules/projects/server/projects.server'
import {
  ownerFailureResponse,
  readJson,
  safeOperationError,
} from '../../../../modules/projects/server/http.server'

const saveDraftOrder = async ({ request }: { request: Request }) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  try {
    const result = await saveProjectOrder(await readJson(request))
    if (!result.success)
      return safeOperationError(
        result.status === 409
          ? 'Daftar proyek berubah. Muat ulang sebelum mengurutkan.'
          : 'Urutan proyek tidak valid.',
        result.status,
      )
    return Response.json({ saved: true }, { headers: { 'cache-control': 'private, no-store' } })
  } catch {
    return safeOperationError('Urutan draft proyek tidak dapat disimpan.')
  }
}

const applyDraftOrder = async ({ request }: { request: Request }) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  try {
    const result = await applyProjectOrder()
    return Response.json(
      { applied: true, publishedProjectCount: result.publishedProjectCount },
      { headers: { 'cache-control': 'private, no-store' } },
    )
  } catch {
    return safeOperationError('Urutan proyek terbit tidak dapat diperbarui.')
  }
}

export const Route = createFileRoute('/api/admin/projects/order')({
  server: {
    handlers: {
      PUT: saveDraftOrder,
      POST: applyDraftOrder,
    },
  },
})

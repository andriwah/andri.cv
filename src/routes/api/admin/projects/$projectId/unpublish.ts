import { createFileRoute } from '@tanstack/react-router'
import { unpublishProject } from '../../../../../modules/projects/server/projects.server'
import {
  ownerFailureResponse,
  safeOperationError,
} from '../../../../../modules/projects/server/http.server'

const unpublish = async ({
  request,
  params,
}: {
  request: Request
  params: { projectId: string }
}) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  try {
    const result = await unpublishProject(params.projectId)
    if (!result.success) return safeOperationError('Proyek tidak ditemukan.', 404)
    return Response.json(
      { unpublished: true },
      { headers: { 'cache-control': 'private, no-store' } },
    )
  } catch {
    return safeOperationError('Proyek tidak dapat ditarik dari publikasi.')
  }
}

export const Route = createFileRoute('/api/admin/projects/$projectId/unpublish')({
  server: { handlers: { POST: unpublish } },
})

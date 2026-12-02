import { createFileRoute } from '@tanstack/react-router'
import { publishProject } from '../../../../../modules/projects/server/projects.server'
import {
  ownerFailureResponse,
  safeOperationError,
} from '../../../../../modules/projects/server/http.server'

const publish = async ({
  request,
  params,
}: {
  request: Request
  params: { projectId: string }
}) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  try {
    const result = await publishProject(params.projectId)
    if (!result.success) {
      if ('errors' in result)
        return Response.json(
          { error: 'validation_failed', fields: result.errors },
          { status: result.status, headers: { 'cache-control': 'private, no-store' } },
        )
      return safeOperationError(result.message, result.status)
    }
    return Response.json({ published: true }, { headers: { 'cache-control': 'private, no-store' } })
  } catch {
    return safeOperationError('Proyek tidak dapat dipublikasikan.')
  }
}

export const Route = createFileRoute('/api/admin/projects/$projectId/publish')({
  server: { handlers: { POST: publish } },
})

import { createFileRoute } from '@tanstack/react-router'
import { getProjectDraft } from '../../../../../../modules/projects/server/projects.server'
import { localeParamSchema } from '../../../../../../modules/projects/schemas'
import {
  ownerFailureResponse,
  safeOperationError,
} from '../../../../../../modules/projects/server/http.server'

const getPreview = async ({
  request,
  params,
}: {
  request: Request
  params: { projectId: string; locale: string }
}) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  const locale = localeParamSchema.safeParse(params.locale)
  if (!locale.success) return safeOperationError('Bahasa tidak ditemukan.', 404)
  try {
    const project = await getProjectDraft(params.projectId)
    if (!project) return safeOperationError('Proyek tidak ditemukan.', 404)
    const translation = project.translations.find((item) => item.locale === locale.data)
    return Response.json(
      {
        projectId: project.id,
        featured: project.featured,
        coverMedia: project.draftCover,
        translation,
      },
      { headers: { 'cache-control': 'private, no-store' } },
    )
  } catch {
    return safeOperationError('Preview tidak dapat dimuat.')
  }
}

export const Route = createFileRoute('/api/admin/projects/$projectId/preview/$locale')({
  server: { handlers: { GET: getPreview } },
})

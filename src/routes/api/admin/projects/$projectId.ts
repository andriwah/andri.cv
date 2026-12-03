import { createFileRoute } from '@tanstack/react-router'
import {
  deleteProject,
  getProjectDraft,
  saveProjectDraft,
} from '../../../../modules/projects/server/projects.server'
import {
  databaseConflict,
  ownerFailureResponse,
  readJson,
  safeOperationError,
} from '../../../../modules/projects/server/http.server'

const validId = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)

const getDraft = async ({
  request,
  params,
}: {
  request: Request
  params: { projectId: string }
}) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  if (!validId(params.projectId)) return safeOperationError('Proyek tidak ditemukan.', 404)
  try {
    const project = await getProjectDraft(params.projectId)
    return project
      ? Response.json(project, { headers: { 'cache-control': 'private, no-store' } })
      : safeOperationError('Proyek tidak ditemukan.', 404)
  } catch {
    return safeOperationError('Draft proyek tidak dapat dimuat.')
  }
}

const putDraft = async ({
  request,
  params,
}: {
  request: Request
  params: { projectId: string }
}) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  if (!validId(params.projectId)) return safeOperationError('Proyek tidak ditemukan.', 404)
  try {
    const result = await saveProjectDraft(params.projectId, await readJson(request))
    if (!result.success) {
      if (result.errors.length > 0)
        return Response.json(
          { error: 'validation_failed', fields: result.errors },
          { status: result.status, headers: { 'cache-control': 'private, no-store' } },
        )
      return safeOperationError('Proyek tidak ditemukan.', result.status)
    }
    return Response.json({ saved: true }, { headers: { 'cache-control': 'private, no-store' } })
  } catch (error) {
    if (databaseConflict(error))
      return safeOperationError('Slug bahasa tersebut sudah digunakan.', 409)
    return safeOperationError('Draft tidak dapat disimpan.')
  }
}

const deleteProjectHandler = async ({
  request,
  params,
}: {
  request: Request
  params: { projectId: string }
}) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  if (!validId(params.projectId)) return safeOperationError('Proyek tidak ditemukan.', 404)
  try {
    const result = await deleteProject(params.projectId)
    if (!result.success) return safeOperationError('Proyek tidak ditemukan.', result.status)
    return Response.json(
      { deleted: true, slugHistoryRetained: result.slugHistoryRetained },
      { headers: { 'cache-control': 'private, no-store' } },
    )
  } catch {
    return safeOperationError('Proyek tidak dapat dihapus.')
  }
}

export const Route = createFileRoute('/api/admin/projects/$projectId')({
  server: { handlers: { GET: getDraft, PUT: putDraft, DELETE: deleteProjectHandler } },
})

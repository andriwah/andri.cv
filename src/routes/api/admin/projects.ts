import { createFileRoute } from '@tanstack/react-router'
import { createProject, listDraftProjects } from '../../../modules/projects/server/projects.server'
import { createProjectSchema } from '../../../modules/projects/schemas'
import {
  ownerFailureResponse,
  readJson,
  safeOperationError,
} from '../../../modules/projects/server/http.server'

const listProjects = async ({ request }: { request: Request }) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  try {
    return Response.json(await listDraftProjects(), {
      headers: { 'cache-control': 'private, no-store' },
    })
  } catch {
    return safeOperationError('Daftar proyek tidak dapat dimuat.')
  }
}

const createProjectHandler = async ({ request }: { request: Request }) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  const parsed = createProjectSchema.safeParse(await readJson(request))
  if (!parsed.success) return safeOperationError('Data proyek tidak valid.', 400)
  try {
    return Response.json(await createProject(parsed.data.featured), {
      status: 201,
      headers: { 'cache-control': 'private, no-store' },
    })
  } catch {
    return safeOperationError('Proyek tidak dapat dibuat.')
  }
}

export const Route = createFileRoute('/api/admin/projects')({
  server: { handlers: { GET: listProjects, POST: createProjectHandler } },
})

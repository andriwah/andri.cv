import { createFileRoute } from '@tanstack/react-router'
import { listPublishedProjects } from '../../../modules/projects/server/projects.server'
import { localeParamSchema } from '../../../modules/projects/schemas'

const listPublicProjects = async ({ params }: { params: { locale: string } }) => {
  const locale = localeParamSchema.safeParse(params.locale)
  if (!locale.success)
    return Response.json(
      { error: 'not_found' },
      { status: 404, headers: { 'cache-control': 'no-store' } },
    )
  try {
    return Response.json(await listPublishedProjects(locale.data), {
      headers: { 'cache-control': 'no-store' },
    })
  } catch {
    return Response.json(
      { error: 'temporarily_unavailable' },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    )
  }
}

export const Route = createFileRoute('/api/projects/$locale')({
  server: { handlers: { GET: listPublicProjects } },
})

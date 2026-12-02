import { createFileRoute } from '@tanstack/react-router'
import { getPublishedProject } from '../../../../modules/projects/server/projects.server'
import { localeParamSchema } from '../../../../modules/projects/schemas'

const getPublicProject = async ({ params }: { params: { locale: string; slug: string } }) => {
  const locale = localeParamSchema.safeParse(params.locale)
  if (!locale.success)
    return Response.json(
      { error: 'not_found' },
      { status: 404, headers: { 'cache-control': 'no-store' } },
    )
  try {
    const project = await getPublishedProject(locale.data, params.slug)
    if (!project)
      return Response.json(
        { error: 'not_found' },
        { status: 404, headers: { 'cache-control': 'no-store' } },
      )
    return Response.json(project, {
      headers: { 'cache-control': 'no-store' },
    })
  } catch {
    return Response.json(
      { error: 'temporarily_unavailable' },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    )
  }
}

export const Route = createFileRoute('/api/projects/$locale/$slug')({
  server: { handlers: { GET: getPublicProject } },
})

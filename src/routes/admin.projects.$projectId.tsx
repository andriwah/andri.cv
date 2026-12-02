import { createFileRoute } from '@tanstack/react-router'
import { ProjectAdminEditor } from '../modules/projects/components/project-admin-editor'

const EditAdminProjectPage = () => {
  const { projectId } = Route.useParams()
  return <ProjectAdminEditor projectId={projectId} />
}

export const Route = createFileRoute('/admin/projects/$projectId')({
  component: EditAdminProjectPage,
})

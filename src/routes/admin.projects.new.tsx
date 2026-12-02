import { createFileRoute } from '@tanstack/react-router'
import { ProjectAdminEditor } from '../modules/projects/components/project-admin-editor'

const NewAdminProjectPage = () => <ProjectAdminEditor projectId={null} />

export const Route = createFileRoute('/admin/projects/new')({ component: NewAdminProjectPage })

import { createFileRoute } from '@tanstack/react-router'
import { ProjectAdminList } from '../modules/projects/components/project-admin-list'

const AdminProjectsPage = () => <ProjectAdminList />

export const Route = createFileRoute('/admin/projects/')({ component: AdminProjectsPage })

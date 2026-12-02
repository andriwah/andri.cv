import { createFileRoute } from '@tanstack/react-router'

import { ProfileAdminEditor } from '../modules/profile/components/profile-admin-editor'

const AdminProfilePage = () => <ProfileAdminEditor />

export const Route = createFileRoute('/admin/profile')({ component: AdminProfilePage })

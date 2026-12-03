import { createFileRoute, Outlet } from '@tanstack/react-router'

import { AdminShell } from '../modules/admin/components/admin-shell'
import { requireOwner } from '../modules/auth/server/session.functions'

const AdminRoute = () => {
  const owner = Route.useLoaderData()
  return (
    <AdminShell email={owner.email} name={owner.name}>
      <Outlet />
    </AdminShell>
  )
}

export const Route = createFileRoute('/admin')({
  loader: () => requireOwner(),
  component: AdminRoute,
  headers: () => ({ 'cache-control': 'private, no-store' }),
  head: () => ({
    meta: [{ name: 'robots', content: 'noindex, nofollow' }, { title: 'Portfolio admin' }],
  }),
})

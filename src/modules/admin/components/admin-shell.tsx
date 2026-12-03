import { LogoutButton } from '../../auth/components/logout-button'
import { Link } from '@tanstack/react-router'
import { m } from '../../../paraglide/messages.js'

type AdminShellProps = { name: string; email: string; children: React.ReactNode }

export const AdminShell = ({ name, email, children }: AdminShellProps) => (
  <main className="mx-auto max-w-5xl px-6 py-10">
    <header className="flex items-start justify-between gap-6 border-b pb-6">
      <div>
        <p className="text-sm text-gray-600">{m.admin_area()}</p>
        <h1 className="mt-2 text-3xl font-semibold">{m.admin_heading()}</h1>
        <p className="mt-2">
          {m.admin_signed_in()} {name} ({email})
        </p>
      </div>
      <LogoutButton />
    </header>
    <nav className="flex gap-5 py-5" aria-label={m.admin_navigation()}>
      <Link
        to="/admin/profile"
        className="inline-flex min-h-11 items-center underline underline-offset-4"
      >
        {m.admin_profile()}
      </Link>
      <Link
        to="/admin/projects"
        className="inline-flex min-h-11 items-center underline underline-offset-4"
      >
        {m.admin_projects()}
      </Link>
    </nav>
    {children}
  </main>
)

import { LogoutButton } from '../../auth/components/logout-button'
import { Link } from '@tanstack/react-router'
import { m } from '../../../paraglide/messages.js'
import { ThemeToggle } from '../../theme/theme-toggle'

type AdminShellProps = { name: string; email: string; children: React.ReactNode }

export const AdminShell = ({ name, email, children }: AdminShellProps) => (
  <main className="mx-auto max-w-5xl px-6 py-10">
    <header className="admin-shell-header flex items-start justify-between gap-6 border-b border-editorial-rule pb-6 max-[560px]:flex-col max-[560px]:items-stretch">
      <div className="admin-shell-identity min-w-0">
        <p className="text-sm text-editorial-muted">{m.admin_area()}</p>
        <h1 className="mt-2 text-3xl font-semibold">{m.admin_heading()}</h1>
        <p className="admin-shell-owner mt-2 wrap-anywhere">
          {m.admin_signed_in()} {name} ({email})
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <ThemeToggle />
        <LogoutButton />
      </div>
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

import { LogoutButton } from '../../auth/components/logout-button'

type AdminShellProps = { name: string; email: string }

export const AdminShell = ({ name, email }: AdminShellProps) => (
  <main className="mx-auto max-w-4xl px-6 py-10">
    <header className="flex items-start justify-between gap-6 border-b pb-6">
      <div>
        <p className="text-sm text-gray-600">Private owner area</p>
        <h1 className="mt-2 text-3xl font-semibold">Portfolio admin</h1>
        <p className="mt-2">
          Signed in as {name} ({email})
        </p>
      </div>
      <LogoutButton />
    </header>
    <section className="py-8">
      <h2 className="text-xl font-medium">Administration foundation</h2>
      <p className="mt-2 text-gray-600">Content editing is outside this wave.</p>
    </section>
  </main>
)

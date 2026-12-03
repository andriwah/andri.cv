import { createFileRoute } from '@tanstack/react-router'

import { LoginForm } from '../modules/auth/components/login-form'

export const Route = createFileRoute('/login')({
  component: LoginForm,
  headers: () => ({ 'cache-control': 'private, no-store' }),
  head: () => ({ meta: [{ name: 'robots', content: 'noindex, nofollow' }] }),
})

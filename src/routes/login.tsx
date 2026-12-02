import { createFileRoute } from '@tanstack/react-router'

import { LoginForm } from '../modules/auth/components/login-form'

export const Route = createFileRoute('/login')({
  component: LoginForm,
  head: () => ({ meta: [{ name: 'robots', content: 'noindex, nofollow' }] }),
})

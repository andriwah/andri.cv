import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { redirect } from '@tanstack/react-router'

import { getOwnerAccess } from './owner-access.server'

export const requireOwner = createServerFn({ method: 'GET' }).handler(async () => {
  const access = await getOwnerAccess(getRequestHeaders())
  if (access.status !== 'owner') throw redirect({ to: '/login' })
  return { name: access.user.name, email: access.user.email }
})

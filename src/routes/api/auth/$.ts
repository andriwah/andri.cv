import { createFileRoute } from '@tanstack/react-router'

import { auth } from '../../../modules/auth/server/auth.server'

const handleAuthRequest = ({ request }: { request: Request }) => auth.handler(request)

export const Route = createFileRoute('/api/auth/$')({
  server: {
    handlers: {
      GET: handleAuthRequest,
      POST: handleAuthRequest,
    },
  },
})

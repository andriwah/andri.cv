import { sql } from 'drizzle-orm'
import { createFileRoute } from '@tanstack/react-router'

import { db } from '../../database/db.server'

const checkDatabase = async (): Promise<Response> => {
  try {
    await db.execute(sql`select 1`)
    return Response.json({ status: 'ok', database: 'connected' })
  } catch {
    return Response.json(
      { status: 'error', database: 'unavailable' },
      { status: 503 },
    )
  }
}

export const Route = createFileRoute('/api/health')({
  server: {
    handlers: {
      GET: checkDatabase,
    },
  },
})

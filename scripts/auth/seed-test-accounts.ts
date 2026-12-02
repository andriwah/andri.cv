import { eq } from 'drizzle-orm'

import { user } from '../../src/database/auth-schema'
import { closeDatabase, db } from '../../src/database/db.server'
import { createAuth } from '../../src/modules/auth/server/auth.server'
import { testNonOwner, testOwner } from '../../tests/fixtures/auth-accounts'

const requireTestDatabase = (): void => {
  const databaseUrl = process.env.DATABASE_URL_DEV
  const testDatabaseUrl = process.env.DATABASE_URL_TEST
  if (!databaseUrl || !testDatabaseUrl || databaseUrl !== testDatabaseUrl) {
    throw new Error('Auth test accounts require DATABASE_URL_DEV to equal DATABASE_URL_TEST.')
  }
  if (new URL(databaseUrl).pathname !== '/andri_test') {
    throw new Error('Auth test accounts are restricted to the andri_test database.')
  }
}

const ensureTestAccount = async (account: typeof testOwner): Promise<string> => {
  const existingId = (await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, account.email))
    .limit(1))[0]?.id
  if (existingId) return existingId

  const auth = createAuth({ allowSignUp: true })
  const result = await auth.api.signUpEmail({ body: account })
  return result.user.id
}

const main = async (): Promise<void> => {
  requireTestDatabase()
  const ownerId = await ensureTestAccount(testOwner)
  await ensureTestAccount(testNonOwner)
  process.stdout.write(`${ownerId}\n`)
}

try {
  await main()
} finally {
  await closeDatabase()
}

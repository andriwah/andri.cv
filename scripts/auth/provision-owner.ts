import { input, password } from '@inquirer/prompts'

import { user } from '../../src/database/auth-schema'
import { closeDatabase, db } from '../../src/database/db.server'
import { createAuth } from '../../src/modules/auth/server/auth.server'
import { requireLocalDatabaseUrl } from './local-database-target'

const requireDevelopmentDatabase = (): void => {
  requireLocalDatabaseUrl(process.env.DATABASE_URL_DEV, 'andri_dev')
}

const findExistingOwner = async (email: string): Promise<string | null> => {
  const users = await db.select({ id: user.id, email: user.email }).from(user)
  if (users.length === 0) return null
  if (users.length === 1 && users[0]?.email.toLowerCase() === email.toLowerCase()) {
    return users[0].id
  }
  throw new Error('An account already exists. Provisioning made no changes.')
}

const provisionOwner = async (): Promise<string> => {
  requireDevelopmentDatabase()
  const email = (await input({ message: 'Owner email:' })).trim().toLowerCase()
  const existingId = await findExistingOwner(email)
  if (existingId) return existingId

  const ownerPassword = await password({ message: 'Create owner password:' })
  const auth = createAuth({ allowSignUp: true })
  const result = await auth.api.signUpEmail({
    body: { email, name: 'Portfolio Owner', password: ownerPassword },
  })
  return result.user.id
}

const main = async (): Promise<void> => {
  try {
    const ownerId = await provisionOwner()
    process.stdout.write(
      `Owner account is ready. Set OWNER_USER_ID=${ownerId} in the local environment.\n`,
    )
  } catch {
    process.stderr.write('Owner provisioning failed. No password was written to output.\n')
    process.exitCode = 1
  } finally {
    await closeDatabase()
  }
}

await main()

import { password } from '@inquirer/prompts'
import { eq } from 'drizzle-orm'

import { user } from '../../src/database/auth-schema'
import { closeDatabase, db } from '../../src/database/db.server'
import { resetOwnerPasswordAndRevokeSessions } from '../../src/modules/auth/server/password-recovery.server'
import { requireLocalDatabaseUrl } from './local-database-target'

const findConfiguredOwner = async (): Promise<string> => {
  requireLocalDatabaseUrl(process.env.DATABASE_URL_DEV, 'andri_dev')
  const ownerUserId = process.env.OWNER_USER_ID
  if (!ownerUserId) throw new Error('OWNER_USER_ID is required for local owner recovery.')

  const existingOwner = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.id, ownerUserId))
    .limit(1)
  if (!existingOwner[0]) throw new Error('Configured owner account was not found.')
  return ownerUserId
}

const collectNewPassword = async (): Promise<string> => {
  const newPassword = await password({ message: 'New owner password:' })
  const confirmation = await password({ message: 'Confirm new owner password:' })
  if (newPassword !== confirmation) throw new Error('Password confirmation did not match.')
  return newPassword
}

const recoverOwnerAccess = async (): Promise<void> => {
  const ownerUserId = await findConfiguredOwner()
  const newPassword = await collectNewPassword()
  await resetOwnerPasswordAndRevokeSessions({ ownerUserId, newPassword })
}

const main = async (): Promise<void> => {
  try {
    await recoverOwnerAccess()
    process.stdout.write('Owner password reset. Existing sessions were revoked.\n')
  } catch {
    process.stderr.write('Owner recovery failed. No password was written to output.\n')
    process.exitCode = 1
  } finally {
    await closeDatabase()
  }
}

await main()

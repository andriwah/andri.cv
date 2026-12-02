import { and, eq } from 'drizzle-orm'

import { account, session } from '../../../database/auth-schema'
import { db } from '../../../database/db.server'
import { auth } from './auth.server'

type PasswordRecoveryInput = { ownerUserId: string; newPassword: string }

export const resetOwnerPasswordAndRevokeSessions = async ({
  ownerUserId,
  newPassword,
}: PasswordRecoveryInput): Promise<void> => {
  const context = await auth.$context
  if (
    newPassword.length < context.password.config.minPasswordLength ||
    newPassword.length > context.password.config.maxPasswordLength
  ) {
    throw new Error('New password does not meet the configured password requirements.')
  }

  const credentialAccounts = await db
    .select({ id: account.id })
    .from(account)
    .where(and(eq(account.userId, ownerUserId), eq(account.providerId, 'credential')))
    .limit(1)
  const credentialAccountId = credentialAccounts[0]?.id
  if (!credentialAccountId) throw new Error('Owner credential account was not found.')

  const passwordHash = await context.password.hash(newPassword)
  await db.transaction(async (transaction) => {
    const updatedAccounts = await transaction
      .update(account)
      .set({ password: passwordHash, updatedAt: new Date() })
      .where(
        and(
          eq(account.id, credentialAccountId),
          eq(account.userId, ownerUserId),
          eq(account.providerId, 'credential'),
        ),
      )
      .returning({ id: account.id })

    if (updatedAccounts.length !== 1) throw new Error('Owner credential account was not updated.')
    await transaction.delete(session).where(eq(session.userId, ownerUserId))
  })
}

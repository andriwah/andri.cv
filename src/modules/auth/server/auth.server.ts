import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'

import { db } from '../../../database/db.server'
import { account, session, user, verification } from '../../../database/auth-schema'

type AuthOptions = { allowSignUp?: boolean }

const requiredEnvironmentValue = (name: string): string => {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is required by Better Auth`)
  return value
}

export const createAuth = ({ allowSignUp = false }: AuthOptions = {}) => {
  const baseURL = requiredEnvironmentValue('BETTER_AUTH_URL')
  return betterAuth({
    appName: 'Andri Portfolio',
    baseURL,
    secret: requiredEnvironmentValue('BETTER_AUTH_SECRET'),
    database: drizzleAdapter(db, {
      provider: 'pg',
      transaction: true,
      schema: { user, session, account, verification },
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: !allowSignUp,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      revokeSessionsOnPasswordReset: true,
    },
    trustedOrigins: [baseURL],
  })
}

export const auth = createAuth()

import { auth } from './auth.server'

export type OwnerAccess =
  | { status: 'anonymous' }
  | { status: 'non-owner' }
  | { status: 'owner'; user: { id: string; name: string; email: string } }
  | { status: 'unavailable' }

export const getOwnerAccess = async (headers: Headers): Promise<OwnerAccess> => {
  try {
    const session = await auth.api.getSession({ headers })
    if (!session) return { status: 'anonymous' }

    const ownerUserId = process.env.OWNER_USER_ID
    if (!ownerUserId || session.user.id !== ownerUserId) {
      return { status: 'non-owner' }
    }

    return {
      status: 'owner',
      user: { id: session.user.id, name: session.user.name, email: session.user.email },
    }
  } catch {
    return { status: 'unavailable' }
  }
}

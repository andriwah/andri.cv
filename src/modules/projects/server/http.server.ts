import { getOwnerAccess } from '../../auth/server/owner-access.server'

export const ownerFailureResponse = async (request: Request) => {
  const access = await getOwnerAccess(request.headers)
  if (access.status === 'owner') return null
  if (access.status === 'anonymous')
    return Response.json(
      { error: 'unauthorized' },
      { status: 401, headers: { 'cache-control': 'private, no-store' } },
    )
  if (access.status === 'non-owner')
    return Response.json(
      { error: 'forbidden' },
      { status: 403, headers: { 'cache-control': 'private, no-store' } },
    )
  return Response.json(
    { error: 'temporarily_unavailable' },
    { status: 503, headers: { 'cache-control': 'private, no-store' } },
  )
}

export const safeOperationError = (message: string, status = 500) =>
  Response.json({ error: message }, { status, headers: { 'cache-control': 'private, no-store' } })

export const databaseConflict = (error: unknown) =>
  typeof error === 'object' && error !== null && 'code' in error && error.code === '23505'

export const readJson = async (request: Request): Promise<unknown> => {
  try {
    return await request.json()
  } catch {
    return null
  }
}

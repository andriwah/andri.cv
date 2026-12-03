import { createFileRoute } from '@tanstack/react-router'

import { readOwnerMedia, removeOwnerMedia } from '../../../../modules/media/server/media.server'
import {
  ownerFailureResponse,
  safeOperationError,
} from '../../../../modules/projects/server/http.server'

const validId = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)

const getMedia = async ({ request, params }: { request: Request; params: { mediaId: string } }) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  if (!validId(params.mediaId)) return safeOperationError('Media tidak ditemukan.', 404)
  try {
    const media = await readOwnerMedia(params.mediaId)
    if (!media) return safeOperationError('Media tidak ditemukan.', 404)
    const download = new URL(request.url).searchParams.get('download') === '1'
    const disposition = media.asset.kind === 'cv_pdf' && download ? 'attachment' : 'inline'
    return new Response(media.bytes, {
      headers: {
        'content-type': media.asset.mimeType,
        'content-length': String(media.asset.byteSize),
        'content-disposition': `${disposition}; filename="${media.asset.kind === 'cv_pdf' ? 'cv.pdf' : `cover.${media.asset.mimeType === 'image/jpeg' ? 'jpg' : media.asset.mimeType.slice(6)}`}"`,
        'cache-control': 'private, no-store',
        'x-content-type-options': 'nosniff',
      },
    })
  } catch {
    return safeOperationError('Media tidak dapat dibaca.')
  }
}

const deleteMedia = async ({
  request,
  params,
}: {
  request: Request
  params: { mediaId: string }
}) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  if (!validId(params.mediaId)) return safeOperationError('Media tidak ditemukan.', 404)
  try {
    const result = await removeOwnerMedia(params.mediaId)
    if (result === 'missing') return safeOperationError('Media tidak ditemukan.', 404)
    if (result === 'referenced') return safeOperationError('Media masih digunakan.', 409)
    return Response.json({ deleted: true }, { headers: { 'cache-control': 'private, no-store' } })
  } catch {
    return safeOperationError('Media tidak dapat dihapus.')
  }
}

export const Route = createFileRoute('/api/admin/media/$mediaId')({
  server: { handlers: { GET: getMedia, DELETE: deleteMedia } },
})

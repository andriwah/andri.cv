import { createFileRoute } from '@tanstack/react-router'

import { readPublicMedia } from '../../../modules/media/server/media.server'

const getPublicMedia = async ({ params }: { params: { mediaId: string } }) => {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      params.mediaId,
    )
  )
    return new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } })
  try {
    const media = await readPublicMedia(params.mediaId)
    if (!media) return new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } })
    const isPdf = media.asset.kind === 'cv_pdf'
    return new Response(media.bytes, {
      headers: {
        'content-type': media.asset.mimeType,
        'content-length': String(media.asset.byteSize),
        'content-disposition': isPdf ? 'attachment; filename="cv.pdf"' : 'inline',
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
      },
    })
  } catch {
    return new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } })
  }
}

export const Route = createFileRoute('/api/media/$mediaId')({
  server: { handlers: { GET: getPublicMedia } },
})

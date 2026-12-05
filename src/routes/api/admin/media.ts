import { createFileRoute } from '@tanstack/react-router'

import {
  MediaRequestError,
  listOwnerMedia,
  uploadOwnerMedia,
} from '../../../modules/media/server/media.server'
import type { MediaKind } from '../../../modules/media/types'
import {
  ownerFailureResponse,
  safeOperationError,
} from '../../../modules/projects/server/http.server'

const mediaKinds = [
  'project_image',
  'cv_pdf',
  'logo_image',
  'home_image',
] as const satisfies readonly MediaKind[]

const readKind = (value: string | null): MediaKind | null =>
  mediaKinds.find((kind) => kind === value) ?? null

const cancelRequestBody = (reader: ReadableStreamDefaultReader<Uint8Array>) => {
  try {
    void reader.cancel('Upload request exceeded the allowed size.').then(
      () => undefined,
      (error: unknown) => {
        console.warn('[media] Could not cancel oversized request body.', {
          errorName: error instanceof Error ? error.name : 'unknown',
        })
      },
    )
  } catch (error) {
    console.warn('[media] Could not cancel oversized request body.', {
      errorName: error instanceof Error ? error.name : 'unknown',
    })
  }
}

const readRequestBodyWithinLimit = async (request: Request, maximumBytes: number) => {
  const reader = request.body?.getReader()
  if (!reader) return new ArrayBuffer(0)

  const chunks: Uint8Array[] = []
  let totalBytes = 0
  let reading = true
  while (reading) {
    let result: ReadableStreamReadResult<Uint8Array>
    try {
      result = await reader.read()
    } catch {
      throw new MediaRequestError('Isi request tidak dapat dibaca.', 400)
    }
    if (result.done) {
      reading = false
      continue
    }
    totalBytes += result.value.byteLength
    if (totalBytes > maximumBytes) {
      cancelRequestBody(reader)
      throw new MediaRequestError('Ukuran request melewati batas.', 413)
    }
    chunks.push(result.value)
  }

  const body = new Uint8Array(totalBytes)
  let offset = 0
  for (const chunk of chunks) {
    body.set(chunk, offset)
    offset += chunk.byteLength
  }
  return body.buffer
}

const getMedia = async ({ request }: { request: Request }) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  const kindValue = new URL(request.url).searchParams.get('kind')
  const kind = kindValue === null ? undefined : readKind(kindValue)
  if (kindValue !== null && !kind) return safeOperationError('Jenis media tidak ditemukan.', 400)
  const selectedKind = kind ?? undefined
  try {
    return Response.json(await listOwnerMedia(selectedKind), {
      headers: { 'cache-control': 'private, no-store' },
    })
  } catch {
    return safeOperationError('Daftar media tidak dapat dimuat.')
  }
}

const postMedia = async ({ request }: { request: Request }) => {
  const denied = await ownerFailureResponse(request)
  if (denied) return denied
  const maximumRequestBytes = 10 * 1024 * 1024 + 256 * 1024
  const contentLengthHeader = request.headers.get('content-length')
  if (contentLengthHeader !== null) {
    if (!/^\d+$/.test(contentLengthHeader))
      return safeOperationError('Ukuran request tidak valid.', 400)
    const contentLength = Number(contentLengthHeader)
    if (!Number.isSafeInteger(contentLength))
      return safeOperationError('Ukuran request tidak valid.', 400)
    if (contentLength > maximumRequestBytes)
      return safeOperationError('Ukuran request melewati batas.', 413)
  }
  try {
    const body = await readRequestBodyWithinLimit(request, maximumRequestBytes)
    const boundedRequest = new Request(request.url, {
      method: 'POST',
      headers: request.headers,
      body,
    })
    const formData = await boundedRequest.formData()
    const kind = readKind(
      typeof formData.get('kind') === 'string' ? String(formData.get('kind')) : null,
    )
    const file = formData.get('file')
    if (!kind || !(file instanceof File))
      return safeOperationError('File atau jenis media tidak valid.', 400)
    return Response.json(await uploadOwnerMedia(file, kind), {
      status: 201,
      headers: { 'cache-control': 'private, no-store' },
    })
  } catch (error) {
    if (error instanceof MediaRequestError) return safeOperationError(error.message, error.status)
    return safeOperationError('Media tidak dapat disimpan.')
  }
}

export const Route = createFileRoute('/api/admin/media')({
  server: { handlers: { GET: getMedia, POST: postMedia } },
})

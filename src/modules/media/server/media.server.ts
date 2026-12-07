import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { and, desc, eq, or } from 'drizzle-orm'

import {
  readLocalMedia,
  removeLocalMedia,
  writeLocalMedia,
} from '../../../integrations/filesystem/local-media.server'
import { db } from '../../../database/db.server'
import { mediaAssets, profileDrafts, profilePublications, projects } from '../../../database/schema'
import type { MediaKind } from '../types'

const imageLimits = { bytes: 5 * 1024 * 1024, pixels: 24_000_000, dimension: 6000 }
const pdfLimit = 10 * 1024 * 1024
const mimeByExtension = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  pdf: 'application/pdf',
} as const

export class MediaRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

const cleanOriginalName = (name: string) => {
  const safeName = name
    .normalize('NFKC')
    .replace(/[\\/]/g, '_')
    .split('')
    .filter((character) => character.charCodeAt(0) > 31 && character.charCodeAt(0) !== 127)
    .join('')
    .trim()
    .slice(0, 120)
  return safeName || 'upload'
}

const fileExtension = (name: string) => name.split('.').at(-1)?.toLowerCase() ?? ''

const verifyImageSignature = (bytes: Buffer, extension: string) => {
  if (extension === 'jpg')
    return (
      bytes.length >= 4 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff &&
      bytes.at(-2) === 0xff &&
      bytes.at(-1) === 0xd9
    )
  if (extension === 'png') {
    const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    const end = Buffer.from([0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130])
    return (
      bytes.length >= 20 &&
      bytes.subarray(0, 8).equals(signature) &&
      bytes.subarray(-12).equals(end)
    )
  }
  return (
    extension === 'webp' &&
    bytes.length >= 16 &&
    bytes.toString('ascii', 0, 4) === 'RIFF' &&
    bytes.toString('ascii', 8, 12) === 'WEBP' &&
    bytes.readUInt32LE(4) + 8 === bytes.length
  )
}

const verifyPdfSignature = (bytes: Buffer) => {
  const header = bytes.subarray(0, 8).toString('ascii')
  const tail = bytes.subarray(Math.max(0, bytes.length - 1024)).toString('latin1')
  const text = bytes.toString('latin1').toLowerCase()
  const htmlMarkers = ['<!doctype html', '<html', '<script', '<svg', '<?xml']
  return (
    /^%PDF-\d\.\d/.test(header) &&
    /%%EOF\s*$/.test(tail) &&
    !htmlMarkers.some((marker) => text.includes(marker))
  )
}

const validateImage = async (bytes: Buffer, extension: string) => {
  if (!verifyImageSignature(bytes, extension))
    throw new MediaRequestError('File gambar tidak valid.', 400)
  try {
    const image = sharp(bytes, {
      failOn: 'warning',
      limitInputPixels: imageLimits.pixels,
      limitInputChannels: 4,
      animated: false,
    })
    const metadata = await image.metadata()
    if (
      metadata.format !== (extension === 'jpg' ? 'jpeg' : extension) ||
      (metadata.pages !== undefined && metadata.pages !== 1) ||
      !metadata.width ||
      !metadata.height ||
      metadata.width > imageLimits.dimension ||
      metadata.height > imageLimits.dimension ||
      metadata.width * metadata.height > imageLimits.pixels
    )
      throw new MediaRequestError('Dimensi atau format gambar tidak didukung.', 400)
    await image.stats()
    return { width: metadata.width, height: metadata.height }
  } catch (error) {
    if (error instanceof MediaRequestError) throw error
    throw new MediaRequestError('Gambar tidak dapat didekode.', 400)
  }
}

const validateUpload = async (file: File, kind: MediaKind) => {
  const isPdf = kind === 'cv_pdf'
  const maximumBytes = isPdf ? pdfLimit : imageLimits.bytes
  if (file.size === 0) throw new MediaRequestError('File kosong tidak dapat diunggah.', 400)
  if (file.size > maximumBytes) throw new MediaRequestError('Ukuran file melewati batas.', 413)
  const extension = fileExtension(file.name)
  const allowedExtension = isPdf ? ['pdf'] : ['jpg', 'jpeg', 'png', 'webp']
  if (!allowedExtension.includes(extension))
    throw new MediaRequestError('Jenis file tidak didukung.', 415)
  const normalizedExtension = extension === 'jpeg' ? 'jpg' : extension
  const expectedMime = mimeByExtension[normalizedExtension as keyof typeof mimeByExtension]
  if (file.type !== expectedMime)
    throw new MediaRequestError('Jenis file tidak sesuai dengan isi file.', 415)
  const bytes = Buffer.from(await file.arrayBuffer())
  if (bytes.length !== file.size) throw new MediaRequestError('File tidak terbaca penuh.', 400)
  if (kind === 'cv_pdf') {
    if (!verifyPdfSignature(bytes)) throw new MediaRequestError('File PDF tidak valid.', 400)
    return {
      bytes,
      extension: normalizedExtension,
      mimeType: expectedMime,
      width: null,
      height: null,
    }
  }
  const dimensions = await validateImage(bytes, normalizedExtension)
  return { bytes, extension: normalizedExtension, mimeType: expectedMime, ...dimensions }
}

const toSummary = (asset: typeof mediaAssets.$inferSelect) => ({
  id: asset.id,
  kind: asset.kind,
  originalName: asset.originalName,
  mimeType: asset.mimeType,
  byteSize: asset.byteSize,
  width: asset.width,
  height: asset.height,
  createdAt: asset.createdAt,
})

export const listOwnerMedia = async (kind?: MediaKind) => {
  const rows = await db
    .select()
    .from(mediaAssets)
    .where(kind ? eq(mediaAssets.kind, kind) : undefined)
    .orderBy(desc(mediaAssets.createdAt))
  return rows.map(toSummary)
}

export const uploadOwnerMedia = async (file: File, kind: MediaKind) => {
  const validated = await validateUpload(file, kind)
  const id = randomUUID()
  const storageKey = await writeLocalMedia(kind, id, validated.extension, validated.bytes)
  try {
    const rows = await db
      .insert(mediaAssets)
      .values({
        id,
        kind,
        storageKey,
        originalName: cleanOriginalName(file.name),
        mimeType: validated.mimeType,
        byteSize: validated.bytes.length,
        width: validated.width,
        height: validated.height,
      })
      .returning()
    const asset = rows.at(0)
    if (!asset) throw new Error('Media asset insert returned no row.')
    return toSummary(asset)
  } catch (error) {
    let cleanupError: unknown
    try {
      await removeLocalMedia(storageKey)
    } catch (failure) {
      cleanupError = failure
    }
    if (cleanupError !== undefined) {
      console.error('[media] Upload file cleanup failed after metadata insert failure.', {
        mediaId: id,
        insertErrorName: error instanceof Error ? error.name : 'unknown',
        cleanupErrorName: cleanupError instanceof Error ? cleanupError.name : 'unknown',
      })
    }
    throw error
  }
}

export const readOwnerMedia = async (id: string) => {
  const rows = await db.select().from(mediaAssets).where(eq(mediaAssets.id, id)).limit(1)
  const asset = rows.at(0)
  if (!asset) return null
  const bytes = await readLocalMedia(asset.storageKey)
  return { asset: toSummary(asset), bytes }
}

export const removeOwnerMedia = async (id: string) => {
  const outcome = await db.transaction(async (transaction) => {
    const rows = await transaction
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .for('update')
      .limit(1)
    const asset = rows.at(0)
    if (!asset) return { status: 'missing' as const }
    const draftProjectReference = await transaction
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.draftCoverMediaId, id))
      .limit(1)
    if (draftProjectReference.length > 0) return { status: 'referenced' as const }
    const publishedProjectReference = await transaction
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.publishedCoverMediaId, id))
      .limit(1)
    if (publishedProjectReference.length > 0) return { status: 'referenced' as const }
    const draftProfileReference = await transaction
      .select({ id: profileDrafts.id })
      .from(profileDrafts)
      .where(
        or(
          eq(profileDrafts.cvMediaId, id),
          eq(profileDrafts.logoLightMediaId, id),
          eq(profileDrafts.logoDarkMediaId, id),
          eq(profileDrafts.homeImageOneMediaId, id),
          eq(profileDrafts.homeImageTwoMediaId, id),
          eq(profileDrafts.homeMapMediaId, id),
        ),
      )
      .limit(1)
    if (draftProfileReference.length > 0) return { status: 'referenced' as const }
    const publishedProfileReference = await transaction
      .select({ id: profilePublications.id })
      .from(profilePublications)
      .where(
        or(
          eq(profilePublications.cvMediaId, id),
          eq(profilePublications.logoLightMediaId, id),
          eq(profilePublications.logoDarkMediaId, id),
          eq(profilePublications.homeImageOneMediaId, id),
          eq(profilePublications.homeImageTwoMediaId, id),
          eq(profilePublications.homeMapMediaId, id),
        ),
      )
      .limit(1)
    if (publishedProfileReference.length > 0) return { status: 'referenced' as const }
    await transaction.delete(mediaAssets).where(eq(mediaAssets.id, id))
    return { status: 'removed' as const, storageKey: asset.storageKey }
  })
  if (outcome.status === 'removed' && outcome.storageKey) await removeLocalMedia(outcome.storageKey)
  return outcome.status
}

export const readPublicMedia = async (id: string) => {
  const rows = await db.select().from(mediaAssets).where(eq(mediaAssets.id, id)).limit(1)
  const row = rows.at(0)
  if (!row) return null
  const references = await Promise.all([
    db
      .select({ id: projects.id })
      .from(projects)
      .where(and(eq(projects.publishedCoverMediaId, id), eq(projects.published, true)))
      .limit(1),
    db
      .select({ id: profilePublications.id })
      .from(profilePublications)
      .where(eq(profilePublications.cvMediaId, id))
      .limit(1),
    db
      .select({ id: profilePublications.id })
      .from(profilePublications)
      .where(
        or(
          eq(profilePublications.logoLightMediaId, id),
          eq(profilePublications.logoDarkMediaId, id),
          eq(profilePublications.homeImageOneMediaId, id),
          eq(profilePublications.homeImageTwoMediaId, id),
          eq(profilePublications.homeMapMediaId, id),
        ),
      )
      .limit(1),
  ])
  if (!references.some((result) => result.length > 0)) return null
  const bytes = await readLocalMedia(row.storageKey)
  return { asset: toSummary(row), bytes }
}

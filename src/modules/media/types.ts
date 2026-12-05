import type { DatabaseMediaKind } from '../../database/schema'

export type MediaKind = DatabaseMediaKind

export type MediaAssetSummary = {
  id: string
  kind: MediaKind
  originalName: string
  mimeType: string
  byteSize: number
  width: number | null
  height: number | null
  createdAt: Date
}

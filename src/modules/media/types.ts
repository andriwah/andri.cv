export type MediaKind = 'project_image' | 'cv_pdf'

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

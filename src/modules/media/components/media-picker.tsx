import { useEffect, useState } from 'react'

import { m } from '../../../paraglide/messages.js'
import type { MediaKind } from '../types'

type MediaAsset = {
  id: string
  kind: MediaKind
  originalName: string
  mimeType: string
  byteSize: number
  width: number | null
  height: number | null
}

const parseMediaAsset = (value: unknown): MediaAsset | null => {
  if (typeof value !== 'object' || value === null) return null
  if (
    !('id' in value) ||
    typeof value.id !== 'string' ||
    !('kind' in value) ||
    (value.kind !== 'project_image' && value.kind !== 'cv_pdf') ||
    !('originalName' in value) ||
    typeof value.originalName !== 'string' ||
    !('mimeType' in value) ||
    typeof value.mimeType !== 'string' ||
    !('byteSize' in value) ||
    typeof value.byteSize !== 'number' ||
    !('width' in value) ||
    !(typeof value.width === 'number' || value.width === null) ||
    !('height' in value) ||
    !(typeof value.height === 'number' || value.height === null)
  )
    return null
  return {
    id: value.id,
    kind: value.kind,
    originalName: value.originalName,
    mimeType: value.mimeType,
    byteSize: value.byteSize,
    width: value.width,
    height: value.height,
  }
}

const parseMediaAssetList = (value: unknown): MediaAsset[] | null => {
  if (!Array.isArray(value)) return null
  const assets: MediaAsset[] = []
  for (const item of value) {
    const asset = parseMediaAsset(item)
    if (!asset) return null
    assets.push(asset)
  }
  return assets
}

const formatFileSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`

export const MediaPicker = ({
  kind,
  value,
  disabled,
  onChange,
  onUploadStateChange,
}: {
  kind: MediaKind
  value: string | null
  disabled: boolean
  onChange: (value: string | null) => void
  onUploadStateChange: (uploading: boolean) => void
}) => {
  const [assets, setAssets] = useState<MediaAsset[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [message, setMessage] = useState('')
  const isCover = kind === 'project_image'
  const heading = isCover ? m.media_cover_heading() : m.media_cv_heading()
  const selectedAsset = assets.find((asset) => asset.id === value) ?? null

  useEffect(() => {
    let active = true
    const loadAssets = async () => {
      try {
        const response = await fetch(`/api/admin/media?kind=${kind}`, { cache: 'no-store' })
        const result: unknown = await response.json()
        const parsed = parseMediaAssetList(result)
        if (!response.ok || !parsed) throw new Error('media_list_failed')
        if (active) setAssets(parsed)
      } catch {
        if (active) setMessage(m.media_library_error())
      } finally {
        if (active) setIsLoading(false)
      }
    }
    void loadAssets()
    return () => {
      active = false
    }
  }, [kind])

  const upload = async (file: File) => {
    setMessage('')
    setIsUploading(true)
    onUploadStateChange(true)
    try {
      const formData = new FormData()
      formData.set('kind', kind)
      formData.set('file', file)
      const response = await fetch('/api/admin/media', { method: 'POST', body: formData })
      const result: unknown = await response.json()
      const asset = parseMediaAsset(result)
      if (!response.ok || !asset || asset.kind !== kind) throw new Error('media_upload_failed')
      setAssets((current) => [asset, ...current.filter((item) => item.id !== asset.id)])
      onChange(asset.id)
    } catch {
      setMessage(m.media_upload_error())
    } finally {
      setIsUploading(false)
      onUploadStateChange(false)
    }
  }

  return (
    <section
      className="grid gap-3 rounded border border-editorial-rule p-4"
      aria-busy={isLoading || isUploading}
    >
      <h3 className="m-0 text-base font-semibold">{heading}</h3>
      {isCover && selectedAsset && selectedAsset.width && selectedAsset.height && (
        <img
          className="max-h-56 max-w-full rounded object-contain"
          src={`/api/admin/media/${selectedAsset.id}`}
          width={selectedAsset.width}
          height={selectedAsset.height}
          alt={m.media_preview_image()}
        />
      )}
      {selectedAsset && !isCover && (
        <div className="grid gap-2">
          <p className="m-0 text-sm">
            {m.media_selected_file({
              name: selectedAsset.originalName,
              size: formatFileSize(selectedAsset.byteSize),
            })}
          </p>
          <div className="flex flex-wrap gap-4">
            <a href={`/api/admin/media/${selectedAsset.id}`} target="_blank" rel="noreferrer">
              {m.media_preview_file()}
            </a>
            <a href={`/api/admin/media/${selectedAsset.id}?download=1`}>
              {m.media_download_file()}
            </a>
          </div>
        </div>
      )}
      <label className="grid max-w-xl gap-2 text-sm font-medium" htmlFor={`media-picker-${kind}`}>
        {isCover ? m.media_cover_select() : m.media_cv_heading()}
        <select
          id={`media-picker-${kind}`}
          value={value ?? ''}
          disabled={disabled || isLoading || isUploading}
          onChange={(event) => onChange(event.target.value || null)}
          className="min-h-11 rounded border border-editorial-rule bg-transparent px-3"
        >
          <option value="">{isCover ? m.media_cover_none() : m.media_cv_none()}</option>
          {assets.map((asset) => (
            <option key={asset.id} value={asset.id}>
              {asset.originalName} · {formatFileSize(asset.byteSize)}
            </option>
          ))}
        </select>
      </label>
      <label className="inline-flex min-h-11 w-fit cursor-pointer items-center rounded border border-editorial-rule px-4 font-semibold">
        {isUploading ? m.media_uploading() : isCover ? m.media_cover_upload() : m.media_cv_upload()}
        <input
          className="sr-only"
          type="file"
          accept={isCover ? 'image/jpeg,image/png,image/webp' : 'application/pdf'}
          disabled={disabled || isUploading}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0]
            event.currentTarget.value = ''
            if (file) void upload(file)
          }}
        />
      </label>
      {message && (
        <p className="m-0 text-sm text-red-800" role="alert">
          {message}
        </p>
      )}
    </section>
  )
}

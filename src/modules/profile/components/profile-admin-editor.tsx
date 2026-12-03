import { useEffect, useRef, useState } from 'react'

import { m } from '../../../paraglide/messages.js'
import { emptyProfileDraft, profileAdminDraftSchema } from '../schemas'
import { ProfileAdminForm } from './profile-admin-form'
import { parseProfileServerErrors, useProfileForm } from './profile-form'
import type { ProfileServerFieldError } from './profile-form'

const saveUrl = '/api/admin/profile'
const publishUrl = `${saveUrl}/publish`

const ProfileAdminEditor = () => {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isMediaUploading, setIsMediaUploading] = useState(false)
  const isSavingRef = useRef(false)
  const isMediaUploadingRef = useRef(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [serverErrors, setServerErrors] = useState<ProfileServerFieldError[]>([])
  const [defaultValues, setDefaultValues] = useState(() => emptyProfileDraft())
  const [cvMediaId, setCvMediaId] = useState<string | null>(null)
  const form = useProfileForm({
    defaultValues,
    onSubmit: async (value) => {
      if (isMediaUploadingRef.current) {
        setMessage(m.media_wait_for_upload())
        return
      }
      if (isSavingRef.current) return
      isSavingRef.current = true
      setIsSaving(true)
      setMessage('')
      setServerErrors([])
      try {
        const response = await fetch(saveUrl, {
          method: 'PUT',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ ...value, cvMediaId }),
        })
        const result: unknown = await response.json()
        if (!response.ok) {
          setServerErrors(parseProfileServerErrors(result))
          setMessage(m.profile_validation_error())
          return
        }
        setDefaultValues(value)
        form.reset(value)
        setHasUnsavedChanges(false)
        setMessage(m.profile_saved())
      } catch {
        setMessage(m.profile_save_error())
      } finally {
        isSavingRef.current = false
        setIsSaving(false)
      }
    },
  })

  useEffect(() => {
    let active = true
    const loadDraft = async () => {
      try {
        const response = await fetch(saveUrl, { cache: 'no-store' })
        const value: unknown = await response.json()
        const parsed = profileAdminDraftSchema.safeParse(value)
        if (!response.ok || !parsed.success) throw new Error(m.profile_load_error())
        if (active) {
          const { cvMediaId: draftCvMediaId, ...profile } = parsed.data
          setCvMediaId(draftCvMediaId)
          setDefaultValues(profile)
          form.reset(profile)
        }
      } catch (error) {
        if (active) setMessage(error instanceof Error ? error.message : m.profile_load_error())
      } finally {
        if (active) setLoading(false)
      }
    }
    void loadDraft()
    return () => {
      active = false
    }
  }, [form])

  const publish = async () => {
    if (isMediaUploadingRef.current) {
      setMessage(m.media_wait_for_upload())
      return
    }
    if (isSavingRef.current || hasUnsavedChanges) {
      setMessage(m.profile_publish_save_first())
      return
    }
    setMessage('')
    try {
      const response = await fetch(publishUrl, { method: 'POST' })
      const result: unknown = await response.json()
      if (!response.ok) {
        setServerErrors(parseProfileServerErrors(result))
        setMessage(m.profile_publish_invalid())
        return
      }
      setServerErrors([])
      setMessage(m.profile_publish_success())
    } catch {
      setMessage(m.profile_publish_error())
    }
  }

  const markChanged = () => {
    setHasUnsavedChanges(true)
    setServerErrors([])
  }
  const updateMediaUploadState = (uploading: boolean) => {
    isMediaUploadingRef.current = uploading
    setIsMediaUploading(uploading)
  }

  if (loading) return <p role="status">{m.profile_loading()}</p>
  return (
    <ProfileAdminForm
      form={form}
      message={message}
      isSaving={isSaving}
      isMediaUploading={isMediaUploading}
      hasUnsavedChanges={hasUnsavedChanges}
      serverErrors={serverErrors}
      cvMediaId={cvMediaId}
      onEdit={markChanged}
      onCvChange={(value) => {
        setCvMediaId(value)
        markChanged()
      }}
      onMediaUploadStateChange={updateMediaUploadState}
      onMessage={setMessage}
      onPublish={() => void publish()}
    />
  )
}

export { ProfileAdminEditor }

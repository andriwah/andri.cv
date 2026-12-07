import { useEffect, useRef, useState } from 'react'

import { m } from '../../../paraglide/messages.js'
import { emptyProfileDraft, emptyProfileMediaReferences, profileAdminDraftSchema } from '../schemas'
import type { ProfileMediaReferences } from '../schemas'
import { ProfileAdminForm } from './profile-admin-form'
import { parseProfileServerErrors, useProfileForm } from './profile-form'
import type { ProfileServerFieldError } from './profile-form'

const saveUrl = '/api/admin/profile'
const publishUrl = `${saveUrl}/publish`
const unpublishUrl = `${saveUrl}/unpublish`

const ProfileAdminEditor = () => {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isMediaUploading, setIsMediaUploading] = useState(false)
  const [isUnpublishing, setIsUnpublishing] = useState(false)
  const isSavingRef = useRef(false)
  const isMediaUploadingRef = useRef(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [serverErrors, setServerErrors] = useState<ProfileServerFieldError[]>([])
  const [defaultValues, setDefaultValues] = useState(() => emptyProfileDraft())
  const [mediaReferences, setMediaReferences] = useState<ProfileMediaReferences>(
    emptyProfileMediaReferences,
  )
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
          body: JSON.stringify({ ...value, ...mediaReferences }),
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
          const {
            cvMediaId,
            logoLightMediaId,
            logoDarkMediaId,
            homeImageOneMediaId,
            homeImageTwoMediaId,
            homeMapMediaId,
            ...profile
          } = parsed.data
          setMediaReferences({
            cvMediaId,
            logoLightMediaId,
            logoDarkMediaId,
            homeImageOneMediaId,
            homeImageTwoMediaId,
            homeMapMediaId,
          })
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
  const updateMediaReference = (field: keyof ProfileMediaReferences, value: string | null) => {
    setMediaReferences((current) => ({ ...current, [field]: value }))
    markChanged()
  }
  const updateMediaUploadState = (uploading: boolean) => {
    isMediaUploadingRef.current = uploading
    setIsMediaUploading(uploading)
  }

  const unpublish = async () => {
    if (isSavingRef.current || isMediaUploadingRef.current || hasUnsavedChanges) {
      setMessage(m.profile_publish_save_first())
      return
    }
    setMessage('')
    setIsUnpublishing(true)
    try {
      const response = await fetch(unpublishUrl, { method: 'POST' })
      if (!response.ok) throw new Error('unpublish_failed')
      setMessage(m.profile_unpublish_success())
    } catch {
      setMessage(m.profile_unpublish_error())
    } finally {
      setIsUnpublishing(false)
    }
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
      mediaReferences={mediaReferences}
      onEdit={markChanged}
      onMediaChange={updateMediaReference}
      onMediaUploadStateChange={updateMediaUploadState}
      onMessage={setMessage}
      onPublish={() => void publish()}
      isUnpublishing={isUnpublishing}
      onUnpublish={() => void unpublish()}
    />
  )
}

export { ProfileAdminEditor }

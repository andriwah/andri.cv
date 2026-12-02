import { useEffect, useState } from 'react'

import { emptyProfileDraft, profileDraftSchema } from '../schemas'
import { ProfileAdminForm } from './profile-admin-form'
import { parseProfileServerErrors, useProfileForm } from './profile-form'
import type { ProfileServerFieldError } from './profile-form'

const saveUrl = '/api/admin/profile'
const publishUrl = `${saveUrl}/publish`

const ProfileAdminEditor = () => {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [serverErrors, setServerErrors] = useState<ProfileServerFieldError[]>([])
  const [defaultValues, setDefaultValues] = useState(() => emptyProfileDraft())
  const form = useProfileForm({
    defaultValues,
    onSubmit: async (value) => {
      setIsSaving(true)
      setMessage('')
      setServerErrors([])
      try {
        const response = await fetch(saveUrl, {
          method: 'PUT',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(value),
        })
        const result: unknown = await response.json()
        if (!response.ok) {
          setServerErrors(parseProfileServerErrors(result))
          setMessage('Periksa field dan bahasa yang ditandai.')
          return
        }
        setDefaultValues(value)
        form.reset(value)
        setHasUnsavedChanges(false)
        setMessage('Draft profil tersimpan.')
      } catch {
        setMessage('Draft profil tidak dapat disimpan. Periksa koneksi dan coba lagi.')
      } finally {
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
        const parsed = profileDraftSchema.safeParse(value)
        if (!response.ok || !parsed.success) throw new Error('Profil draft tidak dapat dimuat.')
        if (active) {
          setDefaultValues(parsed.data)
          form.reset(parsed.data)
        }
      } catch (error) {
        if (active)
          setMessage(error instanceof Error ? error.message : 'Profil draft tidak dapat dimuat.')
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
    if (isSaving || hasUnsavedChanges) {
      setMessage('Simpan perubahan sebelum publish.')
      return
    }
    setMessage('')
    try {
      const response = await fetch(publishUrl, { method: 'POST' })
      const result: unknown = await response.json()
      if (!response.ok) {
        setServerErrors(parseProfileServerErrors(result))
        setMessage('Profil belum lengkap untuk diterbitkan.')
        return
      }
      setServerErrors([])
      setMessage('Profil diterbitkan dalam Bahasa Indonesia dan English.')
    } catch {
      setMessage('Profil tidak dapat diterbitkan. Periksa koneksi dan coba lagi.')
    }
  }

  const markChanged = () => {
    setHasUnsavedChanges(true)
    setServerErrors([])
  }

  if (loading) return <p role="status">Memuat draft profil…</p>
  return (
    <ProfileAdminForm
      form={form}
      message={message}
      isSaving={isSaving}
      hasUnsavedChanges={hasUnsavedChanges}
      serverErrors={serverErrors}
      onEdit={markChanged}
      onMessage={setMessage}
      onPublish={() => void publish()}
    />
  )
}

export { ProfileAdminEditor }

import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import { PublicAbout } from '../modules/profile/components/public-profile'
import { profileDraftSchema } from '../modules/profile/schemas'
import type { ProfileContent } from '../modules/profile/schemas'

const AdminProfilePreview = () => {
  const [profile, setProfile] = useState<ProfileContent | null>(null)
  const [message, setMessage] = useState('Memuat preview…')
  useEffect(() => {
    let active = true
    const loadPreview = async () => {
      try {
        const response = await fetch('/api/admin/profile/preview', { cache: 'no-store' })
        const result: unknown = await response.json()
        const parsed = profileDraftSchema.safeParse(result)
        if (!response.ok || !parsed.success) throw new Error('Preview profil tidak dapat dimuat.')
        if (active) {
          setProfile(parsed.data)
          setMessage('')
        }
      } catch (error) {
        if (active)
          setMessage(error instanceof Error ? error.message : 'Preview profil tidak dapat dimuat.')
      }
    }
    void loadPreview()
    return () => {
      active = false
    }
  }, [])
  return (
    <>
      <p className="preview-banner" role="status">
        Preview privat · ID / EN
      </p>
      {message && <p role="status">{message}</p>}
      {profile && (
        <>
          <PublicAbout profile={profile} locale="id" />
          <PublicAbout profile={profile} locale="en" />
        </>
      )}
    </>
  )
}

export const Route = createFileRoute('/admin/profile_/preview')({
  component: AdminProfilePreview,
  head: () => ({
    meta: [{ name: 'robots', content: 'noindex, nofollow' }, { title: 'Private profile preview' }],
  }),
})

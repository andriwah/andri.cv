import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import { Button } from '../components/ui/button'
import { PublicHome } from '../modules/profile/components/public-profile'
import * as profileSchemas from '../modules/profile/schemas'
import type { ProfileMediaReferences } from '../modules/profile/schemas'
import { m } from '../paraglide/messages.js'

type ProfileContent = profileSchemas.ProfileContent
type ProfileLocale = profileSchemas.ProfileLocale

const AdminProfilePreview = () => {
  const [profile, setProfile] = useState<ProfileContent | null>(null)
  const [mediaReferences, setMediaReferences] = useState<ProfileMediaReferences>(
    profileSchemas.emptyProfileMediaReferences(),
  )
  const [locale, setLocale] = useState<ProfileLocale>('id')
  const [status, setStatus] = useState<'loading' | 'failed' | null>('loading')
  useEffect(() => {
    let active = true
    const loadPreview = async () => {
      try {
        const response = await fetch('/api/admin/profile/preview', { cache: 'no-store' })
        const result: unknown = await response.json()
        const parsed = profileSchemas.profileAdminDraftSchema.safeParse(result)
        if (!response.ok || !parsed.success) {
          if (active) {
            setProfile(null)
            setStatus('failed')
          }
          return
        }
        if (active) {
          const {
            cvMediaId,
            logoLightMediaId,
            logoDarkMediaId,
            homeImageOneMediaId,
            homeImageTwoMediaId,
            homeMapMediaId,
            ...content
          } = parsed.data
          setProfile(content)
          setMediaReferences({
            cvMediaId,
            logoLightMediaId,
            logoDarkMediaId,
            homeImageOneMediaId,
            homeImageTwoMediaId,
            homeMapMediaId,
          })
          setStatus(null)
        }
      } catch {
        if (active) setStatus('failed')
      }
    }
    void loadPreview()
    return () => {
      active = false
    }
  }, [])
  useEffect(() => {
    document.title = m.profile_preview_title({}, { locale })
  }, [locale])
  return (
    <>
      <div className="preview-controls mx-auto flex max-w-[1512px] items-center justify-between gap-4 px-[clamp(1.25rem,5.1vw,5rem)] py-4 max-[420px]:px-4">
        <p
          className="preview-banner bg-editorial-ink px-8 py-4 text-center text-editorial-paper-raised"
          role="status"
        >
          {m.private_profile_preview({ locale: locale.toUpperCase() }, { locale })}
        </p>
        <div
          className="flex gap-2"
          role="group"
          aria-label={m.preview_language_selection({}, { locale })}
        >
          {(['id', 'en'] as const).map((targetLocale) => (
            <Button
              key={targetLocale}
              className="min-w-12 rounded border-editorial-rule bg-transparent text-editorial-ink hover:bg-editorial-hover"
              variant="outline"
              type="button"
              aria-pressed={locale === targetLocale}
              onClick={() => setLocale(targetLocale)}
            >
              {targetLocale.toUpperCase()}
            </Button>
          ))}
        </div>
      </div>
      {status && (
        <p className="mx-auto max-w-[1512px] px-[clamp(1.25rem,5.1vw,5rem)]" role="status">
          {status === 'loading'
            ? m.preview_loading({}, { locale })
            : m.profile_preview_unavailable({}, { locale })}
        </p>
      )}
      {profile && (
        <PublicHome
          profile={profile}
          locale={locale}
          projects={[]}
          mediaReferences={mediaReferences}
          isPreview
        />
      )}
    </>
  )
}

export const Route = createFileRoute('/admin/profile_/preview')({
  component: AdminProfilePreview,
  head: () => ({
    meta: [
      { name: 'robots', content: 'noindex, nofollow' },
      { title: m.profile_preview_title({}, { locale: 'id' }) },
    ],
  }),
})

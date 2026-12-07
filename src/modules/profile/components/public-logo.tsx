import { useEffect, useState } from 'react'

import { m } from '../../../paraglide/messages.js'

import type { ProfileContent, ProfileLocale, ProfileMediaReferences } from '../schemas'

type PublicLogoProps = {
  profile: ProfileContent | null
  mediaReferences: Partial<ProfileMediaReferences>
  locale: ProfileLocale
  isPreview: boolean
  variant?: 'header' | 'footer'
}

export const PublicLogo = ({
  profile,
  mediaReferences,
  locale,
  isPreview,
  variant = 'header',
}: PublicLogoProps) => {
  const [lightFailed, setLightFailed] = useState(false)
  const [darkFailed, setDarkFailed] = useState(false)
  const name = profile?.logoText.trim() || m.lorem_short({}, { locale })
  const logoLightId = mediaReferences.logoLightMediaId
  const mediaUrl = (id: string) =>
    `${isPreview ? '/api/admin/media/' : '/api/media/'}${encodeURIComponent(id)}`
  const isFooter = variant === 'footer'

  useEffect(() => {
    setLightFailed(false)
    setDarkFailed(false)
  }, [mediaReferences.logoLightMediaId, mediaReferences.logoDarkMediaId])

  return (
    <a
      className={
        isFooter
          ? 'inline-flex min-h-11 shrink-0 items-center whitespace-nowrap text-sm font-extrabold leading-none tracking-editorial-tight no-underline'
          : 'editorial-wordmark inline-flex min-h-11 shrink-0 items-center whitespace-nowrap text-type-editorial-wordmark font-extrabold tracking-editorial-tight no-underline max-[420px]:max-w-[5.5rem] max-[420px]:truncate'
      }
      data-testid={isFooter ? 'footer-logo' : undefined}
      href={`/${locale}`}
    >
      {profile?.logoMode === 'image' && logoLightId && !lightFailed ? (
        <>
          <img
            className={
              isFooter
                ? 'block max-h-8 max-w-28 object-contain dark:hidden'
                : 'editorial-logo-light block max-h-12 max-w-40 object-contain max-[900px]:max-h-9 max-[900px]:max-w-24 dark:hidden'
            }
            src={mediaUrl(logoLightId)}
            alt={name}
            onError={() => setLightFailed(true)}
          />
          {mediaReferences.logoDarkMediaId && !darkFailed ? (
            <img
              className={
                isFooter
                  ? 'hidden max-h-8 max-w-28 object-contain dark:block'
                  : 'editorial-logo-dark hidden max-h-12 max-w-40 object-contain max-[900px]:max-h-9 max-[900px]:max-w-24 dark:block'
              }
              src={mediaUrl(mediaReferences.logoDarkMediaId)}
              alt={name}
              onError={() => setDarkFailed(true)}
            />
          ) : (
            <span
              className={
                isFooter ? 'hidden dark:inline' : 'editorial-logo-dark-fallback hidden dark:inline'
              }
            >
              {name}
            </span>
          )}
        </>
      ) : (
        name
      )}
    </a>
  )
}

import { m } from '../../../paraglide/messages.js'
import { countryFlagEmoji } from '../country-flag'
import type { ProfileContent, ProfileLocale } from '../schemas'

export const PublicIdentityBadge = ({
  profile,
  locale,
  compact = false,
}: {
  profile: ProfileContent | null
  locale: ProfileLocale
  compact?: boolean
}) => {
  const flag = countryFlagEmoji(profile?.countryFlagCode ?? 'ID')
  const identity = profile?.publicIdentity[locale].trim() || m.lorem_short({}, { locale })
  const country = profile?.publicCountry[locale].trim() || m.lorem_short({}, { locale })
  const identityText = `${identity} · ${country}`

  return (
    <p
      className={`editorial-identity-badge m-0 inline-flex max-w-full items-center rounded-full border border-editorial-rule bg-editorial-paper-raised font-semibold text-editorial-ink-soft shadow-sm ${
        compact ? 'truncate px-2.5 py-0.5 text-[0.65rem] leading-tight' : 'px-4 py-2 text-sm'
      }`}
    >
      <span aria-hidden="true">{flag}</span>
      <span className={compact ? 'ml-1 truncate' : 'ml-2'}>{identityText}</span>
    </p>
  )
}

export const PublicIdentityMap = ({
  profile,
  locale,
  compact = false,
  className = '',
  mapMediaId = null,
  isPreview = false,
}: {
  profile: ProfileContent | null
  locale: ProfileLocale
  compact?: boolean
  className?: string
  mapMediaId?: string | null
  isPreview?: boolean
}) => {
  const mapSrc = mapMediaId
    ? `${isPreview ? '/api/admin/media/' : '/api/media/'}${encodeURIComponent(mapMediaId)}`
    : '/indonesia-map.svg'
  return (
    <div className={`editorial-identity-map ${className}`}>
      <PublicIdentityBadge profile={profile} locale={locale} compact={compact} />
      <figure
        className={
          compact
            ? 'editorial-map m-0 mx-auto w-20 max-w-full justify-self-center text-editorial-accent'
            : 'editorial-map editorial-map-home m-0 mx-auto w-full max-w-[35.5rem] justify-self-center text-editorial-accent max-[760px]:w-[min(77vw,19.5rem)] max-[760px]:max-w-[19.5rem]'
        }
      >
        <img
          data-testid="home-map"
          src={mapSrc}
          alt=""
          aria-hidden="true"
          className={
            compact
              ? 'block h-6 w-full object-contain dark:invert'
              : 'block h-auto w-full dark:invert'
          }
        />
      </figure>
    </div>
  )
}

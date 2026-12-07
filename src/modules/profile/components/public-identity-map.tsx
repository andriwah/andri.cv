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
  const flag = profile ? countryFlagEmoji(profile.countryFlagCode) : countryFlagEmoji('ID')
  const identityText = profile
    ? `${profile.publicIdentity[locale]} · ${profile.publicCountry[locale]}`
    : 'Software Engineer · Indonesia'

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
}: {
  profile: ProfileContent | null
  locale: ProfileLocale
  compact?: boolean
  className?: string
}) => (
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
        src="/indonesia-map.svg"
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

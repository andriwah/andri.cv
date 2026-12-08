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

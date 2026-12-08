import type { ProfileContent, ProfileLocale } from '../schemas'
import { PublicIdentityBadge } from './public-identity-badge'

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

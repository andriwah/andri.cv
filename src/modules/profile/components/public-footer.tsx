import { m } from '../../../paraglide/messages.js'

import type { ProfileContent, ProfileLocale, ProfileMediaReferences } from '../schemas'
import { PublicLogo } from './public-logo'

export const PublicFooter = ({
  profile,
  locale,
  mediaReferences = {},
  isPreview = false,
}: {
  profile: ProfileContent | null
  locale: ProfileLocale
  mediaReferences?: Partial<ProfileMediaReferences>
  isPreview?: boolean
}) => {
  const name = profile?.name.trim() || m.footer_name_fallback({}, { locale })
  return (
    <footer
      data-testid="public-footer"
      className="editorial-footer flex min-h-20 flex-col items-start justify-center gap-4 py-6 text-type-editorial-label text-editorial-body sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="m-0">
        {m.footer_copyright({ year: String(new Date().getFullYear()), name }, { locale })}
      </p>
      <PublicLogo
        profile={profile}
        mediaReferences={mediaReferences}
        locale={locale}
        isPreview={isPreview}
        variant="footer"
      />
    </footer>
  )
}

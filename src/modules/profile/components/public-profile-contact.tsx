import { m } from '../../../paraglide/messages.js'

import type { ProfileContent, ProfileLocale } from '../schemas'

export const ProfileContact = ({
  profile,
  locale,
  cvMediaId,
  isPreview = false,
}: {
  profile: ProfileContent | null
  locale: ProfileLocale
  cvMediaId: string | null
  isPreview?: boolean
}) => {
  if (
    !profile ||
    (!profile.contact.email && !profile.contact.linkedin && !profile.contact.github && !cvMediaId)
  )
    return null
  return (
    <section
      className="editorial-contact grid grid-cols-[minmax(10rem,0.8fr)_minmax(0,1.2fr)] gap-12 py-[clamp(2rem,4vw,3.5rem)] max-[760px]:grid-cols-1 max-[760px]:gap-8"
      id="contact"
      aria-labelledby="contact-title"
    >
      <div className="editorial-section-label mb-0 flex items-start justify-between gap-4 text-type-editorial-label tabular-nums text-editorial-accent">
        <span>04</span>
        <p className="m-0 font-editorial-serif text-type-editorial-program italic text-editorial-kicker">
          {m.contact_heading({}, { locale })}
        </p>
      </div>
      <h2
        id="contact-title"
        className="col-start-2 m-0 text-type-home-section font-editorial-display leading-editorial-display tracking-editorial-display wrap-anywhere uppercase max-[760px]:col-start-1 max-[760px]:text-type-home-section-mobile"
      >
        {m.contact_heading({}, { locale })}
      </h2>
      <div className="editorial-contact-links col-start-2 mt-8 grid grid-cols-2 gap-x-8 gap-y-0 max-[760px]:col-start-1 max-[760px]:mt-0 max-[760px]:grid-cols-1">
        {profile.contact.email && (
          <a
            className="flex min-h-16 items-center justify-between border-b border-editorial-rule font-editorial-medium text-inherit no-underline hover:text-editorial-accent hover:underline"
            href={`mailto:${profile.contact.email}`}
          >
            {m.send_email({}, { locale })} <span aria-hidden="true">↗</span>
          </a>
        )}
        {profile.contact.linkedin && (
          <a
            className="flex min-h-16 items-center justify-between border-b border-editorial-rule font-editorial-medium text-inherit no-underline hover:text-editorial-accent hover:underline"
            href={profile.contact.linkedin}
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn <span aria-hidden="true">↗</span>
          </a>
        )}
        {profile.contact.github && (
          <a
            className="flex min-h-16 items-center justify-between border-b border-editorial-rule font-editorial-medium text-inherit no-underline hover:text-editorial-accent hover:underline"
            href={profile.contact.github}
            target="_blank"
            rel="noreferrer"
          >
            GitHub <span aria-hidden="true">↗</span>
          </a>
        )}
        {cvMediaId && (
          <a
            className="flex min-h-16 items-center justify-between border-b border-editorial-rule font-editorial-medium text-inherit no-underline hover:text-editorial-accent hover:underline"
            href={isPreview ? `/api/admin/media/${cvMediaId}` : `/api/media/${cvMediaId}`}
          >
            {m.media_download_file()} <span aria-hidden="true">↓</span>
          </a>
        )}
      </div>
    </section>
  )
}

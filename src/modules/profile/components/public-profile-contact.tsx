import { Download, Link as LinkIcon, Mail } from 'lucide-react'

import { m } from '../../../paraglide/messages.js'

import { defaultContactButtons } from '../schemas'
import type { ContactButton, ContactButtonKind, ProfileContent, ProfileLocale } from '../schemas'

const primaryButtonClass =
  'inline-flex min-h-11 items-center gap-2 rounded-full bg-editorial-ink px-5 text-sm font-semibold text-editorial-paper no-underline hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-editorial-accent disabled:cursor-not-allowed disabled:opacity-50'

const secondaryButtonClass =
  'inline-flex min-h-11 items-center gap-2 rounded-full border border-editorial-rule bg-editorial-paper px-5 text-sm font-semibold text-editorial-ink no-underline hover:border-editorial-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-editorial-accent disabled:cursor-not-allowed disabled:opacity-50'

const iconClassName = 'h-4 w-4'

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

const isHttpsUrl = (value: string) => {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

const matchesHost = (value: string, host: string) => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && (url.hostname === host || url.hostname.endsWith(`.${host}`))
  } catch {
    return false
  }
}

const buttonHref = (
  button: ContactButton,
  cvMediaId: string | null,
  isPreview: boolean,
): string | null => {
  if (!button.enabled) return null
  if (button.kind === 'email') return isEmail(button.href) ? `mailto:${button.href}` : null
  if (button.kind === 'cv')
    return cvMediaId
      ? `${isPreview ? '/api/admin/media/' : '/api/media/'}${encodeURIComponent(cvMediaId)}`
      : null
  if (button.kind === 'github') return matchesHost(button.href, 'github.com') ? button.href : null
  if (button.kind === 'linkedin')
    return matchesHost(button.href, 'linkedin.com') ? button.href : null
  return isHttpsUrl(button.href) ? button.href : null
}

const defaultLabel = (kind: ContactButtonKind, locale: ProfileLocale) => {
  if (kind === 'email') return m.contact_email_action({}, { locale })
  if (kind === 'cv') return m.contact_cv_action({}, { locale })
  if (kind === 'github') return 'GitHub'
  if (kind === 'linkedin') return 'LinkedIn'
  return m.contact_custom_action({}, { locale })
}

const ContactIcon = ({ kind }: { kind: ContactButtonKind }) => {
  if (kind === 'email') return <Mail aria-hidden="true" className={iconClassName} />
  if (kind === 'cv') return <Download aria-hidden="true" className={iconClassName} />
  if (kind === 'custom') return <LinkIcon aria-hidden="true" className={iconClassName} />
  if (kind === 'github')
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={iconClassName} fill="currentColor">
        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
      </svg>
    )
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={iconClassName} fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
    </svg>
  )
}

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
  const buttons =
    profile?.contactButtons && profile.contactButtons.length > 0
      ? profile.contactButtons
      : defaultContactButtons()
  const emailActive = buttons.some(
    (button) => button.enabled && button.kind === 'email' && isEmail(button.href),
  )
  return (
    <section
      className="border-y border-editorial-rule bg-editorial-paper-raised py-[clamp(4rem,8vw,7rem)] text-center"
      id="contact"
      aria-labelledby="contact-title"
    >
      <div
        data-testid="contact-kicker"
        className="mb-4 text-type-editorial-label tabular-nums text-editorial-accent"
      >
        05
      </div>
      <h2
        id="contact-title"
        className="mx-auto m-0 max-w-[24ch] text-balance text-type-about-heading font-editorial-heavy leading-editorial-display tracking-editorial-about wrap-anywhere text-editorial-ink max-[760px]:text-[clamp(2.4rem,10vw,3.5rem)]"
      >
        <span className="block">{m.contact_headline_question({}, { locale })}</span>
        <span className="block">{m.contact_headline_action({}, { locale })}</span>
      </h2>
      <p className="mx-auto mt-6 max-w-[52ch] text-type-editorial-body leading-editorial-body text-editorial-body text-pretty">
        {emailActive
          ? m.contact_subcopy_email({}, { locale })
          : m.contact_subcopy_links({}, { locale })}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {buttons.map((button, index) => {
          const label = button.label[locale].trim() || defaultLabel(button.kind, locale)
          const href = buttonHref(button, cvMediaId, isPreview)
          const className = index === 0 ? primaryButtonClass : secondaryButtonClass
          if (!href)
            return (
              <button
                key={button.id}
                type="button"
                disabled
                data-testid="contact-button"
                data-kind={button.kind}
                data-enabled="false"
                className={className}
              >
                <ContactIcon kind={button.kind} />
                {label}
              </button>
            )
          const external =
            button.kind === 'github' || button.kind === 'linkedin' || button.kind === 'custom'
          return (
            <a
              key={button.id}
              data-testid="contact-button"
              data-kind={button.kind}
              data-enabled="true"
              className={className}
              href={href}
              {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
            >
              <ContactIcon kind={button.kind} />
              {label}
            </a>
          )
        })}
      </div>
    </section>
  )
}

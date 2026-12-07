import { useEffect, useRef, useState } from 'react'
import { MoreVertical, X } from 'lucide-react'

import { Button } from '../../../components/ui/button'
import { m } from '../../../paraglide/messages.js'
import { ThemeToggle } from '../../theme/theme-toggle'
import type { ProfileContent, ProfileLocale, ProfileMediaReferences } from '../schemas'

type PublicPage = 'home' | 'projects' | 'project' | 'journal'

type PublicNavigationProps = {
  locale: ProfileLocale
  activePage: PublicPage
  profile: ProfileContent | null
  mediaReferences?: Partial<ProfileMediaReferences>
  languageHrefs?: Partial<Record<ProfileLocale, string>>
  showLanguageSwitch?: boolean
  isPreview?: boolean
}

const pagePath = (page: PublicPage, locale: ProfileLocale) => {
  if (page === 'home') return `/${locale}`
  if (page === 'journal') return locale === 'id' ? '/id/jurnal' : '/en/journal'
  return `/${locale}/projects`
}

const navigationLinkClass =
  'inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-[0.86rem] text-editorial-ink-soft no-underline hover:text-editorial-accent hover:underline focus-visible:text-editorial-accent max-[900px]:w-full max-[900px]:justify-between max-[900px]:px-3 max-[900px]:py-2 max-[900px]:text-2xl max-[900px]:font-extrabold max-[900px]:tracking-tight max-[900px]:uppercase'

const PublicLogo = ({
  profile,
  mediaReferences,
  locale,
  isPreview,
}: {
  profile: ProfileContent | null
  mediaReferences: Partial<ProfileMediaReferences>
  locale: ProfileLocale
  isPreview: boolean
}) => {
  const [lightFailed, setLightFailed] = useState(false)
  const [darkFailed, setDarkFailed] = useState(false)
  const name = profile?.logoText.trim() || profile?.name.trim() || 'ANDRI'
  const logoLightId = mediaReferences.logoLightMediaId
  const mediaUrl = (id: string) =>
    `${isPreview ? '/api/admin/media/' : '/api/media/'}${encodeURIComponent(id)}`

  useEffect(() => {
    setLightFailed(false)
    setDarkFailed(false)
  }, [mediaReferences.logoLightMediaId, mediaReferences.logoDarkMediaId])

  return (
    <a
      className="editorial-wordmark inline-flex min-h-11 shrink-0 items-center whitespace-nowrap text-type-editorial-wordmark font-extrabold tracking-editorial-tight no-underline max-[420px]:max-w-[5.5rem] max-[420px]:truncate"
      href={`/${locale}`}
    >
      {profile?.logoMode === 'image' && logoLightId && !lightFailed ? (
        <>
          <img
            className="editorial-logo-light block max-h-12 max-w-40 object-contain max-[900px]:max-h-9 max-[900px]:max-w-24 dark:hidden"
            src={mediaUrl(logoLightId)}
            alt={name}
            onError={() => setLightFailed(true)}
          />
          {mediaReferences.logoDarkMediaId && !darkFailed ? (
            <img
              className="editorial-logo-dark hidden max-h-12 max-w-40 object-contain max-[900px]:max-h-9 max-[900px]:max-w-24 dark:block"
              src={mediaUrl(mediaReferences.logoDarkMediaId)}
              alt={name}
              onError={() => setDarkFailed(true)}
            />
          ) : (
            <span className="editorial-logo-dark-fallback hidden dark:inline">{name}</span>
          )}
        </>
      ) : (
        name
      )}
    </a>
  )
}

const LetsTalkPill = ({ email, locale }: { email: string | undefined; locale: ProfileLocale }) => {
  const label = m.contact_nav({}, { locale })
  if (email) {
    return (
      <a
        className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap border-b border-editorial-ink px-1 py-2 text-sm font-semibold tracking-tight text-editorial-ink no-underline transition-colors hover:border-editorial-accent hover:text-editorial-accent focus-visible:border-editorial-accent focus-visible:text-editorial-accent"
        href={`mailto:${email}`}
      >
        <span className="hidden group-hover:inline group-focus-visible:inline" aria-hidden="true">
          →
        </span>
        <span>{label}</span>
      </a>
    )
  }

  return (
    <button
      type="button"
      disabled
      aria-disabled="true"
      title={m.profile_unpublished({}, { locale })}
      className="inline-flex min-h-11 shrink-0 cursor-not-allowed items-center gap-1.5 whitespace-nowrap border-b border-editorial-muted/60 bg-transparent px-1 py-2 text-sm font-semibold tracking-tight text-editorial-muted opacity-75"
    >
      <span>{label}</span>
    </button>
  )
}

export const PublicNavigation = ({
  locale,
  activePage,
  profile,
  mediaReferences = {},
  languageHrefs,
  showLanguageSwitch = true,
  isPreview = false,
}: PublicNavigationProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isHydrated, setIsHydrated] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuId = `public-navigation-${locale}`

  useEffect(() => {
    setIsHydrated(true)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return
    const firstLink = document.querySelector<HTMLAnchorElement>(`#${menuId} a`)
    firstLink?.focus()
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setIsMenuOpen(false)
      menuButtonRef.current?.focus()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [isMenuOpen, menuId])

  const closeMenu = () => setIsMenuOpen(false)
  const navItems: Array<{ page: PublicPage; label: string; isActive: boolean }> = [
    { page: 'home', label: m.home_nav({}, { locale }), isActive: activePage === 'home' },
    {
      page: 'projects',
      label: m.projects_heading({}, { locale }),
      isActive: activePage === 'projects' || activePage === 'project',
    },
    { page: 'journal', label: m.journal_nav({}, { locale }), isActive: activePage === 'journal' },
  ]

  return (
    <header className="editorial-header relative z-20 flex min-h-[6.5rem] items-center justify-between gap-4 max-[900px]:min-h-[5.5rem] max-[900px]:gap-2">
      <PublicLogo
        profile={profile}
        mediaReferences={mediaReferences}
        locale={locale}
        isPreview={isPreview}
      />

      <nav
        id={menuId}
        className={`public-navigation-menu flex items-center gap-[clamp(0.35rem,1.1vw,1.1rem)] ${
          isMenuOpen
            ? 'max-[900px]:absolute max-[900px]:right-0 max-[900px]:top-[calc(100%+0.5rem)] max-[900px]:z-30 max-[900px]:flex max-[900px]:w-full max-[900px]:max-w-sm max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:gap-1 max-[900px]:rounded-2xl max-[900px]:border max-[900px]:border-editorial-rule max-[900px]:bg-editorial-paper-raised max-[900px]:p-4 max-[900px]:shadow-xl'
            : 'max-[900px]:hidden'
        }`}
        aria-label={m.main_navigation({}, { locale })}
      >
        {navItems.map((item) => (
          <a
            key={item.page}
            className={navigationLinkClass}
            href={pagePath(item.page, locale)}
            onClick={closeMenu}
            aria-current={item.isActive ? 'page' : undefined}
          >
            <span>{item.label}</span>
            {item.isActive && (
              <span
                className="hidden h-2 w-2 rounded-full bg-editorial-ink max-[900px]:inline-block"
                aria-hidden="true"
              />
            )}
          </a>
        ))}

        <div className="hidden items-center justify-between gap-2 border-t border-editorial-rule pt-3 mt-2 max-[900px]:flex">
          {showLanguageSwitch && (
            <div
              className="language-switch flex items-center gap-1"
              role="group"
              aria-label={m.language_selection({}, { locale })}
            >
              {(['id', 'en'] as const).map((targetLocale) => (
                <a
                  key={targetLocale}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded px-2 text-sm font-semibold text-editorial-ink-soft no-underline hover:text-editorial-accent aria-[current=page]:font-editorial-current aria-[current=page]:text-editorial-accent"
                  aria-current={locale === targetLocale ? 'page' : undefined}
                  href={languageHrefs?.[targetLocale] ?? pagePath(activePage, targetLocale)}
                  onClick={closeMenu}
                >
                  {targetLocale.toUpperCase()}
                </a>
              ))}
            </div>
          )}
          <ThemeToggle locale={locale} />
        </div>
      </nav>

      <div className="flex shrink-0 items-center gap-3 max-[900px]:gap-1.5">
        <LetsTalkPill email={profile?.contact.email} locale={locale} />
        {showLanguageSwitch && (
          <div
            className="language-switch flex items-center gap-1 max-[900px]:hidden"
            role="group"
            aria-label={m.language_selection({}, { locale })}
          >
            {(['id', 'en'] as const).map((targetLocale) => (
              <a
                key={targetLocale}
                className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-[0.86rem] text-editorial-ink-soft no-underline hover:text-editorial-accent hover:underline aria-[current=page]:font-editorial-current aria-[current=page]:text-editorial-accent"
                aria-current={locale === targetLocale ? 'page' : undefined}
                href={languageHrefs?.[targetLocale] ?? pagePath(activePage, targetLocale)}
              >
                {targetLocale.toUpperCase()}
              </a>
            ))}
          </div>
        )}
        <div className="max-[900px]:hidden">
          <ThemeToggle locale={locale} />
        </div>
        <Button
          ref={menuButtonRef}
          className="hidden min-h-11 min-w-11 items-center gap-1.5 rounded-full border-editorial-rule bg-editorial-paper-raised px-3 text-xs font-semibold text-editorial-ink hover:bg-editorial-hover max-[900px]:inline-flex max-[420px]:px-0"
          variant="outline"
          type="button"
          disabled={!isHydrated}
          aria-controls={menuId}
          aria-expanded={isMenuOpen}
          aria-label={
            isMenuOpen ? m.navigation_close({}, { locale }) : m.navigation_open({}, { locale })
          }
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <MoreVertical className="h-4 w-4" aria-hidden="true" />
          )}
          <span className="max-[420px]:sr-only">
            {isMenuOpen ? m.navigation_close({}, { locale }) : 'Menu'}
          </span>
        </Button>
      </div>
    </header>
  )
}

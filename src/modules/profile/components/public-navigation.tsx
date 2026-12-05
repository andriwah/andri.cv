import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'

import { Button } from '../../../components/ui/button'
import { m } from '../../../paraglide/messages.js'
import { ThemeToggle } from '../../theme/theme-toggle'
import type { ProfileContent, ProfileLocale, ProfileMediaReferences } from '../schemas'

type PublicPage = 'home' | 'about' | 'projects' | 'project' | 'journal'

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
  if (page === 'about') return `/${locale}/about`
  if (page === 'journal') return locale === 'id' ? '/id/jurnal' : '/en/journal'
  return `/${locale}/projects`
}

const navigationLinkClass =
  'inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-[0.86rem] text-editorial-ink-soft no-underline hover:text-editorial-accent hover:underline focus-visible:text-editorial-accent'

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
  const name = profile?.logoText.trim() || profile?.name.trim() || ''
  const logoLightId = mediaReferences.logoLightMediaId
  const mediaUrl = (id: string) =>
    `${isPreview ? '/api/admin/media/' : '/api/media/'}${encodeURIComponent(id)}`

  useEffect(() => {
    setLightFailed(false)
    setDarkFailed(false)
  }, [mediaReferences.logoLightMediaId, mediaReferences.logoDarkMediaId])

  if (!name && !logoLightId) return null
  return (
    <a
      className="editorial-wordmark inline-flex min-h-11 min-w-11 items-center whitespace-nowrap"
      href={`/${locale}`}
    >
      {profile?.logoMode === 'image' && logoLightId && !lightFailed ? (
        <>
          <img
            className="editorial-logo-light max-h-12 max-w-40 object-contain"
            src={mediaUrl(logoLightId)}
            alt={name}
            onError={() => setLightFailed(true)}
          />
          {mediaReferences.logoDarkMediaId && !darkFailed ? (
            <img
              className="editorial-logo-dark max-h-12 max-w-40 object-contain"
              src={mediaUrl(mediaReferences.logoDarkMediaId)}
              alt={name}
              onError={() => setDarkFailed(true)}
            />
          ) : (
            <span className="editorial-logo-dark-fallback">{name}</span>
          )}
        </>
      ) : (
        name
      )}
    </a>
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
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuId = `public-navigation-${locale}`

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
  return (
    <header className="editorial-header relative z-20 flex min-h-[6.5rem] items-center justify-between gap-6 border-b border-editorial-rule">
      <PublicLogo
        profile={profile}
        mediaReferences={mediaReferences}
        locale={locale}
        isPreview={isPreview}
      />
      <div className="flex items-center gap-3">
        <nav
          id={menuId}
          className={`public-navigation-menu flex items-center gap-[clamp(0.35rem,1.1vw,1.1rem)] ${isMenuOpen ? 'max-[900px]:absolute max-[900px]:left-0 max-[900px]:right-0 max-[900px]:top-[calc(100%+1px)] max-[900px]:flex max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:gap-0 max-[900px]:border-b max-[900px]:border-editorial-rule max-[900px]:bg-editorial-paper max-[900px]:p-4 max-[900px]:shadow-lg' : 'max-[900px]:hidden'}`}
          aria-label={m.main_navigation({}, { locale })}
        >
          <a
            className={navigationLinkClass}
            href={pagePath('home', locale)}
            onClick={closeMenu}
            aria-current={activePage === 'home' ? 'page' : undefined}
          >
            {m.home_nav({}, { locale })}
          </a>
          <a
            className={navigationLinkClass}
            href={pagePath('projects', locale)}
            onClick={closeMenu}
            aria-current={
              activePage === 'projects' || activePage === 'project' ? 'page' : undefined
            }
          >
            {m.projects_heading({}, { locale })}
          </a>
          <a
            className={navigationLinkClass}
            href={pagePath('about', locale)}
            onClick={closeMenu}
            aria-current={activePage === 'about' ? 'page' : undefined}
          >
            {m.about_nav({}, { locale })}
          </a>
          <a
            className={navigationLinkClass}
            href={pagePath('journal', locale)}
            onClick={closeMenu}
            aria-current={activePage === 'journal' ? 'page' : undefined}
          >
            {m.journal_nav({}, { locale })}
          </a>
          {profile?.contact.email && (
            <a
              className={navigationLinkClass}
              href={`mailto:${profile.contact.email}`}
              onClick={closeMenu}
            >
              {m.contact_nav({}, { locale })}
            </a>
          )}
          {showLanguageSwitch && (
            <div
              className="language-switch flex items-center gap-1 border-l border-editorial-rule pl-3 max-[900px]:mt-2 max-[900px]:border-l-0 max-[900px]:border-t max-[900px]:pl-0 max-[900px]:pt-2"
              role="group"
              aria-label={m.language_selection({}, { locale })}
            >
              {(['id', 'en'] as const).map((targetLocale) => (
                <a
                  key={targetLocale}
                  className={navigationLinkClass}
                  aria-current={locale === targetLocale ? 'page' : undefined}
                  href={languageHrefs?.[targetLocale] ?? pagePath(activePage, targetLocale)}
                  onClick={closeMenu}
                >
                  {targetLocale.toUpperCase()}
                </a>
              ))}
            </div>
          )}
        </nav>
        <ThemeToggle locale={locale} />
        <Button
          ref={menuButtonRef}
          className="hidden min-h-11 min-w-11 rounded border-editorial-rule bg-transparent text-editorial-ink hover:bg-editorial-hover max-[900px]:inline-flex"
          variant="outline"
          size="icon"
          type="button"
          aria-controls={menuId}
          aria-expanded={isMenuOpen}
          aria-label={
            isMenuOpen ? m.navigation_close({}, { locale }) : m.navigation_open({}, { locale })
          }
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
      </div>
    </header>
  )
}

import { m } from '../../../paraglide/messages.js'
import type { ProfileLocale } from '../schemas'

type PublicPage = 'home' | 'about' | 'projects' | 'project'

type PublicNavigationProps = {
  locale: ProfileLocale
  activePage: PublicPage
  hasContact: boolean
  contactHref: string
  languageHrefs?: Partial<Record<ProfileLocale, string>>
  showLanguageSwitch?: boolean
}

const pagePath = (page: PublicPage, locale: ProfileLocale) => {
  if (page === 'home') return `/${locale}`
  if (page === 'about') return `/${locale}/about`
  return `/${locale}/projects`
}

export const PublicNavigation = ({
  locale,
  activePage,
  hasContact,
  contactHref,
  languageHrefs,
  showLanguageSwitch = true,
}: PublicNavigationProps) => (
  <header className="editorial-header flex min-h-[6.5rem] items-center justify-between gap-6 border-b border-editorial-rule max-[760px]:min-h-0 max-[760px]:flex-col max-[760px]:items-start max-[760px]:gap-2 max-[760px]:py-4">
    <a
      className="editorial-wordmark inline-flex min-h-11 flex-col justify-center gap-0.5 whitespace-nowrap"
      href={`/${locale}`}
    >
      Andri Wahyudi <span>{m.software_engineer({}, { locale })}</span>
    </a>
    <nav
      className="flex items-center gap-[clamp(0.65rem,1.8vw,1.65rem)] max-[760px]:w-full max-[760px]:flex-wrap max-[760px]:gap-x-[clamp(0.65rem,3.1vw,1.25rem)] max-[760px]:gap-y-0"
      aria-label={m.main_navigation({}, { locale })}
    >
      <a
        className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 text-center text-[0.78rem] text-editorial-ink-soft no-underline hover:text-editorial-accent hover:underline focus-visible:text-editorial-accent max-[760px]:min-h-11 max-[760px]:text-[0.75rem]"
        href={pagePath('home', locale)}
        aria-current={activePage === 'home' ? 'page' : undefined}
      >
        {m.home_nav({}, { locale })}
      </a>
      <a
        className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 text-center text-[0.78rem] text-editorial-ink-soft no-underline hover:text-editorial-accent hover:underline focus-visible:text-editorial-accent max-[760px]:min-h-11 max-[760px]:text-[0.75rem]"
        href={pagePath('projects', locale)}
        aria-current={activePage === 'projects' || activePage === 'project' ? 'page' : undefined}
      >
        {m.projects_heading({}, { locale })}
      </a>
      <a
        className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 text-center text-[0.78rem] text-editorial-ink-soft no-underline hover:text-editorial-accent hover:underline focus-visible:text-editorial-accent max-[760px]:min-h-11 max-[760px]:text-[0.75rem]"
        href={pagePath('about', locale)}
        aria-current={activePage === 'about' ? 'page' : undefined}
      >
        {m.about_nav({}, { locale })}
      </a>
      {hasContact && (
        <a
          className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 text-center text-[0.78rem] text-editorial-ink-soft no-underline hover:text-editorial-accent hover:underline focus-visible:text-editorial-accent max-[760px]:min-h-11 max-[760px]:text-[0.75rem]"
          href={contactHref}
        >
          {m.contact_nav({}, { locale })}
        </a>
      )}
      {showLanguageSwitch && (
        <div
          className="language-switch flex items-center gap-2 border-l border-editorial-rule pl-4 max-[760px]:ml-auto"
          role="group"
          aria-label={m.language_selection({}, { locale })}
        >
          {(['id', 'en'] as const).map((targetLocale) => (
            <a
              key={targetLocale}
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 text-center text-[0.78rem] text-editorial-ink-soft no-underline hover:text-editorial-accent hover:underline focus-visible:text-editorial-accent max-[760px]:min-h-11 max-[760px]:text-[0.75rem]"
              aria-current={locale === targetLocale ? 'page' : undefined}
              href={languageHrefs?.[targetLocale] ?? pagePath(activePage, targetLocale)}
            >
              {targetLocale.toUpperCase()}
            </a>
          ))}
        </div>
      )}
    </nav>
  </header>
)

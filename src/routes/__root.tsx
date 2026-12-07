import { HeadContent, Scripts, createRootRoute, Link } from '@tanstack/react-router'

import appCss from '../styles.css?url'
import { getLocale } from '../paraglide/runtime'
import { m } from '../paraglide/messages.js'
import { sectionKickerClass } from '../lib/editorial-classes'

const NotFoundPage = () => (
  <main className="mx-auto max-w-[1280px] px-[clamp(1.25rem,5vw,5rem)] pb-24 pt-8">
    <p className={`section-kicker mb-4 mt-0 ${sectionKickerClass}`}>404</p>
    <h1>{m.project_not_found()}</h1>
    <Link to="/projects">{m.project_back()}</Link>
  </main>
)

const themeInitializationScript =
  "try{const s=localStorage.getItem('andri-portfolio-theme');const d=s==='dark'||(s!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d)}catch(e){document.documentElement.classList.toggle('dark',matchMedia('(prefers-color-scheme: dark)').matches)}"

const RootDocument = ({ children }: { children: React.ReactNode }) => (
  <html lang={getLocale()} suppressHydrationWarning>
    <head>
      <script dangerouslySetInnerHTML={{ __html: themeInitializationScript }} />
      <HeadContent />
    </head>
    <body>
      {children}
      <Scripts />
    </body>
  </html>
)

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Andri — Software Engineer',
      },
    ],
    links: [
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  notFoundComponent: NotFoundPage,
  shellComponent: RootDocument,
})

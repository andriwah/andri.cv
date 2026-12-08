import { HeadContent, Scripts, createRootRoute, useLocation } from '@tanstack/react-router'

import appCss from '../styles.css?url'
import { PublicMessageState } from '../components/public-message-state'
import { getLocale } from '../paraglide/runtime'
import { m } from '../paraglide/messages.js'

const NotFoundPage = () => {
  const pathname = useLocation({ select: (location) => location.pathname })
  const pathLocale = pathname.split('/')[1]
  const locale = pathLocale === 'id' || pathLocale === 'en' ? pathLocale : getLocale()
  return (
    <PublicMessageState
      fullScreen
      number="404"
      title={m.not_found_heading({}, { locale })}
      description={m.not_found_description({}, { locale })}
      links={[
        { href: `/${locale}`, label: m.not_found_home_link({}, { locale }) },
        { href: `/${locale}/projects`, label: m.not_found_projects_link({}, { locale }) },
      ]}
    />
  )
}

const themeInitializationScript =
  "try{const s=localStorage.getItem('andri-portfolio-theme');const d=s==='dark'||(s!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d)}catch(e){document.documentElement.classList.toggle('dark',matchMedia('(prefers-color-scheme: dark)').matches)}"

const RootDocument = ({ children }: { children: React.ReactNode }) => {
  const pathname = useLocation({ select: (location) => location.pathname })
  const pathLocale = pathname.split('/')[1]
  const locale = pathLocale === 'id' || pathLocale === 'en' ? pathLocale : getLocale()
  return (
    <html lang={locale} suppressHydrationWarning>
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
}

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

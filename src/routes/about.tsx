import { createFileRoute } from '@tanstack/react-router'

import { PublicAbout } from '../modules/profile/components/public-profile'
import { loadPublicProfileData } from '../modules/profile/server/public-profile.functions'
import { createNoIndexHead, createPublicSeoHead } from '../modules/seo/seo'
import { m } from '../paraglide/messages.js'

const AboutPage = () => {
  const data = Route.useLoaderData()
  return (
    <PublicAbout
      profile={data.profile}
      locale={data.locale}
      mediaReferences={data.mediaReferences ?? undefined}
    />
  )
}

export const Route = createFileRoute('/about')({
  loader: () => loadPublicProfileData(),
  component: AboutPage,
  head: ({ loaderData }) => {
    if (!loaderData || loaderData.state !== 'ready' || !loaderData.profile)
      return createNoIndexHead(m.seo_home_fallback())
    const { locale, profile, seo } = loaderData
    return createPublicSeoHead({
      siteOrigin: seo.siteOrigin,
      path: `/${locale}/about`,
      locale,
      title: `${profile.name} — ${m.seo_about_title({}, { locale })}`,
      description: profile.intro[locale] || m.seo_home_fallback({}, { locale }),
      indexingEnabled: seo.indexingEnabled,
      indexable: true,
      alternates: { id: '/id/about', en: '/en/about' },
    })
  },
})

import { createFileRoute } from '@tanstack/react-router'

import { PublicHome } from '../modules/profile/components/public-profile'
import { loadPublicProfileData } from '../modules/profile/server/public-profile.functions'
import { createNoIndexHead, createPublicSeoHead } from '../modules/seo/seo'
import { m } from '../paraglide/messages.js'

const HomePage = () => {
  const data = Route.useLoaderData()
  return (
    <PublicHome
      profile={data.profile}
      projects={data.projects}
      locale={data.locale}
      mediaReferences={data.mediaReferences ?? undefined}
    />
  )
}

export const Route = createFileRoute('/')({
  loader: () => loadPublicProfileData(),
  component: HomePage,
  head: ({ loaderData }) => {
    if (!loaderData || loaderData.state !== 'ready' || !loaderData.profile)
      return createNoIndexHead(m.seo_home_fallback())
    const { locale, profile, seo } = loaderData
    return createPublicSeoHead({
      siteOrigin: seo.siteOrigin,
      path: `/${locale}`,
      locale,
      title: `${profile.name} — Software Engineer`,
      description: profile.intro[locale] || m.seo_home_fallback({}, { locale }),
      indexingEnabled: seo.indexingEnabled,
      indexable: true,
      alternates: { id: '/id', en: '/en' },
    })
  },
})

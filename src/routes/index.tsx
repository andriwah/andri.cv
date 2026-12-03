import { createFileRoute } from '@tanstack/react-router'

import { PublicHome } from '../modules/profile/components/public-profile'
import { loadPublicProfileData } from '../modules/profile/server/public-profile.functions'

const HomePage = () => {
  const data = Route.useLoaderData()
  return (
    <PublicHome
      profile={data.profile}
      projects={data.projects}
      locale={data.locale}
      cvMediaId={data.cvMediaId}
    />
  )
}

export const Route = createFileRoute('/')({
  loader: () => loadPublicProfileData(),
  component: HomePage,
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.profile?.name ?? 'Andri Wahyudi'} — Software Engineer` },
      {
        name: 'description',
        content:
          loaderData?.profile?.intro[loaderData.locale] ??
          'Software Engineer in Pekanbaru, Indonesia.',
      },
    ],
  }),
})

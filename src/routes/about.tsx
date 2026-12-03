import { createFileRoute } from '@tanstack/react-router'

import { PublicAbout } from '../modules/profile/components/public-profile'
import { loadPublicProfileData } from '../modules/profile/server/public-profile.functions'

const AboutPage = () => {
  const data = Route.useLoaderData()
  return <PublicAbout profile={data.profile} locale={data.locale} cvMediaId={data.cvMediaId} />
}

export const Route = createFileRoute('/about')({
  loader: () => loadPublicProfileData(),
  component: AboutPage,
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.profile?.name ?? 'Andri Wahyudi'} — About` },
      {
        name: 'description',
        content: loaderData?.profile?.intro[loaderData.locale] ?? 'Profile and experience.',
      },
    ],
  }),
})

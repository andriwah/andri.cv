import { createServerFn } from '@tanstack/react-start'
import { setResponseStatus } from '@tanstack/react-start/server'

import { getLocale } from '../../../paraglide/runtime'
import { listPublishedProjects, readPublicDataSafely } from '../../projects/server/projects.server'
import { readPublishedProfileState } from './profile.server'
import { readSeoConfig } from '../../seo/seo-config.server'

export const loadPublicProfileData = createServerFn({ method: 'GET' }).handler(async () => {
  const locale = getLocale()
  const seo = readSeoConfig()
  const [profileResult, projectResult] = await Promise.all([
    readPublicDataSafely(readPublishedProfileState),
    readPublicDataSafely(() => listPublishedProjects(locale)),
  ])
  const unavailable =
    profileResult.status === 'unavailable' || projectResult.status === 'unavailable'
  if (unavailable) setResponseStatus(503)
  return {
    locale,
    seo,
    state: unavailable
      ? ('unavailable' as const)
      : profileResult.data
        ? ('ready' as const)
        : ('unpublished' as const),
    profile: profileResult.status === 'ready' ? (profileResult.data?.profile ?? null) : null,
    mediaReferences:
      profileResult.status === 'ready' && profileResult.data
        ? {
            cvMediaId: profileResult.data.cvMediaId,
            logoLightMediaId: profileResult.data.logoLightMediaId,
            logoDarkMediaId: profileResult.data.logoDarkMediaId,
            homeImageOneMediaId: profileResult.data.homeImageOneMediaId,
            homeImageTwoMediaId: profileResult.data.homeImageTwoMediaId,
            homeMapMediaId: profileResult.data.homeMapMediaId,
          }
        : null,
    projects: projectResult.status === 'ready' ? projectResult.data : null,
  }
})

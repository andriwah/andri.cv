import { createServerFn } from '@tanstack/react-start'
import { setResponseStatus } from '@tanstack/react-start/server'

import { getLocale } from '../../../paraglide/runtime'
import { listPublishedProjects, readPublicDataSafely } from '../../projects/server/projects.server'
import { readPublishedProfile } from './profile.server'

export const loadPublicProfileData = createServerFn({ method: 'GET' }).handler(async () => {
  const locale = getLocale()
  const [profileResult, projectResult] = await Promise.all([
    readPublicDataSafely(readPublishedProfile),
    readPublicDataSafely(() => listPublishedProjects(locale)),
  ])
  if (profileResult.status === 'unavailable' || projectResult.status === 'unavailable')
    setResponseStatus(503)
  return {
    locale,
    profile: profileResult.status === 'ready' ? profileResult.data : null,
    projects: projectResult.status === 'ready' ? projectResult.data : null,
  }
})

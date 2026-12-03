export type HomeProject = {
  id: string
  featured: boolean
  title: string
  summary: string
  slug: string
  coverMediaId: string | null
  coverWidth: number | null
  coverHeight: number | null
  coverAlt: string
}

export const selectHomeProjects = (projects: HomeProject[] | null) =>
  projects === null
    ? null
    : [
        ...projects.filter((project) => project.featured),
        ...projects.filter((project) => !project.featured),
      ].slice(0, 3)

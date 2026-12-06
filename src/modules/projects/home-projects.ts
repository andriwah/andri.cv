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

export type HomeProjectCard =
  | { kind: 'published'; project: HomeProject; position: number }
  | { kind: 'placeholder'; position: number }

export const selectHomeProjects = (projects: HomeProject[] | null) =>
  projects === null
    ? null
    : [
        ...projects.filter((project) => project.featured),
        ...projects.filter((project) => !project.featured),
      ].slice(0, 4)

export const buildHomeProjectCards = (projects: HomeProject[] | null): HomeProjectCard[] | null => {
  const selectedProjects = selectHomeProjects(projects)
  if (selectedProjects === null) return null

  return [
    ...selectedProjects.map((project, index): HomeProjectCard => ({
      kind: 'published',
      project,
      position: index + 1,
    })),
    ...Array.from({ length: 4 - selectedProjects.length }, (_, index): HomeProjectCard => ({
      kind: 'placeholder',
      position: selectedProjects.length + index + 1,
    })),
  ]
}

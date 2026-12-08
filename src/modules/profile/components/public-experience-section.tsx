import { m } from '../../../paraglide/messages.js'

import type { ExperienceEntry, ProfileLocale } from '../schemas'

const fallbackEntries: readonly ExperienceEntry[] = [
  {
    id: 'current',
    period: { id: '2024 — Sekarang', en: '2024 — Present' },
    role: { id: 'Peran Contoh', en: 'Sample Role' },
    company: { id: 'Perusahaan Contoh', en: 'Sample Company' },
    description: {
      id: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.',
      en: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.',
    },
  },
  {
    id: 'previous',
    period: { id: '2022 — 2024', en: '2022 — 2024' },
    role: { id: 'Peran Sebelumnya', en: 'Previous Role' },
    company: { id: 'Perusahaan Sebelumnya', en: 'Previous Company' },
    description: {
      id: 'Ut enim ad minim veniam, quis nostrud exercitation. Duis aute irure dolor in reprehenderit.',
      en: 'Ut enim ad minim veniam, quis nostrud exercitation. Duis aute irure dolor in reprehenderit.',
    },
  },
  {
    id: 'early',
    period: { id: '2020 — 2022', en: '2020 — 2022' },
    role: { id: 'Peran Awal', en: 'Early Role' },
    company: { id: 'Perusahaan Awal', en: 'Early Company' },
    description: {
      id: 'Excepteur sint occaecat cupidatat non proident. Sunt in culpa qui officia deserunt.',
      en: 'Excepteur sint occaecat cupidatat non proident. Sunt in culpa qui officia deserunt.',
    },
  },
]

export const ExperienceSection = ({
  locale,
  entries,
}: {
  locale: ProfileLocale
  entries: readonly ExperienceEntry[]
}) => {
  const source = entries.length > 0 ? entries : fallbackEntries
  const rows = source.map((entry) => ({
    id: entry.id,
    period: entry.period[locale].trim() || m.lorem_short({}, { locale }),
    role: entry.role[locale].trim() || m.lorem_short({}, { locale }),
    company: entry.company[locale].trim() || m.lorem_short({}, { locale }),
    description: entry.description[locale].trim() || m.lorem_long({}, { locale }),
  }))

  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="py-[clamp(2.5rem,5vw,4.5rem)]"
    >
      <div
        data-testid="experience-kicker"
        className="mb-4 text-type-editorial-label tabular-nums text-editorial-accent"
      >
        04
      </div>
      <h2
        id="experience-title"
        className="m-0 mb-8 text-type-about-heading font-editorial-heavy leading-editorial-display tracking-editorial-about wrap-anywhere text-editorial-ink max-[760px]:text-[clamp(2.4rem,10vw,3.5rem)]"
      >
        {m.experience_title({}, { locale })}
      </h2>
      <ol className="m-0 list-none border-b border-editorial-rule p-0">
        {rows.map((row) => (
          <li
            key={row.id}
            className="grid grid-cols-[minmax(9rem,0.28fr)_minmax(0,1fr)] items-baseline gap-x-8 gap-y-2 border-t border-editorial-rule py-5 max-[760px]:grid-cols-1 max-[760px]:gap-y-2 max-[760px]:py-4"
          >
            <p
              data-testid="experience-period"
              className="m-0 text-sm font-medium tabular-nums text-editorial-muted"
            >
              {row.period}
            </p>
            <div className="grid gap-2">
              <h3 className="m-0 text-type-home-project-card font-editorial-medium leading-editorial-role tracking-editorial-tight text-editorial-ink">
                {row.role}
                <span className="text-editorial-muted"> · {row.company}</span>
              </h3>
              <p className="m-0 max-w-[60ch] text-type-editorial-body leading-editorial-body text-editorial-body">
                {row.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

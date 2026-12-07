import { m } from '../../../paraglide/messages.js'

import type { ProfileLocale } from '../schemas'

type ExperienceRow = {
  id: string
  period: Record<ProfileLocale, string>
  role: Record<ProfileLocale, string>
  company: Record<ProfileLocale, string>
  description: readonly string[]
}

const experienceRows: readonly ExperienceRow[] = [
  {
    id: 'current',
    period: { id: '2024 — Sekarang', en: '2024 — Present' },
    role: { id: 'Peran Contoh', en: 'Sample Role' },
    company: { id: 'Perusahaan Contoh', en: 'Sample Company' },
    description: [
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
      'Sed do eiusmod tempor incididunt ut labore.',
    ],
  },
  {
    id: 'previous',
    period: { id: '2022 — 2024', en: '2022 — 2024' },
    role: { id: 'Peran Sebelumnya', en: 'Previous Role' },
    company: { id: 'Perusahaan Sebelumnya', en: 'Previous Company' },
    description: [
      'Ut enim ad minim veniam, quis nostrud exercitation.',
      'Duis aute irure dolor in reprehenderit in voluptate.',
    ],
  },
  {
    id: 'early',
    period: { id: '2020 — 2022', en: '2020 — 2022' },
    role: { id: 'Peran Awal', en: 'Early Role' },
    company: { id: 'Perusahaan Awal', en: 'Early Company' },
    description: [
      'Excepteur sint occaecat cupidatat non proident.',
      'Sunt in culpa qui officia deserunt mollit anim.',
    ],
  },
]

export const ExperienceSection = ({ locale }: { locale: ProfileLocale }) => (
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
      {experienceRows.map((row) => (
        <li
          key={row.id}
          className="grid grid-cols-[minmax(9rem,0.28fr)_minmax(0,1fr)] items-baseline gap-x-8 gap-y-2 border-t border-editorial-rule py-5 max-[760px]:grid-cols-1 max-[760px]:gap-y-2 max-[760px]:py-4"
        >
          <p className="m-0 text-type-editorial-label tabular-nums text-editorial-muted">
            {row.period[locale]}
          </p>
          <div className="grid gap-2">
            <h3 className="m-0 text-type-home-project-card font-editorial-medium leading-editorial-role tracking-editorial-tight text-editorial-ink">
              {row.role[locale]}
              <span className="text-editorial-muted"> · {row.company[locale]}</span>
            </h3>
            <div className="grid gap-1.5">
              {row.description.map((line) => (
                <p
                  key={line}
                  className="m-0 max-w-[60ch] text-type-editorial-body leading-editorial-body text-editorial-body"
                >
                  {line}
                </p>
              ))}
            </div>
          </div>
        </li>
      ))}
    </ol>
  </section>
)

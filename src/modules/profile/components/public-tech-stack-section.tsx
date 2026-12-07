import { m } from '../../../paraglide/messages.js'

import type { ProfileLocale } from '../schemas'

type TechStackRow = {
  id: string
  label: string
  items: readonly string[]
}

export const TechStackSection = ({ locale }: { locale: ProfileLocale }) => {
  const rows: readonly TechStackRow[] = [
    {
      id: 'frontend',
      label: m.stack_category_frontend({}, { locale }),
      items: ['Lorem ipsum', 'Dolor sit', 'Amet elit', 'Sed tempor', 'Magna aliqua'],
    },
    {
      id: 'backend',
      label: m.stack_category_backend({}, { locale }),
      items: ['Ut enim', 'Minim veniam', 'Quis nostrud', 'Ullamco laboris', 'Commodo'],
    },
    {
      id: 'architecture',
      label: m.stack_category_architecture({}, { locale }),
      items: ['Duis aute', 'Irure dolor', 'Reprehenderit', 'Voluptate velit', 'Fugiat nulla'],
    },
    {
      id: 'infra',
      label: m.stack_category_infra({}, { locale }),
      items: ['Excepteur sint', 'Occaecat non', 'Proident sunt', 'Culpa officia', 'Mollit anim'],
    },
  ]

  return (
    <section id="stack" aria-labelledby="stack-title" className="py-[clamp(2.5rem,5vw,4.5rem)]">
      <div
        data-testid="stack-kicker"
        className="mb-4 text-type-editorial-label tabular-nums text-editorial-accent"
      >
        03
      </div>
      <h2
        id="stack-title"
        className="m-0 mb-8 text-type-about-heading font-editorial-heavy leading-editorial-display tracking-editorial-about wrap-anywhere text-editorial-ink max-[760px]:text-[clamp(2.4rem,10vw,3.5rem)]"
      >
        {m.stack_title({}, { locale })}
      </h2>
      <dl className="m-0 border-b border-editorial-rule">
        {rows.map((row) => (
          <div
            key={row.id}
            className="grid grid-cols-[minmax(11rem,0.32fr)_minmax(0,1fr)] items-baseline gap-x-8 gap-y-2 border-t border-editorial-rule py-5 max-[760px]:grid-cols-1 max-[760px]:gap-y-2 max-[760px]:py-4"
          >
            <dt className="text-type-editorial-label font-medium uppercase tracking-wider text-editorial-kicker">
              {row.label}
            </dt>
            <dd className="m-0 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-type-editorial-body font-medium leading-editorial-body text-editorial-ink">
              {row.items.map((item, index) => (
                <span key={`${row.id}-${item}`} className="inline-flex items-center gap-2.5">
                  {index > 0 && (
                    <span aria-hidden="true" className="text-editorial-muted">
                      ·
                    </span>
                  )}
                  <span>{item}</span>
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

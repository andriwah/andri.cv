type PublicMessageLink = {
  href: string
  label: string
}

export const PublicMessageState = ({
  number,
  eyebrow,
  title,
  description,
  links,
  fullScreen = false,
}: {
  number?: string
  eyebrow?: string
  title: string
  description: string
  links: readonly PublicMessageLink[]
  fullScreen?: boolean
}) => (
  <div
    className={
      fullScreen
        ? 'flex min-h-screen flex-col items-center justify-center bg-editorial-paper px-[clamp(1.25rem,5vw,5rem)] py-16 text-center'
        : 'flex flex-col items-center py-16 text-center'
    }
  >
    {eyebrow && (
      <p className="mb-4 mt-0 text-type-editorial-label uppercase tracking-wider text-editorial-accent">
        {eyebrow}
      </p>
    )}
    {number && (
      <p className="m-0 text-[clamp(5rem,20vw,12rem)] font-editorial-heavy leading-none tracking-editorial-display text-editorial-accent">
        {number}
      </p>
    )}
    <h1 className="mx-auto mt-6 mb-0 max-w-[18ch] text-balance text-type-home-section font-editorial-heavy leading-editorial-display tracking-editorial-about wrap-anywhere text-editorial-ink uppercase max-[760px]:text-type-home-section-mobile">
      {title}
    </h1>
    <p className="mx-auto mt-6 mb-0 max-w-[52ch] text-type-editorial-body leading-editorial-body text-editorial-body text-pretty">
      {description}
    </p>
    <div className="mt-8 flex flex-wrap justify-center gap-4">
      {links.map((link) => (
        <a
          key={link.href}
          className="inline-flex min-h-11 items-center gap-1.5 border-y border-editorial-rule px-1 py-2 text-sm font-bold text-editorial-ink no-underline hover:text-editorial-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-editorial-accent"
          href={link.href}
        >
          {link.label}
          <span aria-hidden="true">↗</span>
        </a>
      ))}
    </div>
  </div>
)

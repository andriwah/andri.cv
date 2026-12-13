import { publicCtaLinkClass } from '../lib/editorial-classes'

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
  description?: string
  links: readonly PublicMessageLink[]
  fullScreen?: boolean
}) => {
  const Container = fullScreen ? 'main' : 'div'
  const content = (
    <Container
      className={
        fullScreen
          ? 'editorial-shell public-message-panel flex flex-col items-center justify-center px-[50px] max-[900px]:px-[5vw] max-[420px]:px-4 py-16 text-center'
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
      {description && (
        <p className="mx-auto mt-6 mb-0 max-w-[52ch] text-type-editorial-body leading-editorial-body text-editorial-body text-pretty">
          {description}
        </p>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        {links.map((link) => (
          <a key={link.href} className={publicCtaLinkClass} href={link.href}>
            {link.label}
            <span aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
    </Container>
  )
  return fullScreen ? <div className="public-canvas">{content}</div> : content
}

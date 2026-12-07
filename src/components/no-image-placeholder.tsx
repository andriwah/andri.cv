import { m } from '../paraglide/messages.js'

export const NoImagePlaceholder = ({
  locale,
  className = '',
}: {
  locale: 'id' | 'en'
  className?: string
}) => (
  <div
    data-testid="no-image-placeholder"
    className={`flex items-center justify-center border border-dashed border-editorial-rule bg-editorial-paper-raised ${className}`}
  >
    <span className="px-4 text-center text-type-editorial-label uppercase tracking-wider text-editorial-muted">
      {m.no_image_label({}, { locale })}
    </span>
  </div>
)

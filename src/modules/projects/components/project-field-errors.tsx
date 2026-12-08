const errorMessage = (error: unknown) => {
  if (typeof error === 'string') return error
  if (typeof error !== 'object' || error === null || !('message' in error)) return ''
  return typeof error.message === 'string' ? error.message : ''
}

const fieldErrorMessages = (errors: readonly unknown[], serverError?: string) => {
  const messages = errors.map(errorMessage).filter(Boolean)
  if (serverError && !messages.includes(serverError)) messages.push(serverError)
  return messages
}

export const ProjectFieldErrors = ({
  id,
  errors,
  serverError,
}: {
  id: string
  errors: readonly unknown[]
  serverError?: string
}) => {
  const messages = fieldErrorMessages(errors, serverError)
  if (messages.length === 0) return null
  return (
    <span
      id={id}
      className="field-error mt-[0.35rem] block text-[0.875rem] text-editorial-error"
      role="alert"
    >
      {messages.join(' ')}
    </span>
  )
}

export const hasProjectFieldError = (errors: readonly unknown[], serverError?: string) =>
  fieldErrorMessages(errors, serverError).length > 0

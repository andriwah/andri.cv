export const getFieldErrorMessage = (error: unknown): string | null => {
  if (typeof error === 'string') return error
  if (typeof error !== 'object' || error === null || !('message' in error)) return null
  return typeof error.message === 'string' ? error.message : null
}

export const FieldErrors = ({ errors, id }: { errors: readonly unknown[]; id: string }) => {
  const messages = [
    ...new Set(errors.map(getFieldErrorMessage).filter((message) => message !== null)),
  ]
  return messages.length > 0 ? (
    <ul
      className="field-error block m-0 pl-editorial-error-indent text-type-editorial-field-error text-editorial-error-strong"
      id={id}
      role="alert"
    >
      {messages.map((message) => (
        <li key={message}>{message}</li>
      ))}
    </ul>
  ) : null
}

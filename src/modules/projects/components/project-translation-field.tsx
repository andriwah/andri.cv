import { Input } from '../../../components/ui/input'
import { Label } from '../../../components/ui/label'
import { Textarea } from '../../../components/ui/textarea'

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

const FieldErrors = ({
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

export const ProjectTranslationField = ({
  id,
  label,
  value,
  disabled,
  errors,
  serverError,
  onChange,
  help,
  multiline = false,
  pattern,
  maxLength,
}: {
  id: string
  label: string
  value: string
  disabled: boolean
  errors: readonly unknown[]
  serverError?: string
  onChange: (value: string) => void
  help?: string
  multiline?: boolean
  pattern?: string
  maxLength?: number
}) => {
  const errorsId = `${id}-error`
  const helpId = `${id}-help`
  const invalid = errors.some((error) => errorMessage(error) !== '') || Boolean(serverError)
  const controlClassName =
    'rounded-sm border-editorial-rule bg-editorial-paper-raised px-3 py-2 text-editorial-ink'
  return (
    <div className="grid min-w-0 gap-2 text-sm font-semibold">
      <Label htmlFor={id}>{label}</Label>
      {multiline ? (
        <Textarea
          id={id}
          value={value}
          disabled={disabled}
          maxLength={maxLength}
          rows={3}
          className={`min-h-20 ${controlClassName}`}
          aria-invalid={invalid}
          aria-describedby={
            [help ? helpId : null, invalid ? errorsId : null].filter(Boolean).join(' ') || undefined
          }
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <Input
          id={id}
          value={value}
          disabled={disabled}
          pattern={pattern}
          maxLength={maxLength}
          className={`h-11 ${controlClassName}`}
          aria-invalid={invalid}
          aria-describedby={
            [help ? helpId : null, invalid ? errorsId : null].filter(Boolean).join(' ') || undefined
          }
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {help && (
        <span id={helpId} className="text-xs font-normal text-editorial-body">
          {help}
        </span>
      )}
      <FieldErrors id={errorsId} errors={errors} serverError={serverError} />
    </div>
  )
}

export const hasProjectFieldError = (errors: readonly unknown[], serverError?: string) =>
  fieldErrorMessages(errors, serverError).length > 0

export const ProjectFieldErrors = FieldErrors

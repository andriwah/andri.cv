import { Input } from '../../../components/ui/input'
import { Label } from '../../../components/ui/label'
import { Textarea } from '../../../components/ui/textarea'
import { profileFieldClass } from '../../../lib/editorial-classes'

const getErrorMessage = (error: unknown): string | null => {
  if (typeof error === 'string') return error
  if (typeof error !== 'object' || error === null || !('message' in error)) return null
  return typeof error.message === 'string' ? error.message : null
}

export const FieldErrors = ({ errors, id }: { errors: readonly unknown[]; id: string }) => {
  const messages = [...new Set(errors.map(getErrorMessage).filter((message) => message !== null))]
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

export const ProfileTextInput = ({
  id,
  label,
  value,
  disabled,
  errors,
  onChange,
  multiline = false,
  placeholder,
}: {
  id: string
  label: string
  value: string
  disabled: boolean
  errors: readonly unknown[]
  onChange: (value: string) => void
  multiline?: boolean
  placeholder?: string
}) => {
  const errorsId = `${id}-errors`
  const invalid = errors.some((error) => getErrorMessage(error) !== null)
  return (
    <div className={`profile-field ${profileFieldClass}`}>
      <Label className="max-w-full flex-wrap" htmlFor={id}>
        {label}
      </Label>
      {multiline ? (
        <Textarea
          id={id}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          rows={4}
          className="min-h-24 w-full min-w-0 resize-y rounded-sm border-editorial-rule bg-editorial-paper-raised px-3 py-2 text-editorial-ink aria-[invalid=true]:border-editorial-error"
          aria-invalid={invalid}
          aria-describedby={invalid ? errorsId : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <Input
          id={id}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          className="h-11 w-full min-w-0 rounded-sm border-editorial-rule bg-editorial-paper-raised px-3 py-2 text-editorial-ink aria-[invalid=true]:border-editorial-error"
          aria-invalid={invalid}
          aria-describedby={invalid ? errorsId : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      <FieldErrors errors={errors} id={errorsId} />
    </div>
  )
}

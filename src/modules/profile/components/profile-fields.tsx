import { Input } from '../../../components/ui/input'
import { Label } from '../../../components/ui/label'
import { Textarea } from '../../../components/ui/textarea'

const getErrorMessage = (error: unknown): string | null => {
  if (typeof error === 'string') return error
  if (typeof error !== 'object' || error === null || !('message' in error)) return null
  return typeof error.message === 'string' ? error.message : null
}

export const FieldErrors = ({ errors, id }: { errors: readonly unknown[]; id: string }) => {
  const messages = [...new Set(errors.map(getErrorMessage).filter((message) => message !== null))]
  return messages.length > 0 ? (
    <ul className="field-error" id={id} role="alert">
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
}: {
  id: string
  label: string
  value: string
  disabled: boolean
  errors: readonly unknown[]
  onChange: (value: string) => void
  multiline?: boolean
}) => {
  const errorsId = `${id}-errors`
  const invalid = errors.some((error) => getErrorMessage(error) !== null)
  return (
    <div className="profile-field">
      <Label htmlFor={id}>{label}</Label>
      {multiline ? (
        <Textarea
          id={id}
          value={value}
          disabled={disabled}
          rows={4}
          className="min-h-24 rounded-sm border-editorial-rule bg-editorial-paper-raised px-3 py-2 text-editorial-ink"
          aria-invalid={invalid}
          aria-describedby={invalid ? errorsId : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <Input
          id={id}
          value={value}
          disabled={disabled}
          className="h-11 rounded-sm border-editorial-rule bg-editorial-paper-raised px-3 py-2 text-editorial-ink"
          aria-invalid={invalid}
          aria-describedby={invalid ? errorsId : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      <FieldErrors errors={errors} id={errorsId} />
    </div>
  )
}

import { Input } from '../../../components/ui/input'
import { Label } from '../../../components/ui/label'
import { Textarea } from '../../../components/ui/textarea'
import { profileFieldClass } from '../../../lib/editorial-classes'

import { FieldErrors, getFieldErrorMessage } from './profile-field-errors'

export const ProfileTextInput = ({
  id,
  label,
  value,
  disabled,
  errors,
  onChange,
  multiline = false,
  placeholder,
  help,
}: {
  id: string
  label: string
  value: string
  disabled: boolean
  errors: readonly unknown[]
  onChange: (value: string) => void
  multiline?: boolean
  placeholder?: string
  help?: string
}) => {
  const errorsId = `${id}-errors`
  const invalid = errors.some((error) => getFieldErrorMessage(error) !== null)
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
      {help && <p className="m-0 text-xs font-normal text-editorial-body">{help}</p>}
      <FieldErrors errors={errors} id={errorsId} />
    </div>
  )
}

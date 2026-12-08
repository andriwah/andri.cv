import { useEffect, useRef, useState } from 'react'

import { Label } from '../../../components/ui/label'
import { Textarea } from '../../../components/ui/textarea'
import { profileFieldClass } from '../../../lib/editorial-classes'

import { FieldErrors, getFieldErrorMessage } from './profile-field-errors'

export const ProfileLinesInput = ({
  id,
  label,
  value,
  disabled,
  errors,
  onChange,
  placeholder,
  help,
}: {
  id: string
  label: string
  value: string[]
  disabled: boolean
  errors: readonly unknown[]
  onChange: (value: string[]) => void
  placeholder?: string
  help?: string
}) => {
  const joined = value.join('\n')
  const [raw, setRaw] = useState(joined)
  const lastValue = useRef(joined)
  const errorsId = `${id}-errors`

  useEffect(() => {
    if (joined === lastValue.current) return
    lastValue.current = joined
    setRaw(joined)
  }, [joined])

  const handleChange = (text: string) => {
    setRaw(text)
    const items = text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
    lastValue.current = items.join('\n')
    onChange(items)
  }
  const invalid = errors.some((error) => getFieldErrorMessage(error) !== null)
  return (
    <div className={`profile-field ${profileFieldClass}`}>
      <Label className="max-w-full flex-wrap" htmlFor={id}>
        {label}
      </Label>
      <Textarea
        id={id}
        value={raw}
        disabled={disabled}
        placeholder={placeholder}
        rows={5}
        className="min-h-28 w-full min-w-0 resize-y rounded-sm border-editorial-rule bg-editorial-paper-raised px-3 py-2 text-editorial-ink aria-[invalid=true]:border-editorial-error"
        aria-invalid={invalid}
        aria-describedby={invalid ? errorsId : undefined}
        onChange={(event) => handleChange(event.target.value)}
      />
      {help && <p className="m-0 text-xs font-normal text-editorial-body">{help}</p>}
      <FieldErrors errors={errors} id={errorsId} />
    </div>
  )
}

import { useForm } from '@tanstack/react-form'

import { profileFormSchema } from '../schemas'
import type { ProfileContent } from '../schemas'

export type ProfileServerFieldError = {
  locale: 'id' | 'en'
  field: string
  message: string
}

export const parseProfileServerErrors = (value: unknown): ProfileServerFieldError[] => {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('errors' in value) ||
    !Array.isArray(value.errors)
  )
    return []
  const errors: ProfileServerFieldError[] = []
  for (const error of value.errors) {
    if (
      typeof error !== 'object' ||
      error === null ||
      !('locale' in error) ||
      (error.locale !== 'id' && error.locale !== 'en') ||
      !('field' in error) ||
      typeof error.field !== 'string' ||
      !('message' in error) ||
      typeof error.message !== 'string'
    )
      return []
    errors.push({ locale: error.locale, field: error.field, message: error.message })
  }
  return errors
}

type ProfileFormOptions = {
  defaultValues: ProfileContent
  onSubmit: (value: ProfileContent) => Promise<void>
}

export const useProfileForm = ({ defaultValues, onSubmit }: ProfileFormOptions) =>
  useForm({
    defaultValues,
    validators: { onSubmit: profileFormSchema },
    onSubmit: async ({ value }) => onSubmit(value),
  })

export type ProfileEditorForm = ReturnType<typeof useProfileForm>
export type ProfileFieldName = Parameters<ProfileEditorForm['setFieldValue']>[0]
export const profileFieldName = (name: string) => name as ProfileFieldName

export const getServerFieldErrors = (
  errors: ProfileServerFieldError[],
  field: string,
  locale?: 'id' | 'en',
) => {
  const normalizedField = field.replaceAll('[', '.').replaceAll(']', '')
  return errors
    .filter((error) => {
      const normalizedErrorField = error.field.replaceAll('[', '.').replaceAll(']', '')
      const appliesToField =
        normalizedErrorField === normalizedField ||
        normalizedField.startsWith(`${normalizedErrorField}.`)
      return appliesToField && (!locale || error.locale === locale)
    })
    .map((error) => error.message)
}

import { Link } from '@tanstack/react-router'
import type { FormEvent } from 'react'

import { FieldErrors, ProfileTextInput } from './profile-fields'
import {
  ProfileEducationFields,
  ProfileEmploymentFields,
  ProfileStackContactFields,
} from './profile-details-fields'
import type { ProfileEditorForm, ProfileServerFieldError } from './profile-form'
import { getServerFieldErrors } from './profile-form'
import { ProfileTranslationFields } from './profile-translation-fields'

export const ProfileAdminForm = ({
  form,
  message,
  isSaving,
  hasUnsavedChanges,
  serverErrors,
  onEdit,
  onMessage,
  onPublish,
}: {
  form: ProfileEditorForm
  message: string
  isSaving: boolean
  hasUnsavedChanges: boolean
  serverErrors: ProfileServerFieldError[]
  onEdit: () => void
  onMessage: (value: string) => void
  onPublish: () => void
}) => {
  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void form.handleSubmit().catch(() => onMessage('Periksa field yang ditandai.'))
  }
  const controlProps = {
    form,
    disabled: isSaving,
    serverErrors,
    onEdit,
  }

  return (
    <section className="admin-profile-editor" aria-busy={isSaving}>
      <header className="editor-heading">
        <div>
          <p className="section-kicker">Konten publik · ID / EN</p>
          <h2>Edit profil</h2>
        </div>
      </header>
      <form onSubmit={submitForm}>
        <div className="profile-fields-shared">
          <form.Field name="name">
            {(field) => (
              <ProfileTextInput
                id="profile-name"
                label="Nama"
                value={field.state.value}
                disabled={isSaving}
                errors={[...field.state.meta.errors, ...getServerFieldErrors(serverErrors, 'name')]}
                onChange={(value) => {
                  field.handleChange(value)
                  onEdit()
                }}
              />
            )}
          </form.Field>
          <form.Field name="location">
            {(field) => (
              <ProfileTextInput
                id="profile-location"
                label="Lokasi"
                value={field.state.value}
                disabled={isSaving}
                errors={[
                  ...field.state.meta.errors,
                  ...getServerFieldErrors(serverErrors, 'location'),
                ]}
                onChange={(value) => {
                  field.handleChange(value)
                  onEdit()
                }}
              />
            )}
          </form.Field>
        </div>
        <ProfileTranslationFields {...controlProps} />
        <ProfileEmploymentFields {...controlProps} />
        <ProfileEducationFields {...controlProps} />
        <ProfileStackContactFields {...controlProps} />
        <div className="editor-actions">
          <button type="submit" disabled={isSaving}>
            {isSaving ? 'Menyimpan…' : 'Simpan draft'}
          </button>
          <Link
            to="/admin/profile/preview"
            aria-disabled={isSaving || hasUnsavedChanges}
            onClick={(event) => {
              if (isSaving || hasUnsavedChanges) {
                event.preventDefault()
                onMessage('Simpan perubahan sebelum membuka preview.')
              }
            }}
          >
            Preview privat
          </Link>
          <button type="button" disabled={isSaving || hasUnsavedChanges} onClick={onPublish}>
            Publish
          </button>
        </div>
        {hasUnsavedChanges && !isSaving && (
          <p className="form-status" role="status">
            Perubahan belum disimpan.
          </p>
        )}
        <p className="form-status" aria-live="polite" role="status">
          {message}
        </p>
        {serverErrors.some((error) => error.field === 'profile') && (
          <FieldErrors
            id="profile-errors"
            errors={serverErrors
              .filter((error) => error.field === 'profile')
              .map((error) => error.message)}
          />
        )}
      </form>
    </section>
  )
}

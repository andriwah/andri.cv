import { Link } from '@tanstack/react-router'
import type { FormEvent } from 'react'

import { Button } from '../../../components/ui/button'
import { m } from '../../../paraglide/messages.js'
import { MediaPicker } from '../../media/components/media-picker'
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
  isMediaUploading,
  hasUnsavedChanges,
  serverErrors,
  cvMediaId,
  onEdit,
  onCvChange,
  onMediaUploadStateChange,
  onMessage,
  onPublish,
}: {
  form: ProfileEditorForm
  message: string
  isSaving: boolean
  isMediaUploading: boolean
  hasUnsavedChanges: boolean
  serverErrors: ProfileServerFieldError[]
  cvMediaId: string | null
  onEdit: () => void
  onCvChange: (value: string | null) => void
  onMediaUploadStateChange: (uploading: boolean) => void
  onMessage: (value: string) => void
  onPublish: () => void
}) => {
  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void form.handleSubmit().catch(() => onMessage(m.profile_validation_error()))
  }
  const controlProps = {
    form,
    disabled: isSaving || isMediaUploading,
    serverErrors,
    onEdit,
  }

  return (
    <section className="admin-profile-editor" aria-busy={isSaving || isMediaUploading}>
      <header className="editor-heading">
        <div>
          <p className="section-kicker mb-4 mt-0">{m.profile_form_section()}</p>
          <h2>{m.profile_form_heading()}</h2>
        </div>
      </header>
      <form onSubmit={submitForm}>
        <div className="profile-fields-shared">
          <form.Field name="name">
            {(field) => (
              <ProfileTextInput
                id="profile-name"
                label={m.profile_name()}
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
                label={m.profile_location_label()}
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
        <MediaPicker
          kind="cv_pdf"
          value={cvMediaId}
          disabled={isSaving || isMediaUploading}
          onChange={onCvChange}
          onUploadStateChange={onMediaUploadStateChange}
        />
        <div className="editor-actions">
          <Button
            className="rounded bg-editorial-ink text-editorial-paper hover:bg-editorial-ink-soft"
            type="submit"
            disabled={isSaving || isMediaUploading}
          >
            {isSaving ? m.profile_saving() : m.profile_save()}
          </Button>
          <Link
            to="/admin/profile/preview"
            aria-disabled={isSaving || isMediaUploading || hasUnsavedChanges}
            onClick={(event) => {
              if (isMediaUploading) {
                event.preventDefault()
                onMessage(m.media_wait_for_upload())
              } else if (isSaving || hasUnsavedChanges) {
                event.preventDefault()
                onMessage(m.profile_save_first_preview())
              }
            }}
          >
            {m.profile_preview()}
          </Link>
          <Button
            className="rounded bg-editorial-ink text-editorial-paper hover:bg-editorial-ink-soft"
            type="button"
            disabled={isSaving || isMediaUploading || hasUnsavedChanges}
            onClick={onPublish}
          >
            {m.profile_publish()}
          </Button>
        </div>
        {hasUnsavedChanges && !isSaving && (
          <p className="form-status" role="status">
            {m.profile_unsaved()}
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

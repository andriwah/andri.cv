import { Link } from '@tanstack/react-router'
import type { FormEvent } from 'react'

import { Button } from '../../../components/ui/button'
import { m } from '../../../paraglide/messages.js'
import { MediaPicker } from '../../media/components/media-picker'
import { FieldErrors } from './profile-field-errors'
import { ProfileTextInput } from './profile-text-input'
import { ProfileContactFields } from './profile-contact-fields'
import { ProfileEmploymentFields } from './profile-employment-fields'
import type { ProfileEditorForm, ProfileServerFieldError } from './profile-form'
import { getServerFieldErrors } from './profile-form'
import { ProfileTranslationFields } from './profile-translation-fields'
import { ProfileHomeFields } from './profile-home-fields'
import { ProfileTechStackFields } from './profile-tech-stack-fields'
import { ProfileExperienceFields } from './profile-experience-fields'
import { ProfileContactButtonsFields } from './profile-contact-buttons-fields'
import type { ProfileMediaReferences } from '../schemas'
import {
  editorHeadingClass,
  formStatusClass,
  profileSectionFieldsClass,
  sectionKickerClass,
} from '../../../lib/editorial-classes'

export const ProfileAdminForm = ({
  form,
  message,
  isSaving,
  isMediaUploading,
  hasUnsavedChanges,
  serverErrors,
  mediaReferences,
  onEdit,
  onMediaChange,
  onMediaUploadStateChange,
  onMessage,
  onPublish,
  isUnpublishing,
  onUnpublish,
}: {
  form: ProfileEditorForm
  message: string
  isSaving: boolean
  isMediaUploading: boolean
  hasUnsavedChanges: boolean
  serverErrors: ProfileServerFieldError[]
  mediaReferences: ProfileMediaReferences
  onEdit: () => void
  onMediaChange: (field: keyof ProfileMediaReferences, value: string | null) => void
  onMediaUploadStateChange: (uploading: boolean) => void
  onMessage: (value: string) => void
  onPublish: () => void
  isUnpublishing: boolean
  onUnpublish: () => void
}) => {
  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void form.handleSubmit().catch(() => onMessage(m.profile_validation_error()))
  }
  const isBusy = isSaving || isMediaUploading || isUnpublishing
  const controlProps = {
    form,
    disabled: isBusy,
    serverErrors,
    onEdit,
  }

  return (
    <section
      className="admin-profile-editor pt-4 pb-12 [&_button:disabled]:cursor-wait [&_button:disabled]:opacity-60"
      aria-busy={isBusy}
    >
      <header className={`editor-heading ${editorHeadingClass}`}>
        <div>
          <p className={`section-kicker mb-4 mt-0 ${sectionKickerClass}`}>
            {m.profile_form_section()}
          </p>
          <h2>{m.profile_form_heading()}</h2>
        </div>
      </header>
      <form onSubmit={submitForm}>
        <ProfileHomeFields
          form={form}
          disabled={isBusy}
          serverErrors={serverErrors}
          mediaReferences={mediaReferences}
          onEdit={onEdit}
          onMediaChange={onMediaChange}
          onMediaUploadStateChange={onMediaUploadStateChange}
        />
        <div className={`profile-fields-shared ${profileSectionFieldsClass}`}>
          <form.Field name="name">
            {(field) => (
              <ProfileTextInput
                id="profile-name"
                label={m.profile_name()}
                value={field.state.value}
                disabled={isBusy}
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
                disabled={isBusy}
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
        <ProfileTechStackFields {...controlProps} />
        <ProfileExperienceFields {...controlProps} />
        <ProfileEmploymentFields {...controlProps} />
        <ProfileContactFields {...controlProps} />
        <ProfileContactButtonsFields {...controlProps} />
        <MediaPicker
          kind="cv_pdf"
          value={mediaReferences.cvMediaId}
          disabled={isBusy}
          onChange={(value) => onMediaChange('cvMediaId', value)}
          onUploadStateChange={onMediaUploadStateChange}
        />
        <div className="editor-actions my-6 flex flex-wrap items-center gap-4 [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:px-editorial-profile-action-x [&_a]:py-0 [&_button]:min-h-11">
          <Button
            className="rounded bg-editorial-ink text-editorial-paper hover:bg-editorial-ink-soft"
            type="submit"
            disabled={isBusy}
          >
            {isSaving ? m.profile_saving() : m.profile_save()}
          </Button>
          <Link
            to="/admin/profile/preview"
            aria-disabled={isBusy || hasUnsavedChanges}
            className="aria-disabled:opacity-50"
            onClick={(event) => {
              if (isMediaUploading) {
                event.preventDefault()
                onMessage(m.media_wait_for_upload())
              } else if (isBusy || hasUnsavedChanges) {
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
            disabled={isBusy || hasUnsavedChanges}
            onClick={onPublish}
          >
            {m.profile_publish()}
          </Button>
          <Button
            className="rounded border border-editorial-rule bg-transparent text-editorial-ink hover:bg-editorial-hover"
            type="button"
            variant="outline"
            disabled={isBusy || hasUnsavedChanges}
            onClick={onUnpublish}
          >
            {isUnpublishing ? m.profile_unpublishing() : m.profile_unpublish()}
          </Button>
        </div>
        {hasUnsavedChanges && !isSaving && (
          <p className={`form-status ${formStatusClass}`} role="status">
            {m.profile_unsaved()}
          </p>
        )}
        <p className={`form-status ${formStatusClass}`} aria-live="polite" role="status">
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

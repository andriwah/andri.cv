import { m } from '../../../paraglide/messages.js'
import { ProfileTextInput } from './profile-text-input'
import { getServerFieldErrors } from './profile-form'
import type { ProfileEditorForm, ProfileServerFieldError } from './profile-form'
import { profileSectionFieldsClass } from '../../../lib/editorial-classes'

type ProfileFieldProps = {
  form: ProfileEditorForm
  disabled: boolean
  serverErrors: ProfileServerFieldError[]
  onEdit: () => void
}

export const ProfileContactFields = ({
  form,
  disabled,
  serverErrors,
  onEdit,
}: ProfileFieldProps) => (
  <fieldset className={`profile-section-fields ${profileSectionFieldsClass}`}>
    <legend>{m.profile_contact_heading()}</legend>
    <form.Field name="contact.email">
      {(field) => (
        <ProfileTextInput
          id="profile-email"
          label={m.profile_email()}
          value={field.state.value}
          disabled={disabled}
          errors={[
            ...field.state.meta.errors,
            ...getServerFieldErrors(serverErrors, 'contact.email'),
          ]}
          onChange={(value) => {
            field.handleChange(value)
            onEdit()
          }}
        />
      )}
    </form.Field>
    <form.Field name="contact.linkedin">
      {(field) => (
        <ProfileTextInput
          id="profile-linkedin"
          label={m.profile_linkedin()}
          value={field.state.value}
          disabled={disabled}
          errors={[
            ...field.state.meta.errors,
            ...getServerFieldErrors(serverErrors, 'contact.linkedin'),
          ]}
          onChange={(value) => {
            field.handleChange(value)
            onEdit()
          }}
        />
      )}
    </form.Field>
    <form.Field name="contact.github">
      {(field) => (
        <ProfileTextInput
          id="profile-github"
          label={m.profile_github()}
          value={field.state.value}
          disabled={disabled}
          errors={[
            ...field.state.meta.errors,
            ...getServerFieldErrors(serverErrors, 'contact.github'),
          ]}
          onChange={(value) => {
            field.handleChange(value)
            onEdit()
          }}
        />
      )}
    </form.Field>
  </fieldset>
)

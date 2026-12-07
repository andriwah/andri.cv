import { m } from '../../../paraglide/messages.js'
import { ProfileTextInput } from './profile-fields'
import { getServerFieldErrors } from './profile-form'
import type { ProfileEditorForm, ProfileServerFieldError } from './profile-form'
import { profileSectionFieldsClass } from '../../../lib/editorial-classes'

type ProfileFieldProps = {
  form: ProfileEditorForm
  disabled: boolean
  serverErrors: ProfileServerFieldError[]
  onEdit: () => void
}

export const ProfileEmploymentFields = ({
  form,
  disabled,
  serverErrors,
  onEdit,
}: ProfileFieldProps) => (
  <fieldset className={`profile-section-fields ${profileSectionFieldsClass}`}>
    <legend>{m.profile_employment_heading()}</legend>
    <form.Field name="employer">
      {(field) => (
        <ProfileTextInput
          id="profile-employer"
          label={m.profile_employer()}
          value={field.state.value}
          disabled={disabled}
          errors={[...field.state.meta.errors, ...getServerFieldErrors(serverErrors, 'employer')]}
          onChange={(value) => {
            field.handleChange(value)
            onEdit()
          }}
        />
      )}
    </form.Field>
    <form.Field name="companyPeriod.id">
      {(field) => (
        <ProfileTextInput
          id="profile-company-period-id"
          label={m.profile_company_period_id()}
          value={field.state.value}
          disabled={disabled}
          errors={[
            ...field.state.meta.errors,
            ...getServerFieldErrors(serverErrors, 'companyPeriod.id', 'id'),
          ]}
          onChange={(value) => {
            field.handleChange(value)
            onEdit()
          }}
        />
      )}
    </form.Field>
    <form.Field name="companyPeriod.en">
      {(field) => (
        <ProfileTextInput
          id="profile-company-period-en"
          label={m.profile_company_period_en()}
          value={field.state.value}
          disabled={disabled}
          errors={[
            ...field.state.meta.errors,
            ...getServerFieldErrors(serverErrors, 'companyPeriod.en', 'en'),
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

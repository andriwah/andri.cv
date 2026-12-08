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

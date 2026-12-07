import { m } from '../../../paraglide/messages.js'
import { ProfileTextInput } from './profile-fields'
import { getServerFieldErrors } from './profile-form'
import type { ProfileEditorForm, ProfileServerFieldError } from './profile-form'
import {
  profileEducationEntryClass,
  profileSectionFieldsClass,
} from '../../../lib/editorial-classes'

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
    <form.Field name="fullStackSince">
      {(field) => (
        <ProfileTextInput
          id="profile-full-stack-since"
          label={m.profile_full_stack_since()}
          value={field.state.value}
          disabled={disabled}
          errors={[
            ...field.state.meta.errors,
            ...getServerFieldErrors(serverErrors, 'fullStackSince'),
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

export const ProfileEducationFields = ({
  form,
  disabled,
  serverErrors,
  onEdit,
}: ProfileFieldProps) => (
  <fieldset className={`profile-section-fields ${profileSectionFieldsClass}`}>
    <legend>{m.profile_education_heading()}</legend>
    {[0, 1].map((index) => (
      <section
        className={`profile-education-entry ${profileEducationEntryClass}`}
        key={index}
        aria-label={m.profile_education_entry({ number: String(index + 1) })}
      >
        {index === 0 ? (
          <>
            <form.Field name="education[0].institution">
              {(field) => (
                <ProfileTextInput
                  id="profile-education-0-institution"
                  label={`${m.profile_education_entry({ number: '1' })} · ${m.profile_education_institution()}`}
                  value={field.state.value}
                  disabled={disabled}
                  errors={[
                    ...field.state.meta.errors,
                    ...getServerFieldErrors(serverErrors, 'education.0.institution'),
                  ]}
                  onChange={(value) => {
                    field.handleChange(value)
                    onEdit()
                  }}
                />
              )}
            </form.Field>
            <form.Field name="education[0].program.id">
              {(field) => (
                <ProfileTextInput
                  id="profile-education-0-program-id"
                  label={`${m.profile_education_entry({ number: '1' })} · ${m.profile_education_program()} · ID`}
                  value={field.state.value}
                  disabled={disabled}
                  errors={[
                    ...field.state.meta.errors,
                    ...getServerFieldErrors(serverErrors, 'education.0.program.id', 'id'),
                  ]}
                  onChange={(value) => {
                    field.handleChange(value)
                    onEdit()
                  }}
                />
              )}
            </form.Field>
            <form.Field name="education[0].program.en">
              {(field) => (
                <ProfileTextInput
                  id="profile-education-0-program-en"
                  label={`${m.profile_education_entry({ number: '1' })} · ${m.profile_education_program()} · EN`}
                  value={field.state.value}
                  disabled={disabled}
                  errors={[
                    ...field.state.meta.errors,
                    ...getServerFieldErrors(serverErrors, 'education.0.program.en', 'en'),
                  ]}
                  onChange={(value) => {
                    field.handleChange(value)
                    onEdit()
                  }}
                />
              )}
            </form.Field>
            <form.Field name="education[0].period.id">
              {(field) => (
                <ProfileTextInput
                  id="profile-education-0-period-id"
                  label={`${m.profile_education_entry({ number: '1' })} · ${m.profile_education_period()} · ID`}
                  value={field.state.value}
                  disabled={disabled}
                  errors={[
                    ...field.state.meta.errors,
                    ...getServerFieldErrors(serverErrors, 'education.0.period.id', 'id'),
                  ]}
                  onChange={(value) => {
                    field.handleChange(value)
                    onEdit()
                  }}
                />
              )}
            </form.Field>
            <form.Field name="education[0].period.en">
              {(field) => (
                <ProfileTextInput
                  id="profile-education-0-period-en"
                  label={`${m.profile_education_entry({ number: '1' })} · ${m.profile_education_period()} · EN`}
                  value={field.state.value}
                  disabled={disabled}
                  errors={[
                    ...field.state.meta.errors,
                    ...getServerFieldErrors(serverErrors, 'education.0.period.en', 'en'),
                  ]}
                  onChange={(value) => {
                    field.handleChange(value)
                    onEdit()
                  }}
                />
              )}
            </form.Field>
          </>
        ) : (
          <>
            <form.Field name="education[1].institution">
              {(field) => (
                <ProfileTextInput
                  id="profile-education-1-institution"
                  label={`${m.profile_education_entry({ number: '2' })} · ${m.profile_education_institution()}`}
                  value={field.state.value}
                  disabled={disabled}
                  errors={[
                    ...field.state.meta.errors,
                    ...getServerFieldErrors(serverErrors, 'education.1.institution'),
                  ]}
                  onChange={(value) => {
                    field.handleChange(value)
                    onEdit()
                  }}
                />
              )}
            </form.Field>
            <form.Field name="education[1].program.id">
              {(field) => (
                <ProfileTextInput
                  id="profile-education-1-program-id"
                  label={`${m.profile_education_entry({ number: '2' })} · ${m.profile_education_program()} · ID`}
                  value={field.state.value}
                  disabled={disabled}
                  errors={[
                    ...field.state.meta.errors,
                    ...getServerFieldErrors(serverErrors, 'education.1.program.id', 'id'),
                  ]}
                  onChange={(value) => {
                    field.handleChange(value)
                    onEdit()
                  }}
                />
              )}
            </form.Field>
            <form.Field name="education[1].program.en">
              {(field) => (
                <ProfileTextInput
                  id="profile-education-1-program-en"
                  label={`${m.profile_education_entry({ number: '2' })} · ${m.profile_education_program()} · EN`}
                  value={field.state.value}
                  disabled={disabled}
                  errors={[
                    ...field.state.meta.errors,
                    ...getServerFieldErrors(serverErrors, 'education.1.program.en', 'en'),
                  ]}
                  onChange={(value) => {
                    field.handleChange(value)
                    onEdit()
                  }}
                />
              )}
            </form.Field>
            <form.Field name="education[1].period.id">
              {(field) => (
                <ProfileTextInput
                  id="profile-education-1-period-id"
                  label={`${m.profile_education_entry({ number: '2' })} · ${m.profile_education_period()} · ID`}
                  value={field.state.value}
                  disabled={disabled}
                  errors={[
                    ...field.state.meta.errors,
                    ...getServerFieldErrors(serverErrors, 'education.1.period.id', 'id'),
                  ]}
                  onChange={(value) => {
                    field.handleChange(value)
                    onEdit()
                  }}
                />
              )}
            </form.Field>
            <form.Field name="education[1].period.en">
              {(field) => (
                <ProfileTextInput
                  id="profile-education-1-period-en"
                  label={`${m.profile_education_entry({ number: '2' })} · ${m.profile_education_period()} · EN`}
                  value={field.state.value}
                  disabled={disabled}
                  errors={[
                    ...field.state.meta.errors,
                    ...getServerFieldErrors(serverErrors, 'education.1.period.en', 'en'),
                  ]}
                  onChange={(value) => {
                    field.handleChange(value)
                    onEdit()
                  }}
                />
              )}
            </form.Field>
          </>
        )}
      </section>
    ))}
  </fieldset>
)

export const ProfileStackContactFields = ({
  form,
  disabled,
  serverErrors,
  onEdit,
}: ProfileFieldProps) => (
  <fieldset className={`profile-section-fields ${profileSectionFieldsClass}`}>
    <legend>{m.profile_stack_contact_heading()}</legend>
    <form.Field name="stack">
      {(field) => (
        <ProfileTextInput
          id="profile-stack"
          label={m.profile_current_stack()}
          value={field.state.value.join(', ')}
          disabled={disabled}
          errors={[...field.state.meta.errors, ...getServerFieldErrors(serverErrors, 'stack')]}
          onChange={(value) => {
            field.handleChange(
              value
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean),
            )
            onEdit()
          }}
        />
      )}
    </form.Field>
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

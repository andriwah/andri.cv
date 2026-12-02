import { ProfileTextInput } from './profile-fields'
import { getServerFieldErrors } from './profile-form'
import type { ProfileEditorForm, ProfileServerFieldError } from './profile-form'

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
  <fieldset className="profile-section-fields">
    <legend>Pengalaman kerja</legend>
    <form.Field name="employer">
      {(field) => (
        <ProfileTextInput
          id="profile-employer"
          label="Employer"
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
          label="Masa kerja perusahaan · ID"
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
          label="Company period · EN"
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
          label="Full stack since"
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
  <fieldset className="profile-section-fields">
    <legend>Pendidikan dan pelatihan</legend>
    {[0, 1].map((index) => (
      <section
        className="profile-education-entry"
        key={index}
        aria-label={`Education ${index + 1}`}
      >
        {index === 0 ? (
          <>
            <form.Field name="education[0].institution">
              {(field) => (
                <ProfileTextInput
                  id="profile-education-0-institution"
                  label="Education 1 · Institution"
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
                  label="Education 1 · Program · ID"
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
                  label="Education 1 · Program · EN"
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
                  label="Education 1 · Period · ID"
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
                  label="Education 1 · Period · EN"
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
                  label="Education 2 · Institution"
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
                  label="Education 2 · Program · ID"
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
                  label="Education 2 · Program · EN"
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
                  label="Education 2 · Period · ID"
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
                  label="Education 2 · Period · EN"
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
  <fieldset className="profile-section-fields">
    <legend>Teknologi dan kontak</legend>
    <form.Field name="stack">
      {(field) => (
        <ProfileTextInput
          id="profile-stack"
          label="Current stack"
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
          label="Email"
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
          label="LinkedIn"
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
          label="GitHub"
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

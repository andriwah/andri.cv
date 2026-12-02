import { ProfileTextInput } from './profile-fields'
import { getServerFieldErrors } from './profile-form'
import type { ProfileEditorForm, ProfileServerFieldError } from './profile-form'

export const ProfileTranslationFields = ({
  form,
  disabled,
  serverErrors,
  onEdit,
}: {
  form: ProfileEditorForm
  disabled: boolean
  serverErrors: ProfileServerFieldError[]
  onEdit: () => void
}) => (
  <div className="translation-grid profile-translation-grid">
    <fieldset className="translation-panel">
      <legend>Bahasa Indonesia</legend>
      <form.Field name="headline.id">
        {(field) => (
          <ProfileTextInput
            id="profile-headline-id"
            label="Headline · ID"
            value={field.state.value}
            disabled={disabled}
            errors={[
              ...field.state.meta.errors,
              ...getServerFieldErrors(serverErrors, 'headline.id', 'id'),
            ]}
            onChange={(value) => {
              field.handleChange(value)
              onEdit()
            }}
          />
        )}
      </form.Field>
      <form.Field name="intro.id">
        {(field) => (
          <ProfileTextInput
            id="profile-intro-id"
            label="Intro · ID"
            value={field.state.value}
            disabled={disabled}
            multiline
            errors={[
              ...field.state.meta.errors,
              ...getServerFieldErrors(serverErrors, 'intro.id', 'id'),
            ]}
            onChange={(value) => {
              field.handleChange(value)
              onEdit()
            }}
          />
        )}
      </form.Field>
      <form.Field name="role.id">
        {(field) => (
          <ProfileTextInput
            id="profile-role-id"
            label="Jabatan saat ini · ID"
            value={field.state.value}
            disabled={disabled}
            errors={[
              ...field.state.meta.errors,
              ...getServerFieldErrors(serverErrors, 'role.id', 'id'),
            ]}
            onChange={(value) => {
              field.handleChange(value)
              onEdit()
            }}
          />
        )}
      </form.Field>
      <form.Field name="contribution.id">
        {(field) => (
          <ProfileTextInput
            id="profile-contribution-id"
            label="Contribution · ID"
            value={field.state.value}
            disabled={disabled}
            multiline
            errors={[
              ...field.state.meta.errors,
              ...getServerFieldErrors(serverErrors, 'contribution.id', 'id'),
            ]}
            onChange={(value) => {
              field.handleChange(value)
              onEdit()
            }}
          />
        )}
      </form.Field>
    </fieldset>
    <fieldset className="translation-panel">
      <legend>English</legend>
      <form.Field name="headline.en">
        {(field) => (
          <ProfileTextInput
            id="profile-headline-en"
            label="Headline · EN"
            value={field.state.value}
            disabled={disabled}
            errors={[
              ...field.state.meta.errors,
              ...getServerFieldErrors(serverErrors, 'headline.en', 'en'),
            ]}
            onChange={(value) => {
              field.handleChange(value)
              onEdit()
            }}
          />
        )}
      </form.Field>
      <form.Field name="intro.en">
        {(field) => (
          <ProfileTextInput
            id="profile-intro-en"
            label="Intro · EN"
            value={field.state.value}
            disabled={disabled}
            multiline
            errors={[
              ...field.state.meta.errors,
              ...getServerFieldErrors(serverErrors, 'intro.en', 'en'),
            ]}
            onChange={(value) => {
              field.handleChange(value)
              onEdit()
            }}
          />
        )}
      </form.Field>
      <form.Field name="role.en">
        {(field) => (
          <ProfileTextInput
            id="profile-role-en"
            label="Current role · EN"
            value={field.state.value}
            disabled={disabled}
            errors={[
              ...field.state.meta.errors,
              ...getServerFieldErrors(serverErrors, 'role.en', 'en'),
            ]}
            onChange={(value) => {
              field.handleChange(value)
              onEdit()
            }}
          />
        )}
      </form.Field>
      <form.Field name="contribution.en">
        {(field) => (
          <ProfileTextInput
            id="profile-contribution-en"
            label="Contribution · EN"
            value={field.state.value}
            disabled={disabled}
            multiline
            errors={[
              ...field.state.meta.errors,
              ...getServerFieldErrors(serverErrors, 'contribution.en', 'en'),
            ]}
            onChange={(value) => {
              field.handleChange(value)
              onEdit()
            }}
          />
        )}
      </form.Field>
    </fieldset>
  </div>
)

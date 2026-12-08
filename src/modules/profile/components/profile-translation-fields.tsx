import { m } from '../../../paraglide/messages.js'
import { ProfileTextInput } from './profile-text-input'
import { getServerFieldErrors } from './profile-form'
import type { ProfileEditorForm, ProfileServerFieldError } from './profile-form'
import { translationGridClass, translationPanelClass } from '../../../lib/editorial-classes'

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
  <div
    className={`translation-grid profile-translation-grid ${translationGridClass} items-start [&_.translation-panel]:gap-editorial-panel-gap`}
  >
    <fieldset className={`translation-panel ${translationPanelClass}`}>
      <legend>{m.profile_language_id()}</legend>
      <form.Field name="headline.id">
        {(field) => (
          <ProfileTextInput
            id="profile-headline-id"
            label={m.profile_headline_id()}
            value={field.state.value}
            disabled={disabled}
            placeholder={m.lorem_short()}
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
            label={m.profile_intro_id()}
            value={field.state.value}
            disabled={disabled}
            multiline
            placeholder={m.lorem_long()}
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
            label={m.profile_role_id()}
            value={field.state.value}
            disabled={disabled}
            placeholder={m.lorem_short()}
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
            label={m.profile_contribution_id()}
            value={field.state.value}
            disabled={disabled}
            multiline
            placeholder={m.lorem_long()}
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
    <fieldset className={`translation-panel ${translationPanelClass}`}>
      <legend>{m.profile_language_en()}</legend>
      <form.Field name="headline.en">
        {(field) => (
          <ProfileTextInput
            id="profile-headline-en"
            label={m.profile_headline_en()}
            value={field.state.value}
            disabled={disabled}
            placeholder={m.lorem_short()}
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
            label={m.profile_intro_en()}
            value={field.state.value}
            disabled={disabled}
            multiline
            placeholder={m.lorem_long()}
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
            label={m.profile_role_en()}
            value={field.state.value}
            disabled={disabled}
            placeholder={m.lorem_short()}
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
            label={m.profile_contribution_en()}
            value={field.state.value}
            disabled={disabled}
            multiline
            placeholder={m.lorem_long()}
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

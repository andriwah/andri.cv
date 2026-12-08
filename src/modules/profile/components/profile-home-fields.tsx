import { MediaPicker } from '../../media/components/media-picker'
import { m } from '../../../paraglide/messages.js'
import { countryFlagEmoji } from '../country-flag'
import { countryFlagCodes } from '../schemas'
import type { ProfileMediaReferences } from '../schemas'
import {
  profileFieldClass,
  sectionKickerClass,
  translationGridClass,
  translationPanelClass,
} from '../../../lib/editorial-classes'
import { FieldErrors } from './profile-field-errors'
import { ProfileTextInput } from './profile-text-input'
import type { ProfileEditorForm, ProfileServerFieldError } from './profile-form'
import { getServerFieldErrors } from './profile-form'

export const ProfileHomeFields = ({
  form,
  disabled,
  serverErrors,
  mediaReferences,
  onEdit,
  onMediaChange,
  onMediaUploadStateChange,
}: {
  form: ProfileEditorForm
  disabled: boolean
  serverErrors: ProfileServerFieldError[]
  mediaReferences: ProfileMediaReferences
  onEdit: () => void
  onMediaChange: (field: keyof ProfileMediaReferences, value: string | null) => void
  onMediaUploadStateChange: (uploading: boolean) => void
}) => (
  <section
    className="grid gap-5 rounded border border-editorial-rule p-4"
    aria-labelledby="profile-home-heading"
  >
    <div>
      <p className={`section-kicker mb-2 mt-0 ${sectionKickerClass}`}>{m.profile_home_section()}</p>
      <h3 id="profile-home-heading" className="m-0 text-xl font-semibold">
        {m.profile_home_heading()}
      </h3>
    </div>
    <div className={`translation-grid ${translationGridClass}`}>
      {(['id', 'en'] as const).map((locale) => (
        <form.Field key={locale} name={`homeDisplayTitle.${locale}`}>
          {(field) => (
            <ProfileTextInput
              id={`profile-home-title-${locale}`}
              label={locale === 'id' ? m.profile_home_title_id() : m.profile_home_title_en()}
              value={field.state.value}
              disabled={disabled}
              placeholder={m.lorem_short()}
              errors={[
                ...field.state.meta.errors,
                ...getServerFieldErrors(serverErrors, `homeDisplayTitle.${locale}`, locale),
              ]}
              onChange={(value) => {
                field.handleChange(value)
                onEdit()
              }}
            />
          )}
        </form.Field>
      ))}
    </div>
    <div className={`translation-grid ${translationGridClass}`}>
      {(['id', 'en'] as const).map((locale) => (
        <form.Field key={locale} name={`projectsDescription.${locale}`}>
          {(field) => (
            <ProfileTextInput
              id={`profile-projects-description-${locale}`}
              label={
                locale === 'id'
                  ? m.profile_projects_description_id()
                  : m.profile_projects_description_en()
              }
              value={field.state.value}
              disabled={disabled}
              multiline
              placeholder={m.lorem_long()}
              errors={[
                ...field.state.meta.errors,
                ...getServerFieldErrors(serverErrors, `projectsDescription.${locale}`, locale),
              ]}
              onChange={(value) => {
                field.handleChange(value)
                onEdit()
              }}
            />
          )}
        </form.Field>
      ))}
    </div>
    <div>
      <h4 className="mb-2 text-base font-semibold">{m.profile_identity_badge_heading()}</h4>
      <div className={`translation-grid ${translationGridClass}`}>
        {(['id', 'en'] as const).map((locale) => (
          <form.Field key={locale} name={`publicIdentity.${locale}`}>
            {(field) => (
              <ProfileTextInput
                id={`profile-public-identity-${locale}`}
                label={
                  locale === 'id' ? m.profile_public_identity_id() : m.profile_public_identity_en()
                }
                value={field.state.value}
                disabled={disabled}
                placeholder={m.lorem_short()}
                errors={[
                  ...field.state.meta.errors,
                  ...getServerFieldErrors(serverErrors, 'publicIdentity', locale),
                ]}
                onChange={(value) => {
                  field.handleChange(value)
                  onEdit()
                }}
              />
            )}
          </form.Field>
        ))}
      </div>
      <div className={`translation-grid ${translationGridClass}`}>
        {(['id', 'en'] as const).map((locale) => (
          <form.Field key={locale} name={`publicCountry.${locale}`}>
            {(field) => (
              <ProfileTextInput
                id={`profile-public-country-${locale}`}
                label={
                  locale === 'id' ? m.profile_public_country_id() : m.profile_public_country_en()
                }
                value={field.state.value}
                disabled={disabled}
                placeholder={m.lorem_short()}
                errors={[
                  ...field.state.meta.errors,
                  ...getServerFieldErrors(serverErrors, 'publicCountry', locale),
                ]}
                onChange={(value) => {
                  field.handleChange(value)
                  onEdit()
                }}
              />
            )}
          </form.Field>
        ))}
      </div>
      <form.Field name="countryFlagCode">
        {(field) => (
          <div className={`profile-field mt-4 w-full max-w-sm ${profileFieldClass}`}>
            <label htmlFor="profile-country-flag-code" className="grid gap-2 text-sm font-semibold">
              {m.profile_country_flag_code()}
              <select
                id="profile-country-flag-code"
                value={field.state.value}
                disabled={disabled}
                className="h-11 w-full min-w-0 rounded-sm border border-editorial-rule bg-editorial-paper-raised px-3 text-editorial-ink"
                aria-invalid={field.state.meta.errors.length > 0}
                onChange={(event) => {
                  const selectedCode = countryFlagCodes.find((code) => code === event.target.value)
                  if (!selectedCode) return
                  field.handleChange(selectedCode)
                  onEdit()
                }}
              >
                {countryFlagCodes.map((code) => (
                  <option key={code} value={code}>
                    {countryFlagEmoji(code)} {code}
                  </option>
                ))}
              </select>
            </label>
            <FieldErrors errors={field.state.meta.errors} id="profile-country-flag-code-errors" />
          </div>
        )}
      </form.Field>
    </div>
    <form.Field name="logoMode">
      {(field) => (
        <fieldset className="grid gap-2">
          <legend className="font-semibold">{m.profile_logo_mode()}</legend>
          <div className="flex flex-wrap gap-4">
            {(['text', 'image'] as const).map((mode) => (
              <label key={mode} className="inline-flex min-h-11 items-center gap-2">
                <input
                  type="radio"
                  name="profile-logo-mode"
                  value={mode}
                  checked={field.state.value === mode}
                  disabled={disabled}
                  onChange={() => {
                    field.handleChange(mode)
                    onEdit()
                  }}
                />
                {mode === 'text' ? m.profile_logo_text_mode() : m.profile_logo_image_mode()}
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </form.Field>
    <form.Field name="logoText">
      {(field) => (
        <ProfileTextInput
          id="profile-logo-text"
          label={m.profile_logo_text()}
          value={field.state.value}
          disabled={disabled}
          placeholder={m.lorem_short()}
          errors={field.state.meta.errors}
          onChange={(value) => {
            field.handleChange(value)
            onEdit()
          }}
        />
      )}
    </form.Field>
    <div className={`translation-grid ${translationGridClass}`}>
      <MediaPicker
        id="profile-logo-light-media"
        kind="logo_image"
        label={m.profile_logo_light()}
        value={mediaReferences.logoLightMediaId}
        disabled={disabled}
        errors={getServerFieldErrors(serverErrors, 'logoLightMediaId')}
        onChange={(value) => onMediaChange('logoLightMediaId', value)}
        onUploadStateChange={onMediaUploadStateChange}
      />
      <MediaPicker
        id="profile-logo-dark-media"
        kind="logo_image"
        label={m.profile_logo_dark()}
        value={mediaReferences.logoDarkMediaId}
        disabled={disabled}
        errors={getServerFieldErrors(serverErrors, 'logoDarkMediaId')}
        onChange={(value) => onMediaChange('logoDarkMediaId', value)}
        onUploadStateChange={onMediaUploadStateChange}
      />
    </div>
    <div className={`translation-grid ${translationGridClass}`}>
      <MediaPicker
        id="profile-home-image-one-media"
        kind="home_image"
        label={m.profile_home_image_one()}
        value={mediaReferences.homeImageOneMediaId}
        disabled={disabled}
        errors={getServerFieldErrors(serverErrors, 'homeImageOneMediaId')}
        onChange={(value) => onMediaChange('homeImageOneMediaId', value)}
        onUploadStateChange={onMediaUploadStateChange}
      />
      <MediaPicker
        id="profile-home-image-two-media"
        kind="home_image"
        label={m.profile_home_image_two()}
        value={mediaReferences.homeImageTwoMediaId}
        disabled={disabled}
        errors={getServerFieldErrors(serverErrors, 'homeImageTwoMediaId')}
        onChange={(value) => onMediaChange('homeImageTwoMediaId', value)}
        onUploadStateChange={onMediaUploadStateChange}
      />
    </div>
    <div className={`translation-grid ${translationGridClass}`}>
      <MediaPicker
        id="profile-home-map-media"
        kind="home_image"
        label={m.profile_map_heading()}
        value={mediaReferences.homeMapMediaId}
        disabled={disabled}
        errors={getServerFieldErrors(serverErrors, 'homeMapMediaId')}
        onChange={(value) => onMediaChange('homeMapMediaId', value)}
        onUploadStateChange={onMediaUploadStateChange}
      />
    </div>
    <div className={`translation-grid ${translationGridClass}`}>
      {(['id', 'en'] as const).map((locale) => (
        <fieldset key={locale} className={`translation-panel ${translationPanelClass}`}>
          <legend>{locale === 'id' ? m.profile_language_id() : m.profile_language_en()}</legend>
          {(['homeImageOneAlt', 'homeImageTwoAlt'] as const).map((fieldName, index) => (
            <form.Field key={fieldName} name={`${fieldName}.${locale}`}>
              {(field) => (
                <ProfileTextInput
                  id={`${fieldName}-${locale}`}
                  label={
                    index === 0 ? m.profile_home_image_one_alt() : m.profile_home_image_two_alt()
                  }
                  value={field.state.value}
                  disabled={disabled}
                  errors={[
                    ...field.state.meta.errors,
                    ...getServerFieldErrors(serverErrors, `${fieldName}.${locale}`, locale),
                  ]}
                  onChange={(value) => {
                    field.handleChange(value)
                    onEdit()
                  }}
                />
              )}
            </form.Field>
          ))}
        </fieldset>
      ))}
    </div>
  </section>
)

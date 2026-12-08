import { m } from '../../../paraglide/messages.js'
import { profileSectionFieldsClass } from '../../../lib/editorial-classes'
import { ProfileTextInput } from './profile-text-input'
import { getServerFieldErrors, profileFieldName } from './profile-form'
import type { ProfileEditorForm, ProfileServerFieldError } from './profile-form'
import type { ContactButton, ContactButtonKind } from '../schemas'

const emptyButton = (): ContactButton => ({
  id: crypto.randomUUID(),
  label: { id: '', en: '' },
  kind: 'custom',
  href: '',
  enabled: false,
})

const actionButtonClass =
  'inline-flex min-h-9 items-center rounded border border-editorial-rule px-2.5 text-xs font-semibold text-editorial-ink hover:bg-editorial-hover disabled:cursor-not-allowed disabled:opacity-50'

const kindOptions: ContactButtonKind[] = ['email', 'github', 'linkedin', 'cv', 'custom']

const kindLabels: Record<ContactButtonKind, () => string> = {
  email: m.profile_contact_kind_email,
  github: m.profile_contact_kind_github,
  linkedin: m.profile_contact_kind_linkedin,
  cv: m.profile_contact_kind_cv,
  custom: m.profile_contact_kind_custom,
}

export const ProfileContactButtonsFields = ({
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
  <section className="grid gap-4" aria-labelledby="profile-contact-buttons-heading">
    <div>
      <p className="section-kicker mb-2 mt-0 text-type-editorial-kicker uppercase tracking-wider text-editorial-accent">
        {m.profile_contact_buttons_heading()}
      </p>
      <h3 id="profile-contact-buttons-heading" className="m-0 text-xl font-semibold">
        {m.profile_contact_buttons_heading()}
      </h3>
    </div>
    <form.Field name="contactButtons">
      {(field) => {
        const buttons = field.state.value
        const update = (next: ContactButton[]) => {
          field.handleChange(next)
          onEdit()
        }
        return (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className={actionButtonClass}
                disabled={disabled || buttons.length >= 6}
                onClick={() => update([...buttons, emptyButton()])}
              >
                {m.profile_contact_buttons_add()}
              </button>
              <span className="text-xs text-editorial-body" aria-live="polite">
                {buttons.length}/6
              </span>
            </div>
            {buttons.length === 0 && (
              <p className="m-0 text-sm text-editorial-body">{m.profile_contact_buttons_empty()}</p>
            )}
            {buttons.map((button, index) => (
              <fieldset
                key={button.id}
                className={`profile-section-fields ${profileSectionFieldsClass}`}
              >
                <legend>{m.profile_contact_button_entry({ number: String(index + 1) })}</legend>
                <div className="col-span-full flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={actionButtonClass}
                    disabled={disabled || index === 0}
                    aria-label={`${m.profile_contact_buttons_move_up()} ${index + 1}`}
                    onClick={() => {
                      const next = [...buttons]
                      const [current] = next.splice(index, 1)
                      next.splice(index - 1, 0, current)
                      update(next)
                    }}
                  >
                    {m.profile_contact_buttons_move_up()}
                  </button>
                  <button
                    type="button"
                    className={actionButtonClass}
                    disabled={disabled || index === buttons.length - 1}
                    aria-label={`${m.profile_contact_buttons_move_down()} ${index + 1}`}
                    onClick={() => {
                      const next = [...buttons]
                      const [current] = next.splice(index, 1)
                      next.splice(index + 1, 0, current)
                      update(next)
                    }}
                  >
                    {m.profile_contact_buttons_move_down()}
                  </button>
                  <button
                    type="button"
                    className={actionButtonClass}
                    disabled={disabled}
                    aria-label={`${m.profile_contact_buttons_remove()} ${index + 1}`}
                    onClick={() => update(buttons.filter((item) => item.id !== button.id))}
                  >
                    {m.profile_contact_buttons_remove()}
                  </button>
                </div>
                <div className="col-span-full grid grid-cols-2 gap-4 max-[720px]:grid-cols-1">
                  {(['id', 'en'] as const).map((locale) => (
                    <form.Field
                      key={locale}
                      name={profileFieldName(`contactButtons[${index}].label.${locale}`)}
                    >
                      {(input) => (
                        <ProfileTextInput
                          id={`profile-contact-button-${index}-label-${locale}`}
                          label={
                            locale === 'id'
                              ? m.profile_contact_button_label_id()
                              : m.profile_contact_button_label_en()
                          }
                          value={input.state.value as string}
                          disabled={disabled}
                          errors={[
                            ...input.state.meta.errors,
                            ...getServerFieldErrors(
                              serverErrors,
                              `contactButtons.${index}.label.${locale}`,
                              locale,
                            ),
                          ]}
                          onChange={(value) => {
                            input.handleChange(value)
                            onEdit()
                          }}
                        />
                      )}
                    </form.Field>
                  ))}
                </div>
                <form.Field name={profileFieldName(`contactButtons[${index}].kind`)}>
                  {(input) => (
                    <div className="col-span-full grid gap-2 text-sm font-semibold">
                      <label htmlFor={`profile-contact-button-${index}-kind`}>
                        {m.profile_contact_button_kind()}
                      </label>
                      <select
                        id={`profile-contact-button-${index}-kind`}
                        value={input.state.value as ContactButtonKind}
                        disabled={disabled}
                        className="h-11 w-full min-w-0 rounded-sm border border-editorial-rule bg-editorial-paper-raised px-3 text-editorial-ink"
                        onChange={(event) => {
                          const selected = kindOptions.find((kind) => kind === event.target.value)
                          if (!selected) return
                          input.handleChange(selected)
                          onEdit()
                        }}
                      >
                        {kindOptions.map((kind) => (
                          <option key={kind} value={kind}>
                            {kindLabels[kind]()}
                          </option>
                        ))}
                      </select>
                      <span className="text-xs font-normal text-editorial-body">
                        {m.profile_contact_button_kind_help()}
                      </span>
                    </div>
                  )}
                </form.Field>
                <div className="col-span-full">
                  <form.Field name={profileFieldName(`contactButtons[${index}].href`)}>
                    {(input) => (
                      <ProfileTextInput
                        id={`profile-contact-button-${index}-href`}
                        label={
                          button.kind === 'email'
                            ? m.profile_contact_button_email()
                            : m.profile_contact_button_url()
                        }
                        value={input.state.value as string}
                        disabled={disabled}
                        help={
                          button.kind === 'cv'
                            ? m.profile_contact_button_cv_help()
                            : button.kind === 'email'
                              ? m.profile_contact_button_email_help()
                              : m.profile_contact_button_url_help()
                        }
                        errors={[
                          ...input.state.meta.errors,
                          ...getServerFieldErrors(serverErrors, `contactButtons.${index}.href`),
                        ]}
                        onChange={(value) => {
                          input.handleChange(value)
                          onEdit()
                        }}
                      />
                    )}
                  </form.Field>
                </div>
                <form.Field name={profileFieldName(`contactButtons[${index}].enabled`)}>
                  {(input) => (
                    <label className="col-span-full inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
                      <input
                        id={`profile-contact-button-${index}-enabled`}
                        type="checkbox"
                        checked={input.state.value as boolean}
                        disabled={disabled}
                        onChange={(event) => {
                          input.handleChange(event.target.checked)
                          onEdit()
                        }}
                      />
                      {m.profile_contact_button_enabled()}
                    </label>
                  )}
                </form.Field>
              </fieldset>
            ))}
          </>
        )
      }}
    </form.Field>
  </section>
)

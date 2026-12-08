import { m } from '../../../paraglide/messages.js'
import { profileSectionFieldsClass } from '../../../lib/editorial-classes'
import { ProfileTextInput } from './profile-text-input'
import { getServerFieldErrors, profileFieldName } from './profile-form'
import type { ProfileEditorForm, ProfileServerFieldError } from './profile-form'
import type { ExperienceEntry } from '../schemas'

const emptyEntry = (): ExperienceEntry => ({
  id: crypto.randomUUID(),
  period: { id: '', en: '' },
  role: { id: '', en: '' },
  company: { id: '', en: '' },
  description: { id: '', en: '' },
})

const actionButtonClass =
  'inline-flex min-h-9 items-center rounded border border-editorial-rule px-2.5 text-xs font-semibold text-editorial-ink hover:bg-editorial-hover disabled:cursor-not-allowed disabled:opacity-50'

export const ProfileExperienceFields = ({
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
  <section className="grid gap-4" aria-labelledby="profile-experience-heading">
    <div>
      <p className="section-kicker mb-2 mt-0 text-type-editorial-kicker uppercase tracking-wider text-editorial-accent">
        {m.profile_experience_heading()}
      </p>
      <h3 id="profile-experience-heading" className="m-0 text-xl font-semibold">
        {m.profile_experience_heading()}
      </h3>
    </div>
    <form.Field name="experience">
      {(field) => {
        const entries = field.state.value
        const update = (next: ExperienceEntry[]) => {
          field.handleChange(next)
          onEdit()
        }
        return (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className={actionButtonClass}
                disabled={disabled || entries.length >= 12}
                onClick={() => update([...entries, emptyEntry()])}
              >
                {m.profile_experience_add()}
              </button>
              <span className="text-xs text-editorial-body" aria-live="polite">
                {entries.length}/12
              </span>
            </div>
            {entries.length === 0 && (
              <p className="m-0 text-sm text-editorial-body">{m.profile_experience_empty_help()}</p>
            )}
            {entries.map((entry, index) => (
              <fieldset
                key={entry.id}
                className={`profile-section-fields ${profileSectionFieldsClass}`}
              >
                <legend>{m.profile_experience_entry({ number: String(index + 1) })}</legend>
                <div className="col-span-full flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={actionButtonClass}
                    disabled={disabled || index === 0}
                    aria-label={`${m.profile_experience_move_up()} ${index + 1}`}
                    onClick={() => {
                      const next = [...entries]
                      const [current] = next.splice(index, 1)
                      next.splice(index - 1, 0, current)
                      update(next)
                    }}
                  >
                    {m.profile_experience_move_up()}
                  </button>
                  <button
                    type="button"
                    className={actionButtonClass}
                    disabled={disabled || index === entries.length - 1}
                    aria-label={`${m.profile_experience_move_down()} ${index + 1}`}
                    onClick={() => {
                      const next = [...entries]
                      const [current] = next.splice(index, 1)
                      next.splice(index + 1, 0, current)
                      update(next)
                    }}
                  >
                    {m.profile_experience_move_down()}
                  </button>
                  <button
                    type="button"
                    className={actionButtonClass}
                    disabled={disabled}
                    aria-label={`${m.profile_experience_remove()} ${index + 1}`}
                    onClick={() => update(entries.filter((item) => item.id !== entry.id))}
                  >
                    {m.profile_experience_remove()}
                  </button>
                </div>
                {(
                  [
                    ['period', m.profile_experience_period_id(), m.profile_experience_period_en()],
                    ['role', m.profile_experience_role_id(), m.profile_experience_role_en()],
                    [
                      'company',
                      m.profile_experience_company_id(),
                      m.profile_experience_company_en(),
                    ],
                  ] as const
                ).map(([fieldName, labelId, labelEn]) => (
                  <div
                    key={fieldName}
                    className="col-span-full grid grid-cols-2 gap-4 max-[720px]:grid-cols-1"
                  >
                    {(['id', 'en'] as const).map((locale) => (
                      <form.Field
                        key={locale}
                        name={profileFieldName(`experience[${index}].${fieldName}.${locale}`)}
                      >
                        {(input) => (
                          <ProfileTextInput
                            id={`profile-experience-${index}-${fieldName}-${locale}`}
                            label={locale === 'id' ? labelId : labelEn}
                            value={input.state.value as string}
                            disabled={disabled}
                            errors={[
                              ...input.state.meta.errors,
                              ...getServerFieldErrors(
                                serverErrors,
                                `experience.${index}.${fieldName}.${locale}`,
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
                ))}
                <div className="col-span-full grid grid-cols-2 gap-4 max-[720px]:grid-cols-1">
                  {(['id', 'en'] as const).map((locale) => (
                    <form.Field
                      key={locale}
                      name={profileFieldName(`experience[${index}].description.${locale}`)}
                    >
                      {(input) => (
                        <ProfileTextInput
                          id={`profile-experience-${index}-description-${locale}`}
                          label={
                            locale === 'id'
                              ? m.profile_experience_description_id()
                              : m.profile_experience_description_en()
                          }
                          value={input.state.value as string}
                          disabled={disabled}
                          multiline
                          placeholder={m.lorem_long()}
                          errors={[
                            ...input.state.meta.errors,
                            ...getServerFieldErrors(
                              serverErrors,
                              `experience.${index}.description.${locale}`,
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
              </fieldset>
            ))}
          </>
        )
      }}
    </form.Field>
  </section>
)

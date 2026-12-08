import { m } from '../../../paraglide/messages.js'
import { profileSectionFieldsClass } from '../../../lib/editorial-classes'
import { ProfileLinesInput } from './profile-lines-input'
import { ProfileTextInput } from './profile-text-input'
import { getServerFieldErrors, profileFieldName } from './profile-form'
import type { ProfileEditorForm, ProfileServerFieldError } from './profile-form'

const categories = [
  { id: 'frontend', label: m.stack_category_frontend },
  { id: 'backend', label: m.stack_category_backend },
  { id: 'architecture', label: m.stack_category_architecture },
  { id: 'infra', label: m.stack_category_infra },
] as const

export const ProfileTechStackFields = ({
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
  <section className="grid gap-4" aria-labelledby="profile-tech-stack-heading">
    <div>
      <p className="section-kicker mb-2 mt-0 text-type-editorial-kicker uppercase tracking-wider text-editorial-accent">
        {m.profile_tech_stack_heading()}
      </p>
      <h3 id="profile-tech-stack-heading" className="m-0 text-xl font-semibold">
        {m.profile_tech_stack_heading()}
      </h3>
    </div>
    {categories.map((category, index) => (
      <fieldset key={category.id} className={`profile-section-fields ${profileSectionFieldsClass}`}>
        <legend>{category.label()}</legend>
        <div className="col-span-full grid grid-cols-2 gap-4 max-[720px]:grid-cols-1">
          {(['id', 'en'] as const).map((locale) => (
            <form.Field key={locale} name={profileFieldName(`techStack[${index}].label.${locale}`)}>
              {(field) => (
                <ProfileTextInput
                  id={`profile-stack-label-${category.id}-${locale}`}
                  label={locale === 'id' ? m.profile_stack_label_id() : m.profile_stack_label_en()}
                  value={field.state.value as string}
                  disabled={disabled}
                  placeholder={category.label()}
                  errors={[
                    ...field.state.meta.errors,
                    ...getServerFieldErrors(
                      serverErrors,
                      `techStack.${index}.label.${locale}`,
                      locale,
                    ),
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
        <div className="col-span-full">
          <form.Field name={profileFieldName(`techStack[${index}].items`)}>
            {(field) => (
              <ProfileLinesInput
                id={`profile-stack-items-${category.id}`}
                label={m.profile_stack_items()}
                value={field.state.value as string[]}
                disabled={disabled}
                placeholder={m.lorem_short()}
                help={m.profile_stack_items_help()}
                errors={[
                  ...field.state.meta.errors,
                  ...getServerFieldErrors(serverErrors, `techStack.${index}.items`),
                ]}
                onChange={(value) => {
                  field.handleChange(value)
                  onEdit()
                }}
              />
            )}
          </form.Field>
        </div>
      </fieldset>
    ))}
  </section>
)

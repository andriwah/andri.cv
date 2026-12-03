import { useState } from 'react'

import { Button } from '../../../components/ui/button'
import { m } from '../../../paraglide/messages.js'

export const ProjectDeleteAction = ({
  projectId,
  onDeleted,
  disabled = false,
}: {
  projectId: string
  onDeleted: () => void
  disabled?: boolean
}) => {
  const [confirming, setConfirming] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [message, setMessage] = useState('')

  const deleteProject = async () => {
    if (isDeleting) return
    setIsDeleting(true)
    setMessage('')
    try {
      const response = await fetch(`/api/admin/projects/${projectId}`, { method: 'DELETE' })
      if (!response.ok) throw new Error(m.admin_delete_error())
      onDeleted()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : m.admin_delete_error())
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <section className="mt-12 border-t border-editorial-rule pt-6">
      {!confirming ? (
        <Button
          className="min-h-11 border border-red-700 bg-transparent text-red-800 hover:bg-red-50"
          type="button"
          disabled={disabled || isDeleting}
          onClick={() => setConfirming(true)}
        >
          {m.admin_delete_project()}
        </Button>
      ) : (
        <div
          className="grid max-w-2xl gap-4"
          role="group"
          aria-labelledby="delete-project-prompt"
          aria-describedby="delete-project-warning"
        >
          <h3 className="m-0 text-lg" id="delete-project-prompt">
            {m.admin_delete_prompt()}
          </h3>
          <p className="m-0" id="delete-project-warning">
            {m.admin_delete_warning()}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              className="min-h-11 bg-red-800 text-white hover:bg-red-900"
              type="button"
              disabled={disabled || isDeleting}
              onClick={() => void deleteProject()}
            >
              {isDeleting ? m.admin_deleting() : m.admin_delete_confirm()}
            </Button>
            <Button
              className="min-h-11 border border-editorial-rule bg-transparent text-editorial-ink hover:bg-editorial-hover"
              type="button"
              disabled={disabled || isDeleting}
              onClick={() => setConfirming(false)}
            >
              {m.admin_delete_cancel()}
            </Button>
          </div>
        </div>
      )}
      {message && (
        <p className="mt-4" role="alert">
          {message}
        </p>
      )}
    </section>
  )
}

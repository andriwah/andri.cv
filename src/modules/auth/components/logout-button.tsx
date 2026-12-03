import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'

import { Button } from '../../../components/ui/button'
import { m } from '../../../paraglide/messages.js'
import { authClient } from '../client'

export const LogoutButton = () => {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  const handleLogout = async () => {
    try {
      const result = await authClient.signOut()
      if (result.error) {
        setError(m.admin_sign_out_error())
        return
      }
      await navigate({ to: '/login' })
    } catch {
      setError(m.admin_sign_out_error())
    }
  }

  return (
    <div>
      <Button
        className="min-h-11 rounded border border-editorial-rule bg-transparent px-3 py-2 text-editorial-ink hover:bg-editorial-hover"
        onClick={() => void handleLogout()}
        type="button"
      >
        {m.admin_sign_out()}
      </Button>
      {error ? <p role="alert">{error}</p> : null}
    </div>
  )
}

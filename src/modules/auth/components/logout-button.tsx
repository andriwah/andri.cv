import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'

import { authClient } from '../client'

export const LogoutButton = () => {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  const handleLogout = async () => {
    try {
      const result = await authClient.signOut()
      if (result.error) {
        setError('Could not sign out. Try again.')
        return
      }
      await navigate({ to: '/login' })
    } catch {
      setError('Could not sign out. Try again.')
    }
  }

  return (
    <div>
      <button
        className="rounded border px-3 py-2"
        onClick={() => void handleLogout()}
        type="button"
      >
        Sign out
      </button>
      {error ? <p role="alert">{error}</p> : null}
    </div>
  )
}

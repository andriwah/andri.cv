import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'

import { Button } from '../../../components/ui/button'
import { Input } from '../../../components/ui/input'
import { Label } from '../../../components/ui/label'
import { m } from '../../../paraglide/messages.js'
import { authClient } from '../client'
import { loginSchema } from '../schemas'
import { ThemeToggle } from '../../theme/theme-toggle'

export const LoginForm = () => {
  const navigate = useNavigate()
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => setIsReady(true), [])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    setSubmissionError(null)

    const formData = new FormData(event.currentTarget)
    const parsed = loginSchema.safeParse({
      email: formData.get('email'),
      password: formData.get('password'),
    })
    if (!parsed.success) {
      setSubmissionError(m.login_validation_error())
      return
    }

    try {
      const result = await authClient.signIn.email(parsed.data)
      if (result.error) {
        setSubmissionError(m.login_credentials_error())
        return
      }
      await navigate({ to: '/admin' })
    } catch {
      setSubmissionError(m.login_unavailable_error())
    }
  }

  return (
    <main className="mx-auto mt-20 w-full max-w-sm px-6">
      <div className="mb-8 flex justify-end">
        <ThemeToggle />
      </div>
      <h1 className="mb-2 text-3xl font-semibold">{m.login_heading()}</h1>
      <p className="mb-8 text-sm text-editorial-muted">{m.login_description()}</p>
      <form
        action="/login"
        className="grid gap-5"
        method="post"
        onSubmit={(event) => void handleSubmit(event)}
      >
        <div className="grid gap-1">
          <Label htmlFor="email">{m.login_email()}</Label>
          <Input autoComplete="username" id="email" name="email" type="email" />
        </div>
        <div className="grid gap-1">
          <Label htmlFor="password">{m.login_password()}</Label>
          <Input autoComplete="current-password" id="password" name="password" type="password" />
        </div>
        {submissionError ? (
          <p role="alert" className="text-sm text-editorial-error-strong">
            {submissionError}
          </p>
        ) : null}
        <Button
          className="min-h-11 rounded bg-editorial-ink px-4 text-editorial-paper hover:bg-editorial-ink-soft"
          disabled={!isReady}
          type="submit"
        >
          {m.login_submit()}
        </Button>
      </form>
    </main>
  )
}

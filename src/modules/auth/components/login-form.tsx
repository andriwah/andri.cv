import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'

import { authClient } from '../client'
import { loginSchema } from '../schemas'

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
      setSubmissionError('Check your email and password, then try again.')
      return
    }

    try {
      const result = await authClient.signIn.email(parsed.data)
      if (result.error) {
        setSubmissionError('Email or password is incorrect.')
        return
      }
      await navigate({ to: '/admin' })
    } catch {
      setSubmissionError('Sign in is unavailable. Try again shortly.')
    }
  }

  return (
    <main className="mx-auto mt-20 w-full max-w-sm px-6">
      <h1 className="mb-2 text-3xl font-semibold">Owner sign in</h1>
      <p className="mb-8 text-sm text-gray-600">Sign in to manage this portfolio.</p>
      <form
        action="/login"
        className="grid gap-5"
        method="post"
        onSubmit={(event) => void handleSubmit(event)}
      >
        <label className="grid gap-1" htmlFor="email">
          <span>Email</span>
          <input
            autoComplete="username"
            className="rounded border border-gray-400 px-3 py-2"
            id="email"
            name="email"
            type="email"
          />
        </label>
        <label className="grid gap-1" htmlFor="password">
          <span>Password</span>
          <input
            autoComplete="current-password"
            className="rounded border border-gray-400 px-3 py-2"
            id="password"
            name="password"
            type="password"
          />
        </label>
        {submissionError ? (
          <p role="alert" className="text-sm text-red-700">
            {submissionError}
          </p>
        ) : null}
        <button
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
          disabled={!isReady}
          type="submit"
        >
          Sign in
        </button>
      </form>
    </main>
  )
}

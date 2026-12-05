import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

import { Button } from '../../components/ui/button'
import { m } from '../../paraglide/messages.js'

type Theme = 'light' | 'dark'

const storageKey = 'andri-portfolio-theme'

const readStoredTheme = (): Theme | null => {
  try {
    const value = window.localStorage.getItem(storageKey)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

const readSystemTheme = (): Theme =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

const applyTheme = (theme: Theme) => {
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

export const ThemeToggle = ({ locale }: { locale?: 'id' | 'en' } = {}) => {
  const [theme, setTheme] = useState<Theme | null>(null)

  useEffect(() => {
    const storedTheme = readStoredTheme()
    const initialTheme = storedTheme ?? readSystemTheme()
    setTheme(initialTheme)
    applyTheme(initialTheme)

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const syncSystemPreference = () => {
      if (readStoredTheme() !== null) return
      const systemTheme = readSystemTheme()
      setTheme(systemTheme)
      applyTheme(systemTheme)
    }
    media.addEventListener('change', syncSystemPreference)
    return () => media.removeEventListener('change', syncSystemPreference)
  }, [])

  const toggleTheme = () => {
    const currentTheme = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark'
    try {
      window.localStorage.setItem(storageKey, nextTheme)
    } catch {
      // The theme still applies for this page when storage is unavailable.
    }
    setTheme(nextTheme)
    applyTheme(nextTheme)
  }

  return (
    <Button
      className="min-h-11 min-w-11 rounded-full border-editorial-rule bg-transparent text-editorial-ink hover:bg-editorial-hover"
      variant="outline"
      size="icon"
      type="button"
      aria-label={m.theme_toggle({}, { locale })}
      aria-pressed={theme === 'dark'}
      onClick={toggleTheme}
    >
      {theme === 'dark' ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
      <span className="sr-only">
        {theme === 'dark' ? m.theme_dark({}, { locale }) : m.theme_light({}, { locale })}
      </span>
    </Button>
  )
}

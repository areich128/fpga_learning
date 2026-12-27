import { useEffect, useState } from 'react'

const KEY = 'fpga-academy:theme'

function initialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Storage is blocked; fall back to the system setting.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeToggle() {
  const [theme, setTheme] = useState(initialTheme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const other = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={() => {
        setTheme(other)
        try {
          localStorage.setItem(KEY, other)
        } catch {
          // The choice still applies until the page closes.
        }
      }}
    >
      Use {other} theme
    </button>
  )
}

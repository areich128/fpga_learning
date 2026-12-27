import { useEffect, useRef, useState } from 'react'
import { HomePage } from './components/HomePage'
import { LessonPage } from './components/LessonPage'
import { ProgressPage } from './components/ProgressPage'
import { Sidebar } from './components/Sidebar'
import { ThemeToggle } from './components/ThemeToggle'
import { useProgress } from './progressStore'
import { parseRoute, useHash } from './router'

export function App() {
  const hash = useHash()
  const route = parseRoute(hash)
  const { problem } = useProgress()
  const [menuOpen, setMenuOpen] = useState(false)
  const main = useRef<HTMLElement>(null)
  const shownHash = useRef(hash)

  useEffect(() => {
    const heading = main.current?.querySelector('h1')
    document.title = `${heading?.textContent} · FPGA Engineering Academy`
    // After navigation, start at the top and tell assistive technology about the new page.
    if (shownHash.current === hash) return
    shownHash.current = hash
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [hash])

  return (
    <>
      <button type="button" className="skip" onClick={() => main.current?.focus()}>
        Skip to content
      </button>
      <header className="site-header">
        <button
          type="button"
          className="menu-button"
          aria-expanded={menuOpen}
          aria-controls="sidebar"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          Contents
        </button>
        <a className="site-title" href="#/">
          FPGA Engineering Academy
        </a>
        <ThemeToggle />
      </header>
      <div className="layout">
        <Sidebar route={route} open={menuOpen} onNavigate={() => setMenuOpen(false)} />
        <main ref={main} tabIndex={-1}>
          {problem && (
            <p role="alert" className="callout">
              {problem}
            </p>
          )}
          {route.page === 'home' && <HomePage />}
          {route.page === 'progress' && <ProgressPage />}
          {route.page === 'lesson' && <LessonPage key={route.id} id={route.id} />}
          {route.page === 'missing' && (
            <>
              <h1>Page not found</h1>
              <p>
                <a href="#/">Go to the course overview</a>
              </p>
            </>
          )}
        </main>
      </div>
    </>
  )
}

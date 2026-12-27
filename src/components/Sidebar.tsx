import { modules } from '../curriculum'
import { lessonContent } from '../lessons'
import { lessonStatus } from '../progress'
import { useProgress } from '../progressStore'
import { lessonHref, type Route } from '../router'

const marks = { 'Not started': '○', 'In progress': '◐', Complete: '✓' }

export function Sidebar({ route, open, onNavigate }: { route: Route; open: boolean; onNavigate: () => void }) {
  const { progress } = useProgress()
  return (
    <nav id="sidebar" aria-label="Course contents" className={open ? 'sidebar open' : 'sidebar'}>
      <ul className="modules">
        {modules.map((m) => (
          <li key={m.number}>
            <span className="module-title">{m.number > 0 ? `${m.number}. ${m.title}` : m.title}</span>
            {m.lessons.length === 0 && <span className="tag">Planned</span>}
            <ul>
              {m.lessons.map((l) => {
                const status = lessonStatus(progress, l.id)
                return (
                  <li key={l.id}>
                    {lessonContent.has(l.id) ? (
                      <a
                        href={lessonHref(l.id)}
                        aria-current={route.page === 'lesson' && route.id === l.id ? 'page' : undefined}
                        onClick={onNavigate}
                      >
                        <span aria-hidden="true">{marks[status]} </span>
                        {l.id} {l.title}
                        <span className="tag">{status}</span>
                      </a>
                    ) : (
                      <span className="planned">
                        {l.id} {l.title}
                        <span className="tag">Planned</span>
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ul>
      <a
        href="#/progress"
        aria-current={route.page === 'progress' ? 'page' : undefined}
        onClick={onNavigate}
      >
        Your progress and data
      </a>
    </nav>
  )
}

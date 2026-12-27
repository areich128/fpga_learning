import { Children, isValidElement, useState, type ReactNode } from 'react'

export const Hint = ({ children }: { children: ReactNode }) => <>{children}</>

/** Shows its <Hint> children one at a time. */
export function Hints({ children }: { children: ReactNode }) {
  const hints = Children.toArray(children).filter(isValidElement)
  const [shown, setShown] = useState(0)
  return (
    <div className="panel" role="group" aria-label="Hints">
      <ol aria-live="polite">
        {hints.slice(0, shown).map((hint, i) => (
          <li key={i}>{hint}</li>
        ))}
      </ol>
      <button type="button" disabled={shown === hints.length} onClick={() => setShown(shown + 1)}>
        {shown === hints.length ? 'All hints shown' : `Show hint ${shown + 1} of ${hints.length}`}
      </button>
    </div>
  )
}

export function Solution({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="panel" role="group" aria-label="Solution">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Hide solution' : 'Show solution'}
      </button>
      {!open && <span className="meta"> Try it yourself first.</span>}
      {open && <div>{children}</div>}
    </div>
  )
}

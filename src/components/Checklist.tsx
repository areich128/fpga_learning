import type { ReactNode } from 'react'
import { useEntries } from '../useEntry'

interface Props {
  /** Permanent, and unique within the lesson. */
  id: string
  title: string
  items: { id: string; text: ReactNode }[]
}

export function Checklist({ id, title, items }: Props) {
  const saved = useEntries(id)
  const done = items.filter((i) => saved.get(i.id) === true).length
  return (
    <fieldset className="panel">
      <legend>{title}</legend>
      {items.map((i) => (
        <label key={i.id} className="option">
          <input
            type="checkbox"
            checked={saved.get(i.id) === true}
            onChange={(e) => saved.set(i.id, e.target.checked || undefined)}
          />{' '}
          {i.text}
        </label>
      ))}
      <p className="meta">
        {done} of {items.length} done
      </p>
    </fieldset>
  )
}

import { useState, type ReactNode } from 'react'
import { useEntries } from '../useEntry'

interface Props {
  /** Permanent, and unique within the lesson. */
  id: string
  prompts: { id: string; label: ReactNode; unit?: string }[]
  /** The worked comparison, available once every prompt has an answer. */
  children: ReactNode
}

export function PredictionWorksheet({ id, prompts, children }: Props) {
  const saved = useEntries(id)
  const [compared, setCompared] = useState(false)
  const value = (item: string) => String(saved.get(item) ?? '')
  const ready = prompts.every((p) => value(p.id).trim() !== '')

  return (
    <div className="panel" role="group" aria-label="Prediction worksheet">
      <p className="panel-title">Predict first</p>
      {prompts.map((p) => (
        <p key={p.id}>
          <label>
            {p.label}
            <br />
            <input
              type="text"
              value={value(p.id)}
              onChange={(e) => saved.set(p.id, e.target.value || undefined)}
            />
            {p.unit && ` ${p.unit}`}
          </label>
        </p>
      ))}
      <button type="button" disabled={!ready} aria-expanded={compared && ready} onClick={() => setCompared(!compared)}>
        {compared && ready ? 'Hide comparison' : 'Compare with the worked answer'}
      </button>
      {!ready && <p className="meta">Write a prediction for every question to unlock the comparison.</p>}
      {compared && ready && <div>{children}</div>}
    </div>
  )
}

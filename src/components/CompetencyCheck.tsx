import { useId, type ReactNode } from 'react'
import { useEntries } from '../useEntry'

const levels = ['Not yet', 'With notes', 'Unaided']

interface Props {
  /** Permanent, and unique within the lesson. */
  id: string
  skills: { id: string; text: ReactNode }[]
}

export function CompetencyCheck({ id, skills }: Props) {
  const saved = useEntries(id)
  const name = useId()
  return (
    <section className="panel" aria-label="Competency check">
      <p className="panel-title">Can you do this?</p>
      <p className="meta">Your own judgment, saved for you. The course does not check it.</p>
      {skills.map((s) => (
        <fieldset key={s.id}>
          <legend>{s.text}</legend>
          {levels.map((level) => (
            <label key={level} className="inline-option">
              <input
                type="radio"
                name={`${name}-${s.id}`}
                checked={saved.get(s.id) === level}
                onChange={() => saved.set(s.id, level)}
              />{' '}
              {level}
            </label>
          ))}
        </fieldset>
      ))}
    </section>
  )
}

import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { checkQuiz, grade } from '../models/quiz'

export interface QuizOption {
  text: ReactNode
  correct?: boolean
  /** Why this choice is right or wrong. Shown only if it was chosen; must not name the right answer. */
  feedback: ReactNode
}

interface Props {
  question: ReactNode
  options: QuizOption[]
  /** Allow more than one choice. */
  multiple?: boolean
  /** Shown once the answer is correct. */
  children?: ReactNode
}

export function Quiz({ question, options, multiple = false, children }: Props) {
  checkQuiz(options, multiple)
  const name = useId()
  const [chosen, setChosen] = useState<number[]>([])
  const [submitted, setSubmitted] = useState(false)
  const result = grade(options, chosen)

  function choose(i: number) {
    setSubmitted(false)
    if (!multiple) setChosen([i])
    else setChosen(chosen.includes(i) ? chosen.filter((c) => c !== i) : [...chosen, i])
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <form className="panel" onSubmit={submit}>
      <fieldset>
        <legend>{question}</legend>
        {multiple && <p className="meta">Select all that apply.</p>}
        {options.map((o, i) => (
          <label key={i} className="option">
            <input
              type={multiple ? 'checkbox' : 'radio'}
              name={name}
              checked={chosen.includes(i)}
              onChange={() => choose(i)}
            />{' '}
            {o.text}
          </label>
        ))}
      </fieldset>
      <button type="submit" disabled={chosen.length === 0}>
        Check answer
      </button>
      <div role="status">
        {submitted && (
          <>
            <p className={result.correct ? 'good' : 'warn'}>
              <strong>
                {result.correct
                  ? '✓ Correct.'
                  : result.incomplete
                    ? '✗ Not complete. What you chose is right, but something is missing.'
                    : '✗ Not correct. Change your answer and check again.'}
              </strong>
            </p>
            <ul>
              {options.map(
                (o, i) =>
                  chosen.includes(i) && (
                    <li key={i}>
                      {o.text}: {o.feedback}
                    </li>
                  ),
              )}
            </ul>
            {result.correct && children}
          </>
        )}
      </div>
    </form>
  )
}

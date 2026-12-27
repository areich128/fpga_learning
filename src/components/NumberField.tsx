import { useId } from 'react'
import { parseNumber, type Limits } from '../models/number'

interface Props extends Limits {
  label: string
  /** Text as typed, so that invalid input can be shown and corrected. */
  value: string
  onChange: (text: string) => void
}

export function NumberField({ label, value, onChange, ...limits }: Props) {
  const error = useId()
  const invalid = parseNumber(value, limits) === undefined
  return (
    <div className="number-field">
      <label>
        {label}
        <input
          type="text"
          inputMode="decimal"
          value={value}
          aria-invalid={invalid}
          aria-describedby={invalid ? error : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
      {invalid && (
        <p id={error} className="warn">
          ✗ Enter a {limits.decimals ? 'number' : 'whole number'} from {limits.min.toLocaleString('en-US')} to{' '}
          {limits.max.toLocaleString('en-US')}
          {limits.decimals ? ', with at most one decimal place' : ''}.
        </p>
      )}
    </div>
  )
}

import type { Bit } from '../models/clock'

/** A labeled one-bit input. */
export function BitBox({ name, value, onChange }: { name: string; value: Bit; onChange: (value: Bit) => void }) {
  return (
    <label className="inline-option">
      <input type="checkbox" checked={value === 1} onChange={(e) => onChange(e.target.checked ? 1 : 0)} /> {name} ={' '}
      {value}
    </label>
  )
}

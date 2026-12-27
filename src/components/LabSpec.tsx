import type { ReactNode } from 'react'

const fields = {
  interfaces: 'Interfaces',
  inputs: 'Input assumptions',
  clockReset: 'Clock and reset',
  widths: 'Numerical widths',
  latency: 'Latency and initiation interval',
  verification: 'Verification',
  deliverables: 'Deliverables',
}

/** All seven items are required. Write "Not applicable" and the reason where one does not apply. */
export function LabSpec(props: Record<keyof typeof fields, ReactNode>) {
  const names = Object.keys(fields) as (keyof typeof fields)[]
  const missing = names.filter((n) => !props[n])
  if (missing.length > 0) throw new Error(`Lab specification is missing: ${missing.join(', ')}`)
  return (
    <section className="panel" aria-label="Lab requirements">
      <p className="panel-title">Lab requirements</p>
      <dl>
        {names.map((n) => (
          <div key={n}>
            <dt>{fields[n]}</dt>
            <dd>{props[n]}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

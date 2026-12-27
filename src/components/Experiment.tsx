import type { ReactNode } from 'react'

/** Frames an interactive model and says what kind of evidence it gives. */
export function Experiment({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel" aria-label={`Experiment: ${title}`}>
      <p className="panel-title">Experiment: {title}</p>
      <p className="meta">Conceptual model in JavaScript. No HDL is being simulated, synthesized or timed.</p>
      {children}
    </section>
  )
}

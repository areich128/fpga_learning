import type { ReactNode } from 'react'

const titles = { note: 'Note', mistake: 'Common mistake', assumption: 'Model assumptions' }

export function Callout({ kind = 'note', children }: { kind?: keyof typeof titles; children: ReactNode }) {
  return (
    <aside className={`callout ${kind}`}>
      <strong className="callout-title">{titles[kind]}</strong>
      {children}
    </aside>
  )
}

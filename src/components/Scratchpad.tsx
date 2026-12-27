import { downloadText } from '../download'
import { useEntries } from '../useEntry'
import { CopyButton } from './CopyButton'

interface Props {
  /** Permanent, and unique within the lesson. */
  id: string
  label: string
  /** File name used for downloads. */
  name: string
  starter?: string
}

export function Scratchpad({ id, label, name, starter = '' }: Props) {
  const saved = useEntries(id)
  const text = String(saved.get('text') ?? starter)
  return (
    <section className="panel" aria-label={label}>
      <label>
        {label}
        <textarea rows={8} spellCheck={false} value={text} onChange={(e) => saved.set('text', e.target.value)} />
      </label>
      <p className="meta">
        This is a text editor only. It does not compile, simulate or check your code. To run it, use a local simulator
        or <a href="https://www.edaplayground.com/">EDA Playground</a>.
      </p>
      <div className="buttons">
        <CopyButton text={() => text} />
        <button type="button" onClick={() => downloadText(name, text)}>
          Download
        </button>
        <button type="button" disabled={text === starter} onClick={() => saved.set('text', undefined)}>
          Discard my edits
        </button>
      </div>
    </section>
  )
}

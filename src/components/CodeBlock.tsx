import { createContext, useContext, useRef, type ComponentProps, type ReactNode } from 'react'
import { downloadText } from '../download'
import { CopyButton } from './CopyButton'

const FileName = createContext('')

/** Wrap one fenced code block to name it and offer a download. */
export const CodeFile = ({ name, children }: { name: string; children: ReactNode }) => (
  <FileName.Provider value={name}>{children}</FileName.Provider>
)

/** Used for every fenced code block. */
export function CodeBlock(props: ComponentProps<'pre'>) {
  const name = useContext(FileName)
  const pre = useRef<HTMLPreElement>(null)
  const text = () => pre.current?.textContent ?? ''
  return (
    <div className="code">
      <div className="code-bar">
        {name && <code>{name}</code>}
        <CopyButton text={text} />
        {name && (
          <button type="button" onClick={() => downloadText(name, text())}>
            Download
          </button>
        )}
      </div>
      <pre ref={pre} tabIndex={0} {...props} />
    </div>
  )
}

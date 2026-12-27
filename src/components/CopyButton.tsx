import { useState } from 'react'

export function CopyButton({ text }: { text: () => string }) {
  const [result, setResult] = useState('')
  return (
    <>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text())
            setResult('Copied')
          } catch {
            setResult('Could not copy. Select the text instead.')
          }
        }}
      >
        Copy
      </button>
      <span role="status">{result}</span>
    </>
  )
}

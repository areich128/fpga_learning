import { useState } from 'react'
import { availableLessons } from '../lessons'
import { downloadText } from '../download'
import { emptyProgress, lessonStatus, parseProgress } from '../progress'
import { updateProgress, useProgress } from '../progressStore'

export function ProgressPage() {
  const { progress } = useProgress()
  const [message, setMessage] = useState('')
  const [confirming, setConfirming] = useState(false)

  async function importFile(input: HTMLInputElement) {
    const file = input.files?.[0]
    if (!file) return
    try {
      const imported = parseProgress(await file.text())
      updateProgress(() => imported)
      setMessage('Progress imported. It replaced what was saved in this browser.')
    } catch (e) {
      setMessage(`Nothing was changed. ${(e as Error).message}`)
    }
    input.value = '' // Allow the same file to be chosen again.
  }

  return (
    <>
      <h1>Your progress and data</h1>
      <ul>
        {availableLessons.map((l) => (
          <li key={l.id}>
            {l.id} {l.title}: {lessonStatus(progress, l.id)}
          </li>
        ))}
      </ul>

      <h2>Where your work is kept</h2>
      <p>
        Your progress and answers are saved only in this browser, on this device. They are not sent anywhere. They do
        not follow you to another browser or computer, and they are lost if you clear this site’s data or use a private
        window. Export a copy if you want to keep it.
      </p>

      <h2>Back up or move</h2>
      <p>
        <button
          type="button"
          onClick={() => downloadText('fpga-academy-progress.json', JSON.stringify(progress, null, 2))}
        >
          Export progress
        </button>
      </p>
      <p>
        <label>
          Import progress (replaces what is saved here){' '}
          <input type="file" accept=".json,application/json" onChange={(e) => importFile(e.target)} />
        </label>
      </p>

      <h2>Start over</h2>
      {confirming ? (
        <p>
          This deletes all saved progress and answers in this browser.{' '}
          <button
            type="button"
            autoFocus
            onClick={() => {
              updateProgress(() => emptyProgress)
              setConfirming(false)
              setMessage('Progress deleted.')
            }}
          >
            Delete everything
          </button>{' '}
          <button type="button" onClick={() => setConfirming(false)}>
            Cancel
          </button>
        </p>
      ) : (
        <p>
          <button type="button" onClick={() => setConfirming(true)}>
            Reset progress…
          </button>
        </p>
      )}
      <p role="status">{message}</p>
    </>
  )
}

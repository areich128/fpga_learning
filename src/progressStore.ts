import { useSyncExternalStore } from 'react'
import { emptyProgress, parseProgress, type Progress } from './progress'

const KEY = 'fpga-academy:progress'

interface State {
  progress: Progress
  /** Set when saving or loading failed, so the learner can be told. */
  problem?: string
}

function load(): State {
  let saved: string | null
  try {
    saved = localStorage.getItem(KEY)
  } catch {
    return { progress: emptyProgress, problem: 'This browser is blocking storage, so progress will not be saved.' }
  }
  if (saved === null) return { progress: emptyProgress }
  try {
    return { progress: parseProgress(saved) }
  } catch {
    try {
      localStorage.setItem(`${KEY}:unreadable`, saved)
    } catch {
      // Nothing more can be done; the message below still tells the learner.
    }
    return { progress: emptyProgress, problem: 'Saved progress could not be read, so the course is starting fresh.' }
  }
}

let state = load()
const listeners = new Set<() => void>()

function setState(next: State) {
  state = next
  listeners.forEach((notify) => notify())
}

// Keep other open tabs in step, so one tab does not overwrite another's work.
window.addEventListener('storage', (e) => {
  if (e.key === KEY || e.key === null) setState(load())
})

export function updateProgress(change: (p: Progress) => Progress) {
  const progress = change(state.progress)
  try {
    localStorage.setItem(KEY, JSON.stringify(progress))
    setState({ progress })
  } catch {
    setState({ progress, problem: 'This browser could not save your progress. Export it before closing the page.' })
  }
}

export function useProgress(): State {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    () => state,
  )
}

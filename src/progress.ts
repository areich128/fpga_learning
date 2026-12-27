export type Entry = string | boolean

export interface Progress {
  version: 1
  /** IDs of lessons the learner marked complete. */
  completed: string[]
  /** Saved answers and ticked items, keyed `<lesson id>/<item>`. */
  entries: Record<string, Entry>
}

export type LessonStatus = 'Not started' | 'In progress' | 'Complete'

export const emptyProgress: Progress = { version: 1, completed: [], entries: {} }

/** Reads saved or imported JSON. Throws an Error with a readable message if it is not valid. */
export function parseProgress(text: string): Progress {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('This is not a JSON file.')
  }
  const { version, completed, entries } = (data ?? {}) as Partial<Progress>
  if (version !== 1) throw new Error('This is not a version 1 progress file from this course.')
  if (!Array.isArray(completed) || !completed.every((id) => typeof id === 'string')) {
    throw new Error('The list of completed lessons is damaged.')
  }
  if (
    typeof entries !== 'object' ||
    entries === null ||
    Array.isArray(entries) ||
    !Object.values(entries).every((v) => typeof v === 'string' || typeof v === 'boolean')
  ) {
    throw new Error('The saved answers are damaged.')
  }
  return { version, completed: [...new Set(completed)], entries: { ...entries } }
}

/** Saves an entry. An empty string or `false` removes it, so clearing an answer leaves no trace. */
export function withEntry(p: Progress, key: string, value: Entry): Progress {
  const entries = { ...p.entries }
  if (value) entries[key] = value
  else delete entries[key]
  return { ...p, entries }
}

export function withCompleted(p: Progress, id: string, done: boolean): Progress {
  const others = p.completed.filter((c) => c !== id)
  return { ...p, completed: done ? [...others, id] : others }
}

export function lessonStatus(p: Progress, id: string): LessonStatus {
  if (p.completed.includes(id)) return 'Complete'
  return Object.keys(p.entries).some((k) => k.startsWith(`${id}/`)) ? 'In progress' : 'Not started'
}

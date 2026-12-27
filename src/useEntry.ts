import { createContext, useContext } from 'react'
import { withEntry, type Entry } from './progress'
import { updateProgress, useProgress } from './progressStore'

/** The lesson being shown, so components save under the right lesson without being told. */
export const LessonId = createContext('')

/** Saved values belonging to one component in the current lesson. */
export function useEntries(componentId: string) {
  const prefix = `${useContext(LessonId)}/${componentId}`
  const { entries } = useProgress().progress
  return {
    get: (item: string): Entry | undefined => entries[`${prefix}/${item}`],
    set: (item: string, value: Entry | undefined) => updateProgress((p) => withEntry(p, `${prefix}/${item}`, value)),
  }
}

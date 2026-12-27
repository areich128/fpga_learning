import { useSyncExternalStore } from 'react'

export type Route = { page: 'home' } | { page: 'progress' } | { page: 'lesson'; id: string } | { page: 'missing' }

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#?\/?/, '').replace(/\/$/, '')
  if (path === '') return { page: 'home' }
  if (path === 'progress') return { page: 'progress' }
  const lesson = /^lesson\/([\d.]+)$/.exec(path)
  return lesson ? { page: 'lesson', id: lesson[1]! } : { page: 'missing' }
}

export const lessonHref = (id: string) => `#/lesson/${id}`

export function useHash(): string {
  return useSyncExternalStore(
    (notify) => {
      window.addEventListener('hashchange', notify)
      return () => window.removeEventListener('hashchange', notify)
    },
    () => window.location.hash,
  )
}

import type { MDXContent } from 'mdx/types'
import { allLessons } from './curriculum'

const files = import.meta.glob<MDXContent>('../content/*.mdx', { eager: true, import: 'default' })

export const lessonContent = new Map(
  Object.entries(files).map(([path, content]) => [path.replace(/^.*\/|\.mdx$/g, ''), content]),
)

export const availableLessons = allLessons.filter((l) => lessonContent.has(l.id))

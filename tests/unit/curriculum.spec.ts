import { readFileSync, readdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { allLessons, modules, neighbors } from '../../src/curriculum'
import { parseRoute } from '../../src/router'

test('modules and lessons match COURSE_SPEC.md', () => {
  const spec = readFileSync('COURSE_SPEC.md', 'utf8')
  for (const m of modules.slice(1)) {
    expect(spec).toContain(`## Module ${m.number}: ${m.title}\n`)
    for (const l of m.lessons) expect(spec).toContain(`| ${l.id} | ${l.title} |`)
  }
  expect(modules).toHaveLength(13)
})

test('IDs are unique and every content file has a complete lesson entry', () => {
  const ids = allLessons.map((l) => l.id)
  expect(new Set(ids).size).toBe(ids.length)
  for (const file of readdirSync('content').filter((f) => f.endsWith('.mdx'))) {
    const lesson = allLessons.find((l) => `${l.id}.mdx` === file)
    expect(lesson?.minutes, file).toBeGreaterThan(0)
    expect(lesson?.objectives?.length, file).toBeGreaterThan(0)
  }
})

test('previous and next stop at the ends', () => {
  const [a, b, c] = allLessons as [(typeof allLessons)[0], (typeof allLessons)[0], (typeof allLessons)[0]]
  expect(neighbors([a, b, c], a.id)).toEqual({ previous: undefined, next: b })
  expect(neighbors([a, b, c], b.id)).toEqual({ previous: a, next: c })
  expect(neighbors([a, b, c], c.id)).toEqual({ previous: b, next: undefined })
  expect(neighbors([a], 'none')).toEqual({})
})

test('routes', () => {
  expect(parseRoute('')).toEqual({ page: 'home' })
  expect(parseRoute('#/')).toEqual({ page: 'home' })
  expect(parseRoute('#/lesson/1.2')).toEqual({ page: 'lesson', id: '1.2' })
  expect(parseRoute('#/lesson/1.2/')).toEqual({ page: 'lesson', id: '1.2' })
  expect(parseRoute('#/progress')).toEqual({ page: 'progress' })
  expect(parseRoute('#/lesson/')).toEqual({ page: 'missing' })
  expect(parseRoute('#/nonsense')).toEqual({ page: 'missing' })
})

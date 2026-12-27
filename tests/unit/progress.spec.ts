import { expect, test } from '@playwright/test'
import { emptyProgress, lessonStatus, parseProgress, withCompleted, withEntry } from '../../src/progress'

test('status comes only from saved work and explicit completion', () => {
  expect(lessonStatus(emptyProgress, '1.1')).toBe('Not started')
  const started = withEntry(emptyProgress, '1.1/guess', '64')
  expect(lessonStatus(started, '1.1')).toBe('In progress')
  expect(lessonStatus(started, '1.10')).toBe('Not started')
  const done = withCompleted(started, '1.1', true)
  expect(lessonStatus(done, '1.1')).toBe('Complete')
  expect(lessonStatus(withCompleted(done, '1.1', false), '1.1')).toBe('In progress')
})

test('completing twice records one completion', () => {
  const once = withCompleted(emptyProgress, '1.1', true)
  expect(withCompleted(once, '1.1', true).completed).toEqual(['1.1'])
})

test('clearing an entry removes it, and the original is not changed', () => {
  const saved = withEntry(withEntry(emptyProgress, 'a/x', 'text'), 'a/y', true)
  expect(withEntry(saved, 'a/x', undefined).entries).toEqual({ 'a/y': true })
  expect(withEntry(saved, 'a/y', undefined).entries).toEqual({ 'a/x': 'text' })
  expect(withEntry(saved, 'a/x', '').entries).toEqual({ 'a/x': '', 'a/y': true })
  expect(saved.entries).toEqual({ 'a/x': 'text', 'a/y': true })
  expect(emptyProgress.entries).toEqual({})
})

test('exported progress can be read back', () => {
  const p = withCompleted(withEntry(emptyProgress, '1.1/guess', '64'), '1.1', true)
  expect(parseProgress(JSON.stringify(p))).toEqual(p)
})

for (const bad of [
  '',
  'null',
  '[]',
  '{"version":2,"completed":[],"entries":{}}',
  '{"version":1,"completed":"1.1","entries":{}}',
  '{"version":1,"completed":[1],"entries":{}}',
  '{"version":1,"completed":[],"entries":[]}',
  '{"version":1,"completed":[],"entries":null}',
  '{"version":1,"completed":[],"entries":{"a":1}}',
]) {
  test(`rejects damaged progress ${bad || '(empty)'}`, () => {
    expect(() => parseProgress(bad)).toThrow()
  })
}

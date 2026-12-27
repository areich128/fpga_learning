import { expect, test } from '@playwright/test'
import { clockEdge, registerNext, registerStart, setInputs } from '../../src/models/clock'
import { checkQuiz, grade } from '../../src/models/quiz'
import { checkSignals, runs } from '../../src/models/waveform'

test('single-choice grading', () => {
  const options = [{}, { correct: true }]
  expect(grade(options, [1])).toEqual({ correct: true, incomplete: false })
  expect(grade(options, [0])).toEqual({ correct: false, incomplete: false })
})

test('multiple-choice grading needs exactly the right set', () => {
  const options = [{ correct: true }, {}, { correct: true }]
  expect(grade(options, [2, 0])).toEqual({ correct: true, incomplete: false })
  expect(grade(options, [0])).toEqual({ correct: false, incomplete: true })
  expect(grade(options, [0, 1, 2])).toEqual({ correct: false, incomplete: false })
  expect(grade(options, [])).toEqual({ correct: false, incomplete: true })
})

test('badly written quizzes are rejected', () => {
  expect(() => checkQuiz([{}, {}], true)).toThrow()
  expect(() => checkQuiz([{ correct: true }, { correct: true }], false)).toThrow()
  expect(() => checkQuiz([{ correct: true }, { correct: true }], true)).not.toThrow()
})

test('the register follows its SystemVerilog for every input combination', () => {
  for (const rst of [0, 1] as const)
    for (const en of [0, 1] as const)
      for (let d = 0; d < 16; d++)
        for (const q of ['x', 0, 7, 15] as const) {
          const expected = rst ? 0 : en ? d : q
          expect(registerNext({ rst, en, d, q })).toEqual({ rst, en, d, q: expected })
        }
})

test('an edge samples the previous column and leaves history alone', () => {
  let columns = setInputs([registerStart], { en: 1, d: 5 })
  expect(columns).toHaveLength(1)
  expect(columns[0]!.q).toBe('x')
  columns = clockEdge(columns, registerNext)
  columns = setInputs(columns, { en: 0, d: 9 })
  columns = clockEdge(columns, registerNext)
  expect(columns.map((c) => c.q)).toEqual(['x', 5, 5])
  expect(columns.map((c) => c.d)).toEqual([5, 9, 9])
  expect(registerStart).toEqual({ rst: 0, en: 0, d: 5, q: 'x' })
})

test('registers in a chain update together', () => {
  const shift = (c: { a: number; b: number }) => ({ a: 9, b: c.a })
  expect(clockEdge([{ a: 1, b: 2 }], shift)[1]).toEqual({ a: 9, b: 1 })
})

test('equal neighbors join into runs that cover every column', () => {
  expect(runs([])).toEqual([])
  expect(runs(['x', 5, 5, 0])).toEqual([
    { start: 0, length: 1, value: 'x' },
    { start: 1, length: 2, value: 5 },
    { start: 3, length: 1, value: 0 },
  ])
})

test('bad signals are rejected', () => {
  expect(() => checkSignals([])).toThrow()
  expect(() => checkSignals([{ name: 'a', values: [] }])).toThrow()
  expect(() => checkSignals([{ name: 'a', values: [0, 1] }, { name: 'b', values: [0] }])).toThrow(/b has 1/)
  expect(() => checkSignals([{ name: 'a', values: [5] }])).toThrow(/bus/)
  expect(() => checkSignals([{ name: 'a', values: [5, 'x'], type: 'bus' }])).not.toThrow()
})

import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { clockEdge, setInputs, type Bit } from '../../src/models/clock'
import { dotCombinational, dotNext, dotStart, vectors, type Vector } from '../../src/models/dotProduct'
import { evaluate, loopLuts, problems, switchExists, usedLuts, type Connection } from '../../src/models/fabric'
import { lutAddress, lutOutput, lutPresets, presetName } from '../../src/models/lut'
import { parseNumber } from '../../src/models/number'
import { periods, pipelineNext, pipelineStart } from '../../src/models/pipeline'
import { bitsToGigabytes, throughput } from '../../src/models/throughput'

const bitsOf = (n: number, count: number) => Array.from({ length: count }, (_, i) => ((n >> i) & 1) as Bit)

test('LUT: every configuration and input combination, for 2 and 3 inputs', () => {
  for (const k of [2, 3])
    for (let config = 0; config < 2 ** 2 ** k; config++)
      for (let address = 0; address < 2 ** k; address++) {
        expect(lutAddress(bitsOf(address, k))).toBe(address)
        expect(lutOutput(bitsOf(config, 2 ** k), bitsOf(address, k))).toBe((config >> address) & 1)
      }
  expect(() => lutOutput([0, 1, 0], [0, 1])).toThrow()
})

test('LUT presets compute the functions they name', () => {
  const functions: Record<string, (a: number, b: number) => number> = {
    AND: (a, b) => a & b,
    OR: (a, b) => a | b,
    XOR: (a, b) => a ^ b,
    NOR: (a, b) => 1 - (a | b),
    'Pass A': (a) => a,
  }
  expect(Object.keys(lutPresets)).toEqual(Object.keys(functions))
  for (const [name, bits] of Object.entries(lutPresets)) {
    expect(presetName(bits)).toBe(name)
    for (const a of [0, 1] as const)
      for (const b of [0, 1] as const) expect(lutOutput(bits, [a, b]), name).toBe(functions[name]!(a, b))
  }
  expect(presetName([1, 1, 1, 1])).toBeUndefined()
})

const config = { L1: lutPresets.XOR!, L2: lutPresets.AND!, L3: lutPresets.XOR! }
const parity: Connection[] = [
  { from: 'A', to: 'L1.0' },
  { from: 'B', to: 'L1.1' },
  { from: 'L1', to: 'L3.0' },
  { from: 'C', to: 'L3.1' },
  { from: 'L3', to: 'Y' },
]

test('fabric: three-input parity from two LUTs', () => {
  expect(problems(parity)).toEqual([])
  expect(usedLuts(parity)).toEqual(['L1', 'L3'])
  for (let n = 0; n < 8; n++) {
    const [A, B, C] = bitsOf(n, 3) as [Bit, Bit, Bit]
    expect(evaluate(parity, config, { A, B, C })).toBe(A ^ B ^ C)
  }
})

test('fabric: faults are reported and give an unknown output', () => {
  const values = { A: 1, B: 1, C: 0 } as const
  const cases: [Connection[], RegExp][] = [
    [[], /Y is not connected/],
    [parity.slice(1), /L1\.0 is not connected/],
    [[...parity, { from: 'B', to: 'L1.0' }], /L1\.0 has several drivers: A and B/],
    [[...parity.slice(1), { from: 'C', to: 'L1.0' }], /no switch from C to L1\.0/],
    [[...parity.filter((c) => c.to !== 'L1.1'), { from: 'L3', to: 'L1.1' }], /loop through L1 and L3/],
  ]
  for (const [connections, message] of cases) {
    expect(problems(connections).join(' ')).toMatch(message)
    expect(evaluate(connections, config, values)).toBe('x')
  }
  expect(switchExists({ from: 'A', to: 'Y' })).toBe(false)
})

test('fabric: a fault in a LUT that Y does not use leaves Y known', () => {
  const stray: Connection[] = [...parity, { from: 'A', to: 'L2.0' }]
  expect(problems(stray)).toEqual(['L2.1 is not connected.'])
  expect(evaluate(stray, config, { A: 1, B: 0, C: 0 })).toBe(1)
})

test('fabric: loops include only the LUTs in the loop', () => {
  const loop: Connection[] = [
    { from: 'L2', to: 'L1.0' },
    { from: 'L1', to: 'L2.0' },
    { from: 'L1', to: 'L3.0' },
  ]
  expect(loopLuts(loop)).toEqual(['L1', 'L2'])
})

const job = { lanes: 16, clockMHz: 100, operations: 1000, inputBits: 32, outputBits: 32, overheadCycles: 2 }

test('throughput: the example in the specification', () => {
  const r = throughput(job)
  expect(r.inputBitsPerSecond).toBe(51.2e9)
  expect(bitsToGigabytes(r.inputBitsPerSecond)).toBe(6.4)
  expect(bitsToGigabytes(r.outputBitsPerSecond)).toBe(6.4)
  expect(r.peakOperationsPerSecond).toBe(1.6e9)
})

test('throughput: cycles round up, and overhead is separate', () => {
  for (const [operations, lanes, cycles] of [
    [1000, 16, 63],
    [16, 16, 1],
    [17, 16, 2],
    [1, 16, 1],
    [1000, 1, 1000],
  ] as const) {
    const r = throughput({ ...job, operations, lanes })
    expect(r.issueCycles).toBe(cycles)
    expect(r.totalCycles).toBe(cycles + 2)
    expect(r.limitedByLink).toBe(false)
  }
  expect(throughput(job).totalMicroseconds).toBe(0.65)
})

test('throughput: a link limits a job, and sharing it halves equal traffic', () => {
  const link = (gigabytesPerSecond: number, shared: boolean, lanes = 16) =>
    throughput({ ...job, lanes, link: { gigabytesPerSecond, shared } })
  expect(link(6.4, true).issueCycles).toBe(125)
  expect(link(6.4, true, 32).issueCycles).toBe(125) // More lanes do not help.
  expect(link(6.4, true).limitedByLink).toBe(true)
  expect(link(6.4, false).issueCycles).toBe(63) // Exactly enough each way.
  expect(link(6.4, false).limitedByLink).toBe(false)
  expect(link(6.3, false).issueCycles).toBe(64)
  expect(link(12.8, true).limitedByLink).toBe(false)
})

test('numbers outside their limits are rejected', () => {
  const limits = { min: 1, max: 64 }
  for (const bad of ['', ' ', '0', '65', '-1', '1.5', '1e1', 'abc', 'Infinity', '0x10']) {
    expect(parseNumber(bad, limits), bad).toBeUndefined()
  }
  expect(parseNumber('1', limits)).toBe(1)
  expect(parseNumber(' 64 ', limits)).toBe(64)
  expect(parseNumber('6.4', { ...limits, decimals: 1 })).toBe(6.4)
  expect(parseNumber('6.45', { ...limits, decimals: 1 })).toBeUndefined()
})

test('pipeline: fills, carries a bubble, and drains', () => {
  let columns = [pipelineStart]
  for (const inValid of [1, 0, 1, 0, 0, 0] as const) columns = clockEdge(setInputs(columns, { inValid }), pipelineNext)
  expect(columns.map((c) => c.stages)).toEqual([
    [null, null, null],
    [1, null, null],
    [null, 1, null],
    [2, null, 1],
    [null, 2, null],
    [null, null, 2],
    [null, null, null],
  ])
})

test('pipeline: reset empties every stage and accepts nothing', () => {
  let columns = [pipelineStart]
  for (let i = 0; i < 3; i++) columns = clockEdge(columns, pipelineNext)
  expect(columns[3]!.stages).toEqual([3, 2, 1])
  columns = clockEdge(setInputs(columns, { rst: 1 }), pipelineNext)
  expect(columns[4]!.stages).toEqual([null, null, null])
  columns = clockEdge(setInputs(columns, { rst: 0 }), pipelineNext)
  expect(columns[5]!.stages).toEqual([4, null, null])
})

test('pipeline: the slowest stage sets the period', () => {
  expect(periods([4, 3, 3], 0.5)).toEqual({ combinational: 10.5, pipelined: 4.5, pipelinedInputToResult: 13.5 })
  expect(periods([10, 0, 0], 0.5).pipelined).toBe(10.5)
})

test('dot product: known results and the largest value', () => {
  expect(vectors.map((v) => dotCombinational(v).y)).toEqual([20, 0, 260100, 12, 81])
  expect(260100).toBeGreaterThanOrEqual(2 ** 17)
  expect(260100).toBeLessThan(2 ** 18)
})

test('dot product: the model matches the recorded simulation of the Lab 01 RTL', () => {
  const lines = readFileSync('tests/fixtures/dot-product-trace.txt', 'utf8').trim().split(/\r?\n/).slice(1)
  expect(lines).toHaveLength(18)
  let columns = [dotStart]
  lines.forEach((line, n) => {
    const [rst, inValid, vector] = line.split(' ').slice(0, 3).map(Number)
    columns = setInputs(columns, { rst: rst as Bit, inValid: inValid as Bit, vector: vectors[vector!]! })
    const { pipe, serial } = columns[n]!
    const model = [
      [rst, inValid, vector],
      [...pipe.p, pipe.s01, pipe.s23, pipe.y, pipe.v1, pipe.v2, pipe.outValid],
      [1 - serial.busy, serial.busy, serial.y, serial.outValid],
    ]
    expect(model.map((part) => part.join(' ')).join(' | '), `after edge ${n}`).toBe(line)
    columns = clockEdge(columns, dotNext)
  })
})

test('dot product: all architectures agree over a long mixed stream', () => {
  let state = 1
  const random = (limit: number) => (state = (state * 48271) % 2147483647) % limit
  const vector = (): Vector => ({
    a: Array.from({ length: 4 }, () => random(256)),
    b: Array.from({ length: 4 }, () => random(256)),
  })
  let column = dotStart
  let pipeDue: number[] = []
  let serialDue: number[] = []
  let results = 0
  for (let i = 0; i < 5000; i++) {
    column = { ...column, vector: vector(), inValid: random(3) ? 1 : 0, rst: random(40) ? 0 : 1 }
    const expected = dotCombinational(column.vector).y
    if (column.rst) {
      pipeDue = []
      serialDue = []
    } else if (column.inValid) {
      pipeDue.push(expected)
      if (!column.serial.busy) serialDue.push(expected)
    }
    column = dotNext(column)
    if (column.pipe.outValid) expect(column.pipe.y).toBe(pipeDue.shift())
    if (column.serial.outValid) expect(column.serial.y).toBe(serialDue.shift())
    results += column.serial.outValid
    expect(pipeDue.length).toBeLessThanOrEqual(2)
    expect(serialDue.length).toBeLessThanOrEqual(1)
  }
  expect(results).toBeGreaterThan(300)
})

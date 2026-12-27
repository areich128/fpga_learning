import type { Bit } from './clock'
import { lutOutput } from './lut'

export const inputs = ['A', 'B', 'C'] as const
export const luts = ['L1', 'L2', 'L3'] as const
export const sources = [...inputs, ...luts]
export type Source = (typeof sources)[number]
export type Lut = (typeof luts)[number]

/** The only switches that exist: each destination, and the sources that can reach it. */
export const routes = {
  'L1.0': ['A', 'B', 'L2'],
  'L1.1': ['B', 'C', 'L3'],
  'L2.0': ['A', 'C', 'L1'],
  'L2.1': ['B', 'C', 'L3'],
  'L3.0': ['A', 'L1', 'L2'],
  'L3.1': ['C', 'L1', 'L2'],
  Y: ['L1', 'L2', 'L3'],
} satisfies Record<string, Source[]>
export type Sink = keyof typeof routes
export const sinks = Object.keys(routes) as Sink[]

export interface Connection {
  from: Source
  to: Sink
}

export const switchExists = ({ from, to }: Connection) => (routes[to] as Source[]).includes(from)

const pins = (lut: Lut): Sink[] => [`${lut}.0`, `${lut}.1`]
const driversOf = (connections: Connection[], to: Sink) => connections.filter((c) => c.to === to).map((c) => c.from)
const isLut = (s: Source): s is Lut => (luts as readonly string[]).includes(s)

export const usedLuts = (connections: Connection[]): Lut[] =>
  luts.filter((l) => connections.some((c) => pins(l).includes(c.to) || c.from === l))

/** LUTs whose output depends on itself with no register in between. */
export function loopLuts(connections: Connection[]): Lut[] {
  const feeds = (l: Lut): Lut[] => pins(l).flatMap((p) => driversOf(connections, p)).filter(isLut)
  return luts.filter((start) => {
    const seen = new Set<Lut>()
    const queue = feeds(start)
    while (queue.length > 0) {
      const l = queue.pop()!
      if (l === start) return true
      if (!seen.has(l)) {
        seen.add(l)
        queue.push(...feeds(l))
      }
    }
    return false
  })
}

export function problems(connections: Connection[]): string[] {
  const list = connections.filter((c) => !switchExists(c)).map((c) => `There is no switch from ${c.from} to ${c.to}.`)
  for (const to of sinks) {
    const drivers = driversOf(connections, to)
    if (drivers.length > 1) list.push(`${to} has several drivers: ${drivers.join(' and ')}.`)
  }
  const loop = loopLuts(connections)
  if (loop.length > 0) list.push(`Combinational loop through ${loop.join(' and ')}.`)
  for (const lut of usedLuts(connections)) {
    for (const pin of pins(lut)) {
      if (driversOf(connections, pin).length === 0) list.push(`${pin} is not connected.`)
    }
  }
  if (driversOf(connections, 'Y').length === 0) list.push('Y is not connected.')
  return list
}

/** The value of Y, or 'x' if anything it depends on is unconnected, multiply driven or in a loop. */
export function evaluate(connections: Connection[], config: Record<Lut, Bit[]>, values: Record<string, Bit>): Bit | 'x' {
  const loop = loopLuts(connections)
  const at = (to: Sink): Bit | 'x' => {
    const drivers = driversOf(connections, to)
    const from = drivers[0]
    if (drivers.length !== 1 || from === undefined || !switchExists({ from, to })) return 'x'
    if (!isLut(from)) return values[from]!
    if (loop.includes(from)) return 'x'
    const [i0, i1] = pins(from).map(at)
    return i0 === 'x' || i1 === 'x' ? 'x' : lutOutput(config[from], [i0!, i1!])
  }
  return at('Y')
}

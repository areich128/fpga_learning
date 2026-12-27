import type { Bit } from './clock'

/** 'x' is unknown: a data register that nothing has been stored in. */
export type Known = number | 'x'

export interface Vector {
  a: number[]
  b: number[]
}

export const vectors: Vector[] = [
  { a: [1, 2, 3, 4], b: [4, 3, 2, 1] },
  { a: [0, 0, 0, 0], b: [0, 0, 0, 0] },
  { a: [255, 255, 255, 255], b: [255, 255, 255, 255] },
  { a: [1, 0, 1, 0], b: [5, 6, 7, 8] },
  { a: [9, 0, 0, 0], b: [9, 7, 7, 7] },
]

/** Architecture A: everything settles together, with no clock. */
export function dotCombinational({ a, b }: Vector) {
  const p = a.map((x, i) => x * b[i]!)
  const s01 = p[0]! + p[1]!
  const s23 = p[2]! + p[3]!
  return { p, s01, s23, y: s01 + s23 }
}

/** The state of dot_pipe and dot_serial from Lab 01, fed with the same inputs. */
export interface DotColumn {
  rst: Bit
  inValid: Bit
  vector: Vector
  pipe: { p: Known[]; s01: Known; s23: Known; y: Known; v1: Bit; v2: Bit; outValid: Bit }
  serial: { busy: Bit; index: number; held?: Vector; y: Known; outValid: Bit }
}

/** Just after reset, before any data has been stored. */
export const dotStart: DotColumn = {
  rst: 0,
  inValid: 1,
  vector: vectors[0]!,
  pipe: { p: ['x', 'x', 'x', 'x'], s01: 'x', s23: 'x', y: 'x', v1: 0, v2: 0, outValid: 0 },
  serial: { busy: 0, index: 0, y: 'x', outValid: 0 },
}

const add = (a: Known, b: Known): Known => (a === 'x' || b === 'x' ? 'x' : a + b)

export function dotNext(before: DotColumn): DotColumn {
  const { rst, inValid, vector, pipe } = before
  return {
    ...before,
    pipe: {
      // Data registers load at every edge. Only the valid bits are reset.
      p: dotCombinational(vector).p,
      s01: add(pipe.p[0]!, pipe.p[1]!),
      s23: add(pipe.p[2]!, pipe.p[3]!),
      y: add(pipe.s01, pipe.s23),
      v1: rst ? 0 : inValid,
      v2: rst ? 0 : pipe.v1,
      outValid: rst ? 0 : pipe.v2,
    },
    serial: serialNext(before),
  }
}

function serialNext({ rst, inValid, vector, serial }: DotColumn): DotColumn['serial'] {
  if (rst) return { ...serial, busy: 0, outValid: 0 }
  if (serial.busy) {
    const { a, b } = serial.held!
    const last = serial.index === 3
    return {
      ...serial,
      y: add(serial.y, a[serial.index]! * b[serial.index]!),
      index: (serial.index + 1) % 4,
      busy: last ? 0 : 1,
      outValid: last ? 1 : 0,
    }
  }
  if (inValid) return { busy: 1, index: 0, held: vector, y: 0, outValid: 0 }
  return { ...serial, outValid: 0 }
}

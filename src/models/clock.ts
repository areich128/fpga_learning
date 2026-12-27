/**
 * Clocked history. Column n holds the values after rising edge n; column 0 is before the first edge.
 * Edge n computes column n from the whole of column n-1, so all registers update together.
 */
export function clockEdge<C>(columns: C[], next: (before: C) => C): C[] {
  return [...columns, next(columns[columns.length - 1]!)]
}

/** Changes inputs in the current column, before the next edge samples them. */
export function setInputs<C>(columns: C[], inputs: Partial<C>): C[] {
  return [...columns.slice(0, -1), { ...columns[columns.length - 1]!, ...inputs }]
}

export type Bit = 0 | 1

export interface RegisterColumn {
  rst: Bit
  en: Bit
  d: number
  /** 'x' means unknown: the register has not been reset or loaded. */
  q: number | 'x'
}

export const registerStart: RegisterColumn = { rst: 0, en: 0, d: 5, q: 'x' }

/** if (rst) q <= 0; else if (en) q <= d; */
export function registerNext(before: RegisterColumn): RegisterColumn {
  return { ...before, q: before.rst ? 0 : before.en ? before.d : before.q }
}

export type SignalValue = number | string

export interface Signal {
  name: string
  /** One value per column, starting with column 0. Use 'x' for unknown. */
  values: SignalValue[]
  type?: 'bit' | 'bus'
}

export interface Run {
  start: number
  length: number
  value: SignalValue
}

/** Joins equal neighboring values, so a steady signal is drawn once. */
export function runs(values: SignalValue[]): Run[] {
  const result: Run[] = []
  values.forEach((value, start) => {
    const last = result[result.length - 1]
    if (last && last.value === value) last.length++
    else result.push({ start, length: 1, value })
  })
  return result
}

/** Catches authoring mistakes. */
export function checkSignals(signals: Signal[]) {
  const columns = signals[0]?.values.length ?? 0
  if (columns === 0) throw new Error('A waveform needs at least one signal with one value.')
  for (const { name, values, type } of signals) {
    if (values.length !== columns) throw new Error(`Signal ${name} has ${values.length} values, expected ${columns}.`)
    if (type !== 'bus' && !values.every((v) => v === 0 || v === 1 || v === 'x')) {
      throw new Error(`Signal ${name} has a value that is not 0, 1 or x. Set its type to 'bus'.`)
    }
  }
}

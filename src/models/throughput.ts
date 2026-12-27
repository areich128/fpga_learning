export interface ThroughputInput {
  lanes: number
  clockMHz: number
  /** Operations in the job. */
  operations: number
  /** Bits read and written per operation. */
  inputBits: number
  outputBits: number
  /** Cycles from the last issue until the last result. */
  overheadCycles: number
  /** GB/s, decimal, with at most one decimal place. A shared link carries inputs and outputs together. */
  link?: { gigabytesPerSecond: number; shared: boolean }
}

export interface ThroughputResult {
  idealIssueCycles: number
  /** After applying the link limit, if there is one. */
  issueCycles: number
  totalCycles: number
  totalMicroseconds: number
  peakOperationsPerSecond: number
  /** Over the whole job, including overhead. */
  averageOperationsPerSecond: number
  /** What the lanes need when all are busy. */
  inputBitsPerSecond: number
  outputBitsPerSecond: number
  limitedByLink: boolean
}

export const bitsToGigabytes = (bits: number) => bits / 8e9

export function throughput(i: ThroughputInput): ThroughputResult {
  const hertz = i.clockMHz * 1e6
  const idealIssueCycles = Math.ceil(i.operations / i.lanes)
  let linkCycles = 0
  if (i.link) {
    const bits = i.link.shared ? i.inputBits + i.outputBits : Math.max(i.inputBits, i.outputBits)
    // Cycles = total bits / (link bits per cycle). Kept in whole numbers so that ceil is exact.
    const tenths = Math.round(i.link.gigabytesPerSecond * 10)
    linkCycles = Math.ceil((i.operations * bits * i.clockMHz * 10) / (tenths * 8000))
  }
  const issueCycles = Math.max(idealIssueCycles, linkCycles)
  const totalCycles = issueCycles + i.overheadCycles
  return {
    idealIssueCycles,
    issueCycles,
    totalCycles,
    totalMicroseconds: totalCycles / i.clockMHz,
    peakOperationsPerSecond: i.lanes * hertz,
    averageOperationsPerSecond: (i.operations * hertz) / totalCycles,
    inputBitsPerSecond: i.lanes * hertz * i.inputBits,
    outputBitsPerSecond: i.lanes * hertz * i.outputBits,
    limitedByLink: linkCycles > idealIssueCycles,
  }
}

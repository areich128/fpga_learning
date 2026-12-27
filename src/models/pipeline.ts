import type { Bit } from './clock'

/** A numbered piece of work, or null for a bubble. A stage's valid bit is 1 when it is not null. */
export type Token = number | null

export interface PipelineColumn {
  rst: Bit
  inValid: Bit
  /** The token offered at the input. */
  token: number
  stages: [Token, Token, Token]
}

export const pipelineStart: PipelineColumn = { rst: 0, inValid: 1, token: 1, stages: [null, null, null] }

export function pipelineNext(before: PipelineColumn): PipelineColumn {
  if (before.rst) return { ...before, stages: [null, null, null] }
  const accepted = before.inValid ? before.token : null
  return {
    ...before,
    token: before.token + before.inValid,
    stages: [accepted, before.stages[0], before.stages[1]],
  }
}

/** Smallest clock periods for made-up stage delays, in the same unit as the delays. */
export function periods(delays: number[], registerOverhead: number) {
  const combinational = delays.reduce((sum, d) => sum + d, 0) + registerOverhead
  const pipelined = Math.max(...delays) + registerOverhead
  return { combinational, pipelined, pipelinedInputToResult: pipelined * delays.length }
}

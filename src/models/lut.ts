import type { Bit } from './clock'

/** The selected address. Input 0 is the least significant address bit. */
export const lutAddress = (inputs: Bit[]): number => inputs.reduce<number>((sum, bit, i) => sum + bit * 2 ** i, 0)

/** A k-input LUT stores 2^k bits, and its inputs select one. */
export function lutOutput(bits: Bit[], inputs: Bit[]): Bit {
  if (bits.length !== 2 ** inputs.length) throw new Error(`${inputs.length} inputs need ${2 ** inputs.length} bits.`)
  return bits[lutAddress(inputs)]!
}

/** Two-input functions, listed from address 0 to address 3. */
export const lutPresets: Record<string, Bit[]> = {
  AND: [0, 0, 0, 1],
  OR: [0, 1, 1, 1],
  XOR: [0, 1, 1, 0],
  NOR: [1, 0, 0, 0],
  'Pass A': [0, 1, 0, 1],
}

export const presetName = (bits: Bit[]): string | undefined =>
  Object.keys(lutPresets).find((name) => lutPresets[name]!.every((b, i) => b === bits[i]))

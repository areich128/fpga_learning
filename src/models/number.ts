export interface Limits {
  min: number
  max: number
  /** Digits allowed after the decimal point. Default 0: whole numbers only. */
  decimals?: number
}

/** Reads a typed number. Returns undefined unless it is valid and within limits. */
export function parseNumber(text: string, { min, max, decimals = 0 }: Limits): number | undefined {
  const pattern = decimals > 0 ? new RegExp(`^\\d+(\\.\\d{1,${decimals}})?$`) : /^\d+$/
  if (!pattern.test(text.trim())) return undefined
  const value = Number(text)
  return value >= min && value <= max ? value : undefined
}

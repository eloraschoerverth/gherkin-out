/** Accepts both 12.5 and 12,5. */
export function parseNumber(text: string): number | null {
  const cleaned = text.trim().replace(',', '.')
  if (!/^\d+(\.\d*)?$|^\.\d+$/.test(cleaned)) return null
  return Number(cleaned)
}

export const formatNumber = (value: number) => String(Math.round(value * 10) / 10)

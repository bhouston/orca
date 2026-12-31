/**
 * @ensures implies(typeof value !== 'string', result === null)
 * @ensures implies(typeof value === 'string', result === (value.trim() === '' ? null : value.trim()))
 */
export function extractString(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null
  }
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

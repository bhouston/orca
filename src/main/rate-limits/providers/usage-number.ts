// Usage APIs send counts as numbers or numeric strings; blank strings mean
// "not reported", not zero (Number('') === 0).
/**
 * @ensures typeof value === 'number' && Number.isFinite(value) ? result === value : true
 * @ensures typeof value === 'number' && !Number.isFinite(value) ? result === null : true
 * @ensures value === '' ? result === null : true
 * @ensures typeof value !== 'number' && typeof value !== 'string' ? result === null : true
 */
export function parseUsageNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null
  }
  if (typeof value !== 'string' || !value.trim()) {
    return null
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

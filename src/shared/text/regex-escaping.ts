/**
 * Escape literal text for RegExp construction.
 * @ensures implies(!/[.*+?^${}()|[\]\\]/.test(str), result === str)
 */
export function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** The literal text `escapeRegex` was given. */
export function unescapeRegex(str: string): string {
  return str.replace(/\\([.*+?^${}()|[\]\\])/g, '$1')
}

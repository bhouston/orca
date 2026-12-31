/**
 * decodeURIComponent that returns malformed escapes unchanged instead of throwing.
 * @ensures implies(!value.includes('%'), result === value)
 */
export function decodeURIComponentOrOriginal(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

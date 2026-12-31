import { isWhitespaceCode } from './whitespace-code'

/**
 * `value.replace(/\s+/g, ' ').trim()` in one pass, for large pasted text and per-frame callers.
 * @ensures result.length <= value.length
 * @ensures !result.startsWith(' ') && !result.endsWith(' ')
 */
export function foldWhitespace(value: string): string {
  let normalized = ''
  let pendingWhitespace = false
  /**
   * @invariant 0 <= index && index <= value.length
   * @invariant normalized.length + (pendingWhitespace ? 1 : 0) <= index
   * @invariant !normalized.startsWith(' ') && !normalized.endsWith(' ')
   * @invariant implies(pendingWhitespace, normalized.length > 0)
   * @decreases value.length - index
   */
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index)
    if (isWhitespaceCode(code)) {
      pendingWhitespace = normalized.length > 0
      continue
    }
    if (pendingWhitespace) {
      normalized += ' '
      pendingWhitespace = false
    }
    normalized += value.charAt(index)
  }
  return normalized
}

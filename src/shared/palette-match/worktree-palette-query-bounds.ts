import { isClipboardTextByteLengthOverLimit } from '../clipboard/clipboard-text'

const WORKTREE_PALETTE_QUERY_MAX_BYTES = 2 * 1024

/**
 * @requires maxBytes >= 0
 * @ensures implies(query === '', result === false)
 */
export function isWorktreePaletteQueryTooLarge(
  query: string,
  maxBytes = WORKTREE_PALETTE_QUERY_MAX_BYTES
): boolean {
  return isClipboardTextByteLengthOverLimit(query, maxBytes)
}

/**
 * Diffs hide leading/trailing-whitespace-only changes unless the user turned whitespace on.
 * @ensures diffShowWhitespace === true ? result === false : result === true
 */
export function shouldIgnoreTrimWhitespace(diffShowWhitespace: boolean | undefined): boolean {
  return diffShowWhitespace !== true
}

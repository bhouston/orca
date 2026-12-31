/** Replaces each `<!-- -->` with a space, as an HTML parser would skip it; an unclosed one runs to the end. */
// Why indexOf, not a lazy regex: many unclosed `<!--` would rescan the rest of the page each time.
/**
 * @numeric int
 * @requires text.length < 4294967295
 * @ensures !text.includes('<!--') ? result === text : true
 */
export function stripHtmlComments(text: string): string {
  const kept: string[] = []
  let from = 0
  let open = text.indexOf('<!--')
  /**
   * @invariant from >= 0 && from <= text.length && kept.length <= from
   * @invariant open === -1 || (open >= from && open <= text.length - 4)
   * @invariant implies(!text.includes('<!--'), open === -1 && from === 0 && kept.length === 0)
   * @decreases open === -1 ? 0 : text.length - from + 1
   */
  while (open !== -1) {
    kept.push(text.slice(from, open), ' ')
    const after = open + 4
    // `<!-->`, `<!--->` and `--!>` are parse errors but still close the comment.
    if (text.charAt(after) === '>') {
      from = after + 1
    } else if (text.charAt(after) === '-' && text.charAt(after + 1) === '>') {
      from = after + 2
    } else {
      let close = -1
      /**
       * @invariant dash === -1 || (dash >= after && dash <= text.length - 2)
       * @invariant close === -1
       * @decreases dash === -1 ? 0 : text.length - dash
       */
      for (let dash = text.indexOf('--', after); dash !== -1; dash = text.indexOf('--', dash + 1)) {
        if (text.charAt(dash + 2) === '>') {
          close = dash + 3
          break
        }
        if (text.charAt(dash + 2) === '!' && text.charAt(dash + 3) === '>') {
          close = dash + 4
          break
        }
      }
      if (close === -1) {
        return kept.join('')
      }
      from = close
    }
    open = text.indexOf('<!--', from)
  }
  kept.push(text.slice(from))
  return kept.join('')
}

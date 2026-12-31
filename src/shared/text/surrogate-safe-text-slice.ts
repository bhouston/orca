import { isWhitespaceCode } from './whitespace-code'

// UTF-16 slice bounds can split astral characters and leave lone surrogates rendered as U+FFFD.

/**
 * Cut to `limit` UTF-16 code units without splitting a trailing surrogate pair.
 * @numeric int
 * @ensures value.startsWith(result)
 * @ensures result.length <= Math.max(0, limit)
 * @ensures implies(value.length <= limit, result === value)
 * @ensures implies(limit > 0 && limit < value.length, result.length >= limit - 1)
 * @ensures implies(limit > 0 && limit < value.length, !(result.length >= 1 && value.charCodeAt(result.length - 1) >= 0xd800 && value.charCodeAt(result.length - 1) <= 0xdbff && value.charCodeAt(result.length) >= 0xdc00 && value.charCodeAt(result.length) <= 0xdfff))
 */
export function sliceAtCodeUnitLimit(value: string, limit: number): string {
  if (limit <= 0) {
    return ''
  }
  if (value.length <= limit) {
    return value
  }
  const end = isHighSurrogate(value.charCodeAt(limit - 1)) ? limit - 1 : limit
  return value.slice(0, end)
}

let graphemeSegmenter: Intl.Segmenter | null | undefined

function getGraphemeSegmenter(): Intl.Segmenter | null {
  if (graphemeSegmenter === undefined) {
    graphemeSegmenter =
      typeof Intl.Segmenter === 'function'
        ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
        : null
  }
  return graphemeSegmenter
}

/** Cut to at most `limit` UTF-16 code units without splitting a grapheme cluster (or surrogate pair). */
export function sliceAtGraphemeCodeUnitLimit(value: string, limit: number): string {
  if (limit <= 0) {
    return ''
  }
  if (value.length <= limit) {
    return value
  }
  const segmenter = getGraphemeSegmenter()
  if (!segmenter) {
    return sliceAtCodeUnitLimit(value, limit)
  }
  let end = 0
  // Boundaries up to `limit` depend only on earlier text and the code point at `limit` (at most 2 units),
  // so segmenting this prefix keeps cost bounded on huge inputs.
  for (const { index, segment } of segmenter.segment(value.slice(0, limit + 2))) {
    const nextEnd = index + segment.length
    if (nextEnd > limit) {
      break
    }
    end = nextEnd
  }
  // A first cluster longer than the limit (stacked combining marks) would otherwise clip to nothing.
  return end === 0 ? sliceAtCodeUnitLimit(value, limit) : value.slice(0, end)
}

/**
 * Cut from `start` without stranding a leading low surrogate from a split pair.
 * @numeric int
 * @ensures value.endsWith(result)
 * @ensures implies(start <= 0, result === value)
 * @ensures implies(start >= 0, result.length <= Math.max(0, value.length - start))
 * @ensures implies(start >= 0 && start < value.length, result.length >= value.length - start - 1)
 */
export function sliceFromCodeUnitStart(value: string, start: number): string {
  if (start <= 0) {
    return value
  }
  if (start >= value.length) {
    return ''
  }
  const from = isLowSurrogate(value.charCodeAt(start)) ? start + 1 : start
  return value.slice(from)
}

/**
 * Keep at most the last `limit` UTF-16 code units without splitting a leading surrogate pair.
 * @numeric int
 * @ensures value.endsWith(result)
 * @ensures result.length <= Math.max(0, limit)
 * @ensures implies(value.length <= limit, result === value)
 * @ensures implies(limit > 0 && limit < value.length, result.length >= limit - 1)
 */
export function sliceTailAtCodeUnitLimit(value: string, limit: number): string {
  if (limit <= 0) {
    return ''
  }
  if (value.length <= limit) {
    return value
  }
  return sliceFromCodeUnitStart(value, value.length - limit)
}

/**
 * Cut to `limit` code units, then append an ellipsis past the limit only when the text was longer.
 * @numeric int
 * @ensures implies(value.length <= limit, result === value)
 * @ensures implies(value.length > limit, result.endsWith('\u2026') && value.startsWith(result.slice(0, -1)))
 * @ensures result.length - 1 <= Math.max(0, limit)
 */
export function ellipsizeCodeUnits(value: string, limit: number): string {
  return value.length > limit ? `${sliceAtCodeUnitLimit(value, limit)}\u2026` : value
}

/**
 * @ensures implies(Number.isInteger(code), result === (code >= 0xd800 && code < 0xdc00))
 * @ensures implies(result, code >= 0xd800 && code <= 0xdbff)
 */
export function isHighSurrogate(code: number): boolean {
  return code >= 0xd800 && code <= 0xdbff
}

/**
 * @ensures implies(Number.isInteger(code), result === (code >= 0xdc00 && code < 0xe000))
 * @ensures implies(result, code >= 0xdc00 && code <= 0xdfff)
 */
export function isLowSurrogate(code: number): boolean {
  return code >= 0xdc00 && code <= 0xdfff
}

/**
 * UTF-16 width of the code point at `index`: 2 for a surrogate pair, else 1.
 * @numeric int
 * @requires index >= 0 && index < text.length
 * @ensures result === 1 || (result === 2 && index + 1 < text.length)
 */
export function codePointWidthAt(text: string, index: number): number {
  return index + 1 < text.length &&
    isHighSurrogate(text.charCodeAt(index)) &&
    isLowSurrogate(text.charCodeAt(index + 1))
    ? 2
    : 1
}

const SHORT_CLIP_INPUT = 160

/**
 * Collapse whitespace into single spaces up to `limit + 1` code units to bound output allocation on large inputs.
 * @numeric int
 * @requires limit < 9007199254740991
 * @ensures implies(value.length > 160, result.length <= Math.max(0, limit) + 1)
 */
export function collapsedPrefix(value: string, limit: number): string {
  if (value.length <= SHORT_CLIP_INPUT) {
    return value.replace(/\s+/g, ' ').trim()
  }
  let collapsed = ''
  let pendingSpace = false
  /**
   * @invariant 0 <= index && index <= value.length
   * @invariant collapsed.length <= Math.max(0, limit)
   * @invariant collapsed.length + (pendingSpace ? 1 : 0) <= index
   * @decreases value.length - index
   */
  for (let index = 0; index < value.length;) {
    if (isWhitespaceCode(value.charCodeAt(index))) {
      index++
      pendingSpace = collapsed.length > 0
      continue
    }
    if (pendingSpace) {
      collapsed += ' '
      pendingSpace = false
      if (collapsed.length > limit) {
        return collapsed
      }
    }
    collapsed += value[index++]
    if (collapsed.length > limit) {
      return collapsed
    }
  }
  return collapsed
}

/** At most `limit` code units, cut at the last word break with "…" when it doesn't fit; a single
 *  word longer than the limit is cut inside it. Whitespace is folded so it reads as one line.
 * @numeric int
 * @requires 1 <= limit && limit < 9007199254740991
 * @ensures result.length <= limit
 */
export function clipAtWord(value: string, limit: number): string {
  const line = collapsedPrefix(value, limit)
  if (line.length <= limit) {
    return line
  }
  const room = sliceAtCodeUnitLimit(line, Math.max(limit - 1, 0))
  // The room ends on a word when a space follows it; else at its last break past half the room, as an
  // earlier one would leave too little.
  const lastSpace = line.charAt(room.length) === ' ' ? room.length : room.lastIndexOf(' ')
  const cut = lastSpace > room.length / 2 ? room.slice(0, lastSpace) : room
  // Escaped: the orcad server bundle must stay ASCII.
  return `${cut.trimEnd().replace(/[\s,;:\u2013\u2014-]+$/, '')}\u2026`
}

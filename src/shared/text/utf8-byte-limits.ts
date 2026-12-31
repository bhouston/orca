export type Utf8ByteLengthMeasurement = {
  byteLength: number
  exceededLimit: boolean
}

export type Utf8TextTail = {
  text: string
  bytes: number
}

/**
 * Pair charCodeAt units explicitly: optimized V8 codePointAt can read beyond a sliced string’s trailing high surrogate, overcounting UTF-8 by one byte.
 * @numeric int
 * @requires index >= 0 && index < text.length
 * @ensures 0 <= result && result <= 0x10ffff
 * @ensures (result > 0xffff) === (index + 1 < text.length && text.charCodeAt(index) >= 0xd800 && text.charCodeAt(index) <= 0xdbff && text.charCodeAt(index + 1) >= 0xdc00 && text.charCodeAt(index + 1) <= 0xdfff)
 * @ensures implies(result <= 0xffff, result === text.charCodeAt(index))
 */
export function readUtf8CodePointAt(text: string, index: number): number {
  const leadUnit = text.charCodeAt(index)
  if (leadUnit < 0xd800 || leadUnit > 0xdbff || index + 1 >= text.length) {
    return leadUnit
  }
  const trailUnit = text.charCodeAt(index + 1)
  if (trailUnit < 0xdc00 || trailUnit > 0xdfff) {
    return leadUnit
  }
  return (leadUnit - 0xd800) * 0x400 + (trailUnit - 0xdc00) + 0x10000
}

/**
 * @ensures empty: implies(text === '', !result.exceededLimit)
 * @ensures implies(!result.exceededLimit, result.byteLength >= text.length && result.byteLength <= 3 * text.length)
 * @ensures implies(result.exceededLimit, options.stopAfterBytes !== undefined && result.byteLength > options.stopAfterBytes)
 */
export function measureUtf8ByteLength(
  text: string,
  options: { stopAfterBytes?: number } = {}
): Utf8ByteLengthMeasurement {
  const stopAfterBytes = options.stopAfterBytes
  let byteLength = 0
  /**
   * @invariant 0 <= index && index <= text.length
   * @invariant index <= byteLength && byteLength <= 3 * index
   * @invariant implies(stopAfterBytes !== undefined && Number.isFinite(stopAfterBytes), byteLength <= Math.max(0, stopAfterBytes ?? 0))
   * @decreases text.length - index
   */
  for (let index = 0; index < text.length; index += 1) {
    const codePoint = readUtf8CodePointAt(text, index)
    byteLength += getUtf8ByteLengthForCodePoint(codePoint)
    if (Number.isFinite(stopAfterBytes) && byteLength > (stopAfterBytes ?? 0)) {
      return { byteLength, exceededLimit: true }
    }
    if (codePoint > 0xffff) {
      index += 1
    }
  }
  return { byteLength, exceededLimit: false }
}

/**
 * @ensures result >= text.length && result <= 3 * text.length
 */
export function getUtf8ByteLength(text: string): number {
  const measured = measureUtf8ByteLength(text)
  return measured.byteLength
}

// encodeInto checks scrollback limits natively and stops at destination capacity; unread units mean overflow. Reuse scratch up to the cap.
const MAX_UTF8_SCRATCH_BYTES = 1024 * 1024
const utf8Encoder = new TextEncoder()
let utf8Scratch = new Uint8Array(0)

export function isUtf8ByteLengthWithinLimit(text: string, maxBytes: number): boolean {
  if (text.length === 0) {
    return true
  }
  if (text.length > maxBytes) {
    return false
  }
  // UTF-8 needs at most three bytes per UTF-16 unit, including unpaired surrogates.
  if (text.length * 3 <= maxBytes) {
    return true
  }
  if (Number.isSafeInteger(maxBytes) && maxBytes <= MAX_UTF8_SCRATCH_BYTES) {
    if (utf8Scratch.length < maxBytes) {
      utf8Scratch = new Uint8Array(maxBytes)
    }
    return utf8Encoder.encodeInto(text, utf8Scratch.subarray(0, maxBytes)).read === text.length
  }
  return !measureUtf8ByteLength(text, { stopAfterBytes: maxBytes }).exceededLimit
}

/**
 * @numeric int
 * @ensures text.endsWith(result.text)
 * @ensures result.bytes <= Math.max(0, maxBytes)
 * @ensures result.text.length <= result.bytes && result.bytes <= 3 * result.text.length
 */
export function clampUtf8TextTail(text: string, maxBytes: number): Utf8TextTail {
  if (!text || maxBytes <= 0) {
    return { text: '', bytes: 0 }
  }

  let start = text.length
  let bytes = 0
  /**
   * @invariant 0 <= start && start <= text.length
   * @invariant 0 <= bytes && bytes <= maxBytes
   * @invariant text.length - start <= bytes && bytes <= 3 * (text.length - start)
   * @invariant implies(start > 0 && start < text.length, !(text.charCodeAt(start) >= 0xdc00 && text.charCodeAt(start) <= 0xdfff && text.charCodeAt(start - 1) >= 0xd800 && text.charCodeAt(start - 1) <= 0xdbff))
   * @decreases start
   */
  while (start > 0) {
    const previous = getPreviousUtf8CodePoint(text, start)
    if (previous.bytes > maxBytes || bytes + previous.bytes > maxBytes) {
      break
    }
    bytes += previous.bytes
    start = previous.start
    if (bytes >= maxBytes) {
      break
    }
  }
  return { text: text.slice(start), bytes }
}

/**
 * @numeric int
 * @requires maxBytes <= 9007199254740000
 * @ensures text.startsWith(result)
 * @ensures result.length <= Math.max(0, maxBytes)
 */
export function clampUtf8TextPrefix(text: string, maxBytes: number): string {
  if (!text || maxBytes <= 0) {
    return ''
  }
  let bytes = 0
  let end = 0
  /**
   * @invariant 0 <= end && end <= text.length
   * @invariant end <= bytes && bytes <= maxBytes
   * @decreases text.length - end
   */
  while (end < text.length) {
    const codePoint = readUtf8CodePointAt(text, end)
    const codePointBytes = getUtf8ByteLengthForCodePoint(codePoint)
    if (bytes + codePointBytes > maxBytes) {
      break
    }
    bytes += codePointBytes
    end += codePoint > 0xffff ? 2 : 1
  }
  return end === text.length ? text : text.slice(0, end)
}

/**
 * @numeric int
 * @requires maxBytes <= 9007199254740000
 * @requires startIndex >= 0 && startIndex <= text.length
 * @ensures startIndex <= result && result <= text.length
 * @ensures implies(startIndex < text.length, result > startIndex)
 * @ensures result - startIndex <= Math.max(maxBytes, 4)
 */
export function getUtf8ChunkEndIndex(text: string, startIndex: number, maxBytes: number): number {
  let bytes = 0
  let endIndex = startIndex
  /**
   * @invariant startIndex <= endIndex && endIndex <= text.length
   * @invariant endIndex - startIndex <= bytes && bytes <= Math.max(maxBytes, 4)
   * @invariant (endIndex === startIndex) === (bytes === 0)
   * @decreases text.length - endIndex
   */
  while (endIndex < text.length) {
    const codePoint = readUtf8CodePointAt(text, endIndex)
    const codePointBytes = getUtf8ByteLengthForCodePoint(codePoint)
    if (bytes > 0 && bytes + codePointBytes > maxBytes) {
      break
    }
    bytes += codePointBytes
    endIndex += codePoint > 0xffff ? 2 : 1
  }
  return endIndex
}

/**
 * @numeric int
 * @ensures result === (codePoint < 0x80 ? 1 : codePoint < 0x800 ? 2 : codePoint < 0x10000 ? 3 : 4)
 */
export function getUtf8ByteLengthForCodePoint(codePoint: number): number {
  if (codePoint <= 0x7f) {
    return 1
  }
  if (codePoint <= 0x7ff) {
    return 2
  }
  if (codePoint <= 0xffff) {
    return 3
  }
  return 4
}

/**
 * @numeric int
 * @requires endIndex >= 1 && endIndex <= text.length
 * @requires implies(endIndex < text.length, !(text.charCodeAt(endIndex) >= 0xdc00 && text.charCodeAt(endIndex) <= 0xdfff && text.charCodeAt(endIndex - 1) >= 0xd800 && text.charCodeAt(endIndex - 1) <= 0xdbff))
 * @ensures implies(result.start > 0, !(text.charCodeAt(result.start) >= 0xdc00 && text.charCodeAt(result.start) <= 0xdfff && text.charCodeAt(result.start - 1) >= 0xd800 && text.charCodeAt(result.start - 1) <= 0xdbff))
 * @ensures 0 <= result.start && result.start < endIndex && endIndex - result.start <= 2
 * @ensures 1 <= result.bytes && result.bytes <= 4
 * @ensures endIndex - result.start <= result.bytes && result.bytes <= 3 * (endIndex - result.start)
 */
function getPreviousUtf8CodePoint(
  text: string,
  endIndex: number
): { start: number; bytes: number } {
  let start = endIndex - 1
  const codeUnit = text.charCodeAt(start)
  const isLowSurrogate = codeUnit >= 0xdc00 && codeUnit <= 0xdfff
  if (isLowSurrogate && start > 0) {
    const previous = text.charCodeAt(start - 1)
    if (previous >= 0xd800 && previous <= 0xdbff) {
      start -= 1
    }
  }
  return {
    start,
    bytes: getUtf8ByteLengthForCodePoint(readUtf8CodePointAt(text, start))
  }
}

/**
 * @ensures 0 <= result && result <= 3 && result <= buf.length
 * @ensures implies(buf.length >= 1 && buf[buf.length - 1] < 0x80, result === 0)
 * @ensures implies(buf.length >= 1 && buf[buf.length - 1] >= 0xc2 && buf[buf.length - 1] <= 0xf4, result === 1)
 */
export function countTrailingIncompleteUtf8Bytes(buf: Uint8Array): number {
  const len = buf.length
  const maxCheck = Math.min(len, 3)
  /**
   * @invariant back >= 1 && back <= maxCheck + 1
   * @invariant implies(back > 1, (buf[len - 1] & 0xc0) === 0x80)
   * @decreases maxCheck + 1 - back
   */
  for (let back = 1; back <= maxCheck; back += 1) {
    const byte = buf[len - back]
    if ((byte & 0xc0) === 0x80) {
      continue
    }
    let expected = 1
    if ((byte & 0xe0) === 0xc0) {
      expected = 2
    } else if ((byte & 0xf0) === 0xe0) {
      expected = 3
    } else if ((byte & 0xf8) === 0xf0) {
      expected = 4
    }
    return back < expected ? back : 0
  }
  return 0
}

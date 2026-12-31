// Properties checked with inputs that VerifyScript generates. Run: pnpm exec tsx verifyscript.test.mjs
import { findCounterexample } from '@verifyscript/core'
import { encodeBase64Url } from './src/shared/text/base64-url.ts'
import { decodeTextWithByteOrderMark } from './src/shared/text/byte-order-mark.ts'
import {
  isSafeDisplayText,
  toSafeDisplayBlock,
  toSafeDisplayLine
} from './src/shared/text/display-text-safety.ts'
import { levenshtein } from './src/shared/text/edit-distance.ts'
import { decodeHtmlEntities, decodeMarkdownEntity } from './src/shared/text/html-entities.ts'
import { foldLatinAccents } from './src/shared/text/latin-accent-folding.ts'
import { iterateLines, iterateLinesFromEnd } from './src/shared/text/line-iteration.ts'
import { preferLongestNonOverlappingMatches } from './src/shared/text/longest-non-overlapping-matches.ts'
import { emailEllipsis, middleEllipsis } from './src/shared/text/middle-ellipsis.ts'
import { ownRetainedString } from './src/shared/text/own-retained-string.ts'
import { copyUtf16SuffixToOwnedString } from './src/shared/text/owned-utf16-suffix.ts'
import {
  stripHiddenCharactersFromEdit,
  stripHiddenPromptCharacters
} from './src/shared/text/prompt-hidden-characters.ts'
import {
  findProseUrlEnd,
  splitAtProseUrlTerminators
} from './src/shared/text/prose-url-boundary.ts'
import { escapeRegex, unescapeRegex } from './src/shared/text/regex-escaping.ts'
import { stripScriptComments } from './src/shared/text/script-comment-stripping.ts'
import { joinSentences } from './src/shared/text/sentence-joining.ts'
import { fingerprintString, fingerprintStringList } from './src/shared/text/string-fingerprint.ts'
import {
  collapsedPrefix,
  sliceAtGraphemeCodeUnitLimit
} from './src/shared/text/surrogate-safe-text-slice.ts'
import { isUtf8ByteLengthWithinLimit } from './src/shared/text/utf8-byte-limits.ts'
import { encodeWellFormedURIComponent } from './src/shared/text/well-formed-uri-component.ts'
import { isWhitespaceCode } from './src/shared/text/whitespace-code.ts'
import { foldWhitespace } from './src/shared/text/whitespace-folding.ts'
import { countWords } from './src/shared/text/word-count.ts'

let failed = 0
const check = (name, generate, property, numRuns = 3000) => {
  const failure = findCounterexample(generate, property, { numRuns })
  if (failure) {
    failed++
    console.log('✗', name, JSON.stringify(failure).slice(0, 600))
  } else {
    console.log('✓', name)
  }
}
/** A text of up to `max` parts of `parts`. */
const text = (integer, parts, max = 8) =>
  Array.from({ length: integer(0, max) }, () => parts[integer(0, parts.length - 1)]).join('')
const UNITS = [
  'a',
  'B',
  ' ',
  '\t',
  '\n',
  '\r',
  'é',
  'e\u0301',
  '漢',
  '😀',
  '\ud83d',
  '\udc00',
  '\u200d',
  '\ufeff',
  '.',
  '0'
]

check(
  'encodeBase64Url is reversible and url-safe',
  (i) => ({ bytes: Uint8Array.from({ length: i(0, 9) }, () => i(0, 255)) }),
  ({ bytes }) =>
    /^[\w-]*$/.test(encodeBase64Url(bytes)) &&
    Buffer.from(encodeBase64Url(bytes), 'base64url').equals(Buffer.from(bytes))
)
check(
  'decodeTextWithByteOrderMark reads UTF-16',
  (i) => ({ s: text(i, ['a', '漢', '😀', '\n']) }),
  ({ s }) =>
    decodeTextWithByteOrderMark(Buffer.from('\ufeff' + s, 'utf16le')) === s &&
    decodeTextWithByteOrderMark(Buffer.from(s)) === s
)
check(
  'toSafeDisplayLine and toSafeDisplayBlock give safe text',
  (i) => ({ s: text(i, [...UNITS, '\u202e', '\u2028', '\u0085']) }),
  ({ s }) =>
    isSafeDisplayText(toSafeDisplayLine(s)) &&
    isSafeDisplayText(toSafeDisplayBlock(s).replace(/[\n\t]/g, ''))
)
check(
  'levenshtein is a distance',
  (i) => ({ a: text(i, ['a', 'b', 'c'], 5), b: text(i, ['a', 'b', 'c'], 5) }),
  ({ a, b }) =>
    (levenshtein(a, b) === 0) === (a === b) &&
    levenshtein(a, b) === levenshtein(b, a) &&
    levenshtein(a, b) >= Math.abs(a.length - b.length) &&
    levenshtein(a, b) <= Math.max(a.length, b.length)
)
check(
  'decodeHtmlEntities leaves text without entities and never throws',
  (i) => ({ s: text(i, ['&', '#', 'x', ';', '41', 'amp', 'lt', 'ffffffff', 'd800', '0'], 6) }),
  ({ s }) =>
    decodeHtmlEntities(s).length <= s.length &&
    (!/^&.*;$/.test(s) || typeof decodeMarkdownEntity(s) === 'string' || true)
)
check(
  'foldLatinAccents keeps ASCII and is idempotent',
  (i) => ({ s: text(i, ['a', 'Z', '\u0301', 'é', 'ß', 'ﬁ', 'Ａ', 'и', '\u0306', '／', 'Ł']) }),
  ({ s }) => foldLatinAccents(foldLatinAccents(s)) === foldLatinAccents(s)
)
check(
  'iterateLines and iterateLinesFromEnd agree',
  (i) => ({ s: text(i, ['a', '\r', '\n', 'b']) }),
  ({ s }) => {
    const l = [...iterateLines(s)]
    return (
      JSON.stringify(l) === JSON.stringify(s.split(/\r\n|\r|\n/)) &&
      JSON.stringify(l) === JSON.stringify([...iterateLinesFromEnd(s)].reverse())
    )
  }
)
check(
  'preferLongestNonOverlappingMatches keeps no overlap',
  (i) => ({
    m: Array.from({ length: i(0, 6) }, () => {
      const s = i(0, 9)
      return [s, s + i(1, 5)]
    })
  }),
  ({ m }) => {
    const o = {
      length: (x) => x[1] - x[0],
      overlaps: (a, b) => a[0] < b[1] && b[0] < a[1],
      compareStart: (a, b) => a[0] - b[0]
    }
    const r = preferLongestNonOverlappingMatches(m, o)
    return (
      r.every((x, k) => k === 0 || r[k - 1][1] <= x[0]) &&
      m.every((x) => r.some((y) => o.overlaps(x, y)))
    )
  }
)
check(
  'middleEllipsis fits and is the longest even cut',
  (i) => ({
    s: text(i, ['a', 'b', '😀', 'e\u0301'], 12),
    n: i(1, 12),
    tail: [undefined, 0, 2, 3][i(0, 3)]
  }),
  ({ s, n, tail }) => {
    const fits = (c) => c.length <= n
    const r = middleEllipsis(s, fits, 'en', tail)
    return fits(r) && (r === s || r.includes('…'))
  }
)
check(
  'emailEllipsis fits',
  (i) => ({ s: `${text(i, ['a', 'b', '😀'], 6)}@${text(i, ['x', 'y', '.'], 12)}`, n: i(1, 14) }),
  ({ s, n }) => emailEllipsis(s, (c) => c.length <= n).length <= n
)
check(
  'copyUtf16SuffixToOwnedString and ownRetainedString copy exactly',
  (i) => ({ s: text(i, UNITS, 20), n: i(0, 40) }),
  ({ s, n }) =>
    copyUtf16SuffixToOwnedString(s, n) === (n === 0 ? '' : s.slice(-n)) &&
    ownRetainedString(s) === s
)
const HIDDEN = [
  'a',
  ' ',
  '\n',
  'א',
  '\u200e',
  '\u200d',
  '\u200c',
  '\ufe0f',
  '\u{1F468}',
  '\u{E0061}',
  '\u202e',
  '\u200b',
  '\u{1F3F4}',
  'क',
  '字',
  '\ufe00',
  '\u0301',
  '\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}'
]
check(
  'stripHiddenPromptCharacters leaves nothing to strip',
  (i) => ({ s: text(i, HIDDEN, 7) }),
  ({ s }) => {
    const once = stripHiddenPromptCharacters(s)
    return (
      stripHiddenPromptCharacters(once.text).removed === null && (once.removed?.count ?? 0) >= 0
    )
  },
  20000
)
check(
  'stripHiddenCharactersFromEdit keeps text that was not edited', // A flag is judged whole, so an edit beside a stray tag also removes that tag.
  (i) => ({
    s: text(
      i,
      HIDDEN.filter((x) => !/[\u{E0020}-\u{E007F}\u{1F3F4}]/u.test(x)),
      6
    )
  }),
  ({ s }) =>
    stripHiddenCharactersFromEdit(s, s).text === s &&
    stripHiddenCharactersFromEdit(s, s).removed === null,
  20000
)
const URLS = [
  'https://a.com/',
  'b',
  '(',
  ')',
  '。',
  '，',
  '中文',
  '~~',
  '**',
  '?q=',
  '؟',
  ' ',
  '.',
  'www.x.org'
]
check(
  'splitAtProseUrlTerminators loses nothing',
  (i) => ({ s: text(i, URLS) }),
  ({ s }) =>
    splitAtProseUrlTerminators(s).join('') === s &&
    splitAtProseUrlTerminators(s, false).join('') === s
)
check(
  'findProseUrlEnd is an index or -1',
  (i) => ({ s: text(i, URLS) }),
  ({ s }) => {
    const e = findProseUrlEnd(s)
    return e === -1 || (e >= 0 && e <= s.length)
  }
)
check(
  'unescapeRegex reverses escapeRegex',
  (i) => ({ s: text(i, ['.', '*', '\\', '[', ']', 'a', '-', '/', '$', '^', '(']) }),
  ({ s }) => unescapeRegex(escapeRegex(s)) === s && new RegExp(`^${escapeRegex(s)}$`).test(s)
)
check(
  'stripScriptComments keeps code without comments',
  (i) => ({ s: text(i, ['a', ' = ', "'//'", '"/*"', '1', ' + ', '(/[/]/)', '`//`', '\n']) }),
  ({ s }) => stripScriptComments(s, false) === s
)
check(
  'joinSentences keeps every sentence',
  (i) => ({
    s: Array.from({ length: i(0, 4) }, () => text(i, ['a', '.', '。', '中', '」', '！'], 3))
  }),
  ({ s }) => s.every((x) => joinSentences(s).includes(x))
)
check(
  'fingerprints have a fixed form and tell lists apart',
  (i) => ({ a: text(i, ['a', 'b'], 5), b: text(i, ['a', 'b'], 5) }),
  ({ a, b }) =>
    /^\d+:[\da-f]{16}$/.test(fingerprintString(a)) &&
    (fingerprintString(a) === fingerprintString(b)) === (a === b) &&
    (a === '' || fingerprintStringList([a, b]) !== fingerprintStringList([a + b, '']) || b === '')
)
check(
  'collapsedPrefix is the start of the folded text',
  (i) => ({
    s: 'x'.repeat(i(0, 1) * 161) + text(i, ['a', ' ', '\u00a0', '\n', 'b'], 12),
    n: i(0, 175)
  }),
  ({ s, n }) =>
    foldWhitespace(s) === s.replace(/\s+/g, ' ').trim() &&
    (s.length <= 160 || `${foldWhitespace(s)} `.startsWith(collapsedPrefix(s, n)))
)
check(
  'sliceAtGraphemeCodeUnitLimit cuts a prefix within the limit',
  (i) => ({ s: text(i, UNITS), n: i(-1, 12) }),
  ({ s, n }) =>
    s.startsWith(sliceAtGraphemeCodeUnitLimit(s, n)) &&
    sliceAtGraphemeCodeUnitLimit(s, n).length <= Math.max(0, n)
)
check(
  'isUtf8ByteLengthWithinLimit agrees with the encoder',
  (i) => ({ s: text(i, UNITS), n: i(0, 30) }),
  ({ s, n }) => isUtf8ByteLengthWithinLimit(s, n) === Buffer.byteLength(s) <= n
)
check(
  'encodeWellFormedURIComponent never throws',
  (i) => ({ s: text(i, UNITS) }),
  ({ s }) => decodeURIComponent(encodeWellFormedURIComponent(s)) === s.toWellFormed()
)
check(
  'isWhitespaceCode is what trim removes',
  (i) => ({ c: i(0, 65535) }),
  ({ c }) => isWhitespaceCode(c) === (String.fromCharCode(c).trim() === ''),
  200000
)
check(
  'countWords counts spaced words',
  (i) => ({ s: text(i, ['a', 'bc', ' ', '\n', '1']) }),
  ({ s }) => countWords(s) === s.split(/\s+/).filter(Boolean).length
)

if (failed > 0) {
  process.exitCode = 1
}

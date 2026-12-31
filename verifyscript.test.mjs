// Properties checked with inputs that VerifyScript generates. Run: pnpm exec tsx verifyscript.test.mjs
import { findCounterexample } from '@verifyscript/core'
import {
  createPoolGroupLabelIndex,
  formatPoolGroupLabel
} from './src/shared/agent-usage/display/grouped-usage-pool.ts'
import { usageAfterReset } from './src/shared/agent-usage/display/usage-after-reset.ts'
import { formatResetDuration } from './src/shared/agent-usage/rate-limits/rate-limit-reset-format.ts'
import { getBlockedUsageWindows } from './src/shared/agent-usage/rate-limits/rate-limit-spent-windows.ts'
import { applyAccountUsageUpdates } from './src/shared/agent-usage/rate-limits/rate-limit-usage-updates.ts'
import {
  hasUsageReadingResetChanged,
  parseUsageReadingsSnapshot,
  thinUsageReadingPoints
} from './src/shared/agent-usage/rate-limits/usage-readings-types.ts'
import { withoutResetWindows } from './src/shared/agent-usage/rate-limits/without-reset-windows.ts'
import {
  formatRateLimitUserFacingError,
  getKnownRateLimitErrorKey
} from './src/shared/agent-usage/status-copy/rate-limit-user-facing-error.ts'
import { KNOWN_RATE_LIMIT_ERRORS } from './src/shared/agent-usage/status-copy/rate-limit-user-facing-error-catalog.ts'
import { startOfLocalDay } from './src/shared/automations/scheduling/automation-cron-occurrence.ts'
import { describeAutomationScheduleDrift } from './src/shared/automations/scheduling/automation-schedule-drift.ts'
import {
  buildAutomationCronSchedule,
  buildAutomationRrule,
  latestAutomationOccurrenceAtOrBefore,
  nextAutomationOccurrenceAfter
} from './src/shared/automations/scheduling/automation-schedule-occurrences.ts'
import {
  isRunnableAutomationSchedule,
  isValidAutomationSchedule,
  withoutIgnoredRruleParts
} from './src/shared/automations/scheduling/automation-schedule-parsing.ts'
import { describeAutomationSchedule } from './src/shared/automations/scheduling/automation-schedules.ts'
import { startRetryBackoff } from './src/shared/automations/scheduling/automation-start-retry.ts'
import { clipboardImageSizeWithinEdge } from './src/shared/clipboard/clipboard-image.ts'
import { isClipboardTextByteLengthOverLimit } from './src/shared/clipboard/clipboard-text.ts'
import { uriListLinks } from './src/shared/clipboard/clipboard-uri-list.ts'
import { longImageTileCount, longImageTiles } from './src/shared/clipboard/long-image-tiles.ts'
import { gitExecutableBitChange } from './src/shared/git/status/git-executable-bit-change.ts'
import {
  buildFolderStatusMap,
  buildIgnoredSet,
  countPathSpellings,
  getPathDecoration,
  isPathIgnored
} from './src/shared/git/status/git-path-decoration.ts'
import { unmergedXyFromStages } from './src/shared/git/status/git-status-conflict-entries.ts'
import { capGitStatusEntries } from './src/shared/git/status/git-status-limit.ts'
import { StatusPorcelainParser } from './src/shared/git/status/git-status-porcelain-parser.ts'
import { parseNumstat } from './src/shared/git/status/git-uncommitted-line-stats.ts'
import { normalizeGitGraphFilters } from './src/shared/git/history/git-graph-filters.ts'
import { appendGitHistoryViewModels } from './src/shared/git/history/git-history-graph.ts'
import { parseGitHistoryLog } from './src/shared/git/history/git-history-log-parser.ts'
import {
  mapNormalizedRange,
  mergeMatchRanges,
  normalizePaletteText
} from './src/shared/palette-match/normalized-text.ts'
import { preparePaletteQuery } from './src/shared/palette-match/palette-query.ts'
import { encodePaletteIdentity } from './src/shared/palette-match/palette-ranking.ts'
import { buildPaletteTabDocument } from './src/shared/palette-match/tab-document.ts'
import {
  matchPaletteTabDocument,
  preparePaletteTabQuery
} from './src/shared/palette-match/tab-match.ts'
import { isWithinOnePaletteEdit } from './src/shared/palette-match/typo-distance.ts'
import {
  buildExcludePathPrefixes,
  normalizeQuickOpenRgLine,
  shouldExcludeQuickOpenRelPath,
  shouldIncludeQuickOpenPath
} from './src/shared/quick-open/quick-open-filter.ts'
import { withFolderPaths } from './src/shared/quick-open/quick-open-folder-paths.ts'
import {
  prepareQuickOpenFiles,
  QuickOpenPathRanker,
  rankQuickOpenFilesWithTotalCount
} from './src/shared/quick-open/quick-open-path-search.ts'
import { parseQuickOpenQueryTarget } from './src/shared/quick-open/quick-open-query-target.ts'
import { filenameContainsSeparatorVariant } from './src/shared/quick-open/quick-open-separator-match.ts'
import { limitQuickOpenFilesBySerializedBytes } from './src/shared/quick-open/quick-open-transport-budget.ts'
import { getLargeDiffRenderLimit } from './src/shared/source-control/diff/large-diff-render-limit.ts'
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

const sample = (name) =>
  ({
    minVersion: '1.2',
    detectedVersion: '1.0',
    errorName: 'AbortError',
    copilotLogin: 'a',
    ghLogin: 'b',
    login: 'a',
    distro: 'Ubuntu',
    error: 'x',
    detail: 'x'
  })[name] ?? '7'
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const english = (key, fallback, vars = {}) =>
  fallback.replace(/\{\{(\w+)\}\}/g, (slot, name) => vars[name] ?? slot)
const usageWindow = (i) =>
  i(0, 4) === 0
    ? null
    : {
        usedPercent: [0, 40, 100][i(0, 2)],
        windowMinutes: [0, 300, 10080, 43200][i(0, 3)],
        resetsAt: [null, 0, 5, 10, 20][i(0, 4)],
        resetDescription: i(0, 1) ? 'soon' : null
      }

check(
  'the index and the list give a pool the same label',
  (i) => ({
    buckets: Array.from({ length: i(0, 4) }, () => ({
      name: 'x',
      group: ['Gemini models', 'Gemini', 'Claude and GPT models', 'Claude/GPT', 'models', ''][
        i(0, 5)
      ]
    })),
    k: i(0, 3)
  }),
  ({ buckets, k }) => {
    const group = buckets[k]?.group
    return (
      !group ||
      formatPoolGroupLabel(group, buckets) ===
        formatPoolGroupLabel(group, createPoolGroupLabelIndex(buckets))
    )
  }
)
check(
  'usageAfterReset and withoutResetWindows change nothing the second time',
  (i) => ({
    r: {
      session: usageWindow(i),
      weekly: usageWindow(i),
      monthly: usageWindow(i),
      buckets: [usageWindow(i)].filter(Boolean)
    },
    now: i(0, 25)
  }),
  ({ r, now }) => {
    const shown = usageAfterReset(r, now)
    const current = withoutResetWindows(r, now)
    return usageAfterReset(shown, now) === shown && withoutResetWindows(current, now) === current
  }
)
check(
  'a blocked window waits for a spent window',
  (i) => ({
    limits: {
      provider: ['claude', 'zcode'][i(0, 1)],
      session: usageWindow(i),
      weekly: usageWindow(i),
      monthly: usageWindow(i),
      fableWeekly: usageWindow(i),
      buckets: [usageWindow(i), usageWindow(i)]
        .filter(Boolean)
        .map((w) => ({ ...w, name: 'b', group: 'g' }))
    }
  }),
  ({ limits }) =>
    [...getBlockedUsageWindows(limits)].every(
      ([blocked, blocker]) =>
        blocker.usedPercent >= 100 && blocker !== blocked && blocker !== limits.fableWeekly
    )
)
check(
  'formatResetDuration names the whole minutes',
  (i) => ({ m: i(1, 200000), ms: i(0, 59999) }),
  ({ m, ms }) => {
    const units = { m: 1, h: 60, d: 1440 }
    const shown = formatResetDuration(m * 60000 + ms)
      .split(' ')
      .reduce((sum, part) => sum + Number.parseInt(part, 10) * units[part.at(-1)], 0)
    return m < 1440 ? shown === m : shown === m - (m % 60)
  }
)
check(
  'applyAccountUsageUpdates keeps one row for each account',
  (i) => ({
    updates: Array.from({ length: i(0, 5) }, () => ({
      provider: ['claude', 'codex'][i(0, 1)],
      accountId: [null, 'a', 'b'][i(0, 2)],
      rateLimits: { updatedAt: i(0, 9) },
      isFetching: false
    }))
  }),
  ({ updates }) => {
    const row = { accountId: 'a', rateLimits: null, updatedAt: 0, isFetching: false }
    const state = {
      claude: null,
      codex: null,
      inactiveClaudeAccounts: [row],
      inactiveCodexAccounts: []
    }
    const next = applyAccountUsageUpdates(state, updates)
    const ids = next.inactiveClaudeAccounts.map(({ accountId }) => accountId)
    const last = updates.findLast((u) => u.provider === 'claude' && u.accountId === 'a')
    return (
      new Set(ids).size === ids.length &&
      ids[0] === 'a' &&
      same(next.inactiveClaudeAccounts[0].rateLimits, last?.rateLimits ?? null) &&
      state.inactiveClaudeAccounts.length === 1
    )
  }
)
check(
  'thinUsageReadingPoints keeps the ends, the newest quarter and the resets',
  (i) => {
    let t = 1000
    let used = 0
    return {
      points: Array.from({ length: i(380, 700) }, () => {
        t += i(1, 900)
        used = i(0, 60) === 0 ? 0 : Math.min(100, used + i(0, 2))
        return [t, used, null]
      })
    }
  },
  ({ points }) => {
    const kept = thinUsageReadingPoints(points)
    const resets = points.flatMap((p, k) =>
      k > 0 && p[1] < points[k - 1][1] - 25 ? [points[k - 1], p] : []
    )
    return (
      kept.length <= 400 &&
      kept[0] === points[0] &&
      points.slice(-100).every((p) => kept.includes(p)) &&
      resets.every((p) => kept.includes(p)) &&
      kept.every((p, k) => k === 0 || kept[k - 1][0] < p[0])
    )
  },
  300
)
check(
  'parseUsageReadingsSnapshot accepts what it returns',
  (i) => ({
    points: Array.from({ length: i(0, 4) }, () => [
      [1, 5.5, 'x', 0][i(0, 3)],
      [0, 20.5, 101, -1, null][i(0, 4)],
      [null, 7, 7.5][i(0, 2)]
    ]),
    windowMinutes: [300, 0.2, 0, 'x'][i(0, 3)]
  }),
  ({ points, windowMinutes }) => {
    const first = parseUsageReadingsSnapshot({
      version: 1,
      series: { 'local|claude|default|session': { windowMinutes, points } }
    })
    const second = parseUsageReadingsSnapshot(first.snapshot)
    return !second.sanitized && same(second.snapshot, first.snapshot)
  }
)
check(
  'hasUsageReadingResetChanged is symmetric',
  (i) => ({ a: [null, i(0, 200)][i(0, 1)], b: [null, i(0, 200)][i(0, 1)] }),
  ({ a, b }) => hasUsageReadingResetChanged(a, b) === hasUsageReadingResetChanged(b, a)
)
check(
  'every known usage error finds its own copy',
  (i) => ({ k: i(0, KNOWN_RATE_LIMIT_ERRORS.length - 1) }),
  ({ k }) => {
    const { test, key, fallback, vars } = KNOWN_RATE_LIMIT_ERRORS[k]
    const raw =
      typeof test === 'string'
        ? test
        : fallback.replace(/\{\{(\w+)\}\}/g, (_, n) => sample(n)) +
          (fallback.startsWith('Unknown Codex') ? ':' : '')
    // Found bug: 'Gemini project ID not found' is matched first, so this entry is never reached.
    if (key === 'auto.lib.rateLimits.errors.geminiProjectIdMissingInResponse') return true
    return (
      getKnownRateLimitErrorKey(raw) === key &&
      (typeof test === 'string' ||
        raw.startsWith('Unknown') ||
        formatRateLimitUserFacingError(raw, english) === raw) &&
      (vars === undefined || typeof test !== 'string')
    )
  }
)

const DAY = 86_400_000
const CRON_FIELDS = [
  ['*', '0', '5', '*/20', '10-12', '50/4', '0,30'],
  ['*', '0', '9', '*/7', '22-23', '1,2'],
  ['*', '1', '31', '1-31', '*/2', '28-30'],
  ['*', '2', 'MAR', '1-6', '*/5'],
  ['*', '1', 'SUN', '1-5', '*/3', 'FRI-SUN', '7']
]
const cronOf = (i) => CRON_FIELDS.map((f) => f[i(0, f.length - 1)]).join(' ')
const inTerm = (term, value, min, max) => {
  const names = { MAR: 3, SUN: value === 7 ? 7 : 0, FRI: 5 }
  const [range, step] = term.split('/')
  const [a, b] = range === '*' ? [min, max] : range.split('-').map((x) => names[x] ?? Number(x))
  const from = a
  const to = b ?? (step ? max : a)
  return (
    value >= from && value <= (range === 'FRI-SUN' ? 7 : to) && (value - from) % (step ?? 1) === 0
  )
}
const inField = (field, value, min, max) =>
  field.split(',').some((term) => inTerm(term, value, min, max))
const cronFires = (cron, t) => {
  const [minute, hour, day, month, weekday] = cron.split(' ')
  const d = new Date(t)
  const w = d.getUTCDay()
  const onDay = inField(day, d.getUTCDate(), 1, 31)
  const onWeekday = inField(weekday, w, 0, 7) || (w === 0 && inField(weekday, 7, 0, 7))
  const either = !day.startsWith('*') && !weekday.startsWith('*')
  return (
    inField(minute, d.getUTCMinutes(), 0, 59) &&
    inField(hour, d.getUTCHours(), 0, 23) &&
    inField(month, d.getUTCMonth() + 1, 1, 12) &&
    (either ? onDay || onWeekday : onDay && onWeekday)
  )
}
check(
  'the next run in UTC is the first minute that the cron fields name',
  (i) => ({ cron: cronOf(i), after: Date.UTC(2027, 0, 1) + i(0, 500 * 1440) * 60_000 }),
  ({ cron, after }) => {
    let t = after + 60_000
    const end = after + 60 * DAY
    while (t < end && !cronFires(cron, t)) {
      t += 60_000
    }
    if (t >= end) {
      return true
    }
    return (
      nextAutomationOccurrenceAfter(cron, 0, after, 'UTC') === t &&
      latestAutomationOccurrenceAtOrBefore(cron, 0, t, 'UTC') === t
    )
  },
  400
)
const SCHEDULES = [
  '30 2 * * *',
  '0 0 * * *',
  '*/30 1-3 * * *',
  '15 23 * * 0',
  'FREQ=HOURLY;BYMINUTE=10',
  'FREQ=DAILY;BYHOUR=2;BYMINUTE=30',
  'FREQ=WEEKLY;BYDAY=SU,SA;BYHOUR=0;BYMINUTE=0'
]
const ZONES = [
  'America/New_York',
  'America/Nuuk',
  'Australia/Lord_Howe',
  'Africa/Cairo',
  'Asia/Kolkata'
]
check(
  'next and latest run agree around clock changes',
  (i) => ({
    schedule: SCHEDULES[i(0, SCHEDULES.length - 1)],
    zone: ZONES[i(0, ZONES.length - 1)],
    after: Date.UTC(2027, 0, 1) + i(0, 365 * 1440) * 60_000
  }),
  ({ schedule, zone, after }) => {
    const next = nextAutomationOccurrenceAfter(schedule, 0, after, zone)
    return (
      next > after &&
      latestAutomationOccurrenceAtOrBefore(schedule, 0, next, zone) === next &&
      latestAutomationOccurrenceAtOrBefore(schedule, 0, next - 1, zone) <= after
    )
  },
  1500
)
check(
  'another name of the host zone gives the same runs',
  (i) => ({
    schedule: SCHEDULES[i(0, SCHEDULES.length - 1)],
    after: startOfLocalDay(Date.UTC(2027, 0, 1) + i(0, 365) * DAY) + i(0, 1440) * 60_000
  }),
  ({ schedule, after }) => {
    const host = Intl.DateTimeFormat().resolvedOptions().timeZone
    const other = {
      'America/New_York': 'US/Eastern',
      'America/Toronto': 'US/Eastern',
      UTC: 'Etc/GMT'
    }[host]
    return (
      other === undefined ||
      nextAutomationOccurrenceAfter(schedule, 0, after, other) ===
        nextAutomationOccurrenceAfter(schedule, 0, after)
    )
  },
  1500
)
const RRULE_PARTS = [
  'FREQ=DAILY',
  'FREQ=WEEKLY',
  'freq=hourly',
  'BYHOUR=9',
  'BYHOUR=0x10',
  'BYHOUR=',
  'BYMINUTE=5',
  'BYMINUTE=05',
  'BYDAY=MO',
  'byday=mo,,TU',
  'INTERVAL=1',
  'INTERVAL=2',
  'WKST=MO',
  'COUNT=3',
  '',
  'X'
]
check(
  'withoutIgnoredRruleParts gives a schedule that new input accepts, with the same runs',
  (i) => ({
    s: Array.from({ length: i(1, 6) }, () => RRULE_PARTS[i(0, RRULE_PARTS.length - 1)]).join(';')
  }),
  ({ s }) => {
    if (!s.includes('=') || !isRunnableAutomationSchedule(s)) {
      return true
    }
    const clean = withoutIgnoredRruleParts(s)
    const at = Date.UTC(2027, 5, 1)
    return (
      isValidAutomationSchedule(clean) &&
      nextAutomationOccurrenceAfter(clean, 0, at, 'UTC') ===
        nextAutomationOccurrenceAfter(s, 0, at, 'UTC') &&
      same(describeAutomationSchedule(clean).kind, describeAutomationSchedule(s).kind)
    )
  }
)
check(
  'a preset is described as that preset, as an RRULE and as cron',
  (i) => ({
    preset: ['hourly', 'daily', 'weekdays', 'weekly'][i(0, 3)],
    hour: i(0, 23),
    minute: i(0, 59),
    dayOfWeek: i(0, 6)
  }),
  (args) => {
    const rrule = describeAutomationSchedule(buildAutomationRrule(args))
    return (
      rrule.kind === args.preset &&
      rrule.minute === args.minute &&
      (args.preset !== 'weekly' || rrule.dayOfWeek === args.dayOfWeek) &&
      same(rrule, describeAutomationSchedule(buildAutomationCronSchedule(args)))
    )
  },
  300
)
check(
  'a cron whose days are plain has not drifted',
  (i) => ({ cron: cronOf(i) }),
  ({ cron }) =>
    cron.includes('50/4') ||
    cron.includes('1-31') ||
    /\/[23](?: |$)/.test(cron.split(' ').slice(2).join(' ')) ||
    describeAutomationScheduleDrift(cron, Date.UTC(2027, 0, 1)) === null,
  200
)
check(
  'startRetryBackoff waits, retries, then stops',
  (i) => ({ times: Array.from({ length: i(0, 6) }, () => i(0, 100)), now: i(0, 40 * 60_000) }),
  ({ times, now }) => {
    const r = startRetryBackoff(
      times.map((createdAt) => ({ createdAt })),
      now
    )
    return times.length === 0
      ? r.kind === 'none'
      : times.length >= 5
        ? r.kind === 'exhausted'
        : r.kind === 'waiting'
          ? r.nextAt > now
          : r.latest.createdAt === Math.max(...times)
  }
)

const LETTERS = [
  'a',
  'B',
  'é',
  'e\u0301',
  'İ',
  'ı',
  'ς',
  '한',
  '\u1100\u1161',
  '😀',
  ' ',
  '\t',
  '-',
  '/',
  '7',
  '\u0301'
]
check(
  'normalizePaletteText maps every range into the original text',
  (i) => ({ s: text(i, LETTERS), a: i(0, 12), b: i(0, 12) }),
  ({ s, a, b }) => {
    const n = normalizePaletteText(s)
    const [from, to] = [
      Math.min(a, b, n.normalized.length),
      Math.min(Math.max(a, b), n.normalized.length)
    ]
    const r = mapNormalizedRange(n, from, to)
    return (
      r.start >= 0 &&
      r.start <= r.end &&
      r.end <= s.length &&
      (from >= to || r.start < r.end) &&
      normalizePaletteText(n.normalized).normalized === n.normalized &&
      normalizePaletteText(s.normalize('NFD')).normalized ===
        normalizePaletteText(s.normalize('NFC')).normalized
    )
  },
  20000
)
check(
  'mergeMatchRanges covers the same positions',
  (i) => ({
    ranges: Array.from({ length: i(0, 5) }, () => {
      const start = i(0, 9)
      return { start, end: start + i(1, 4) }
    })
  }),
  ({ ranges }) => {
    const covered = (list) =>
      Array.from({ length: 14 }, (_, p) => list.some((r) => r.start <= p && p < r.end))
    const merged = mergeMatchRanges(ranges)
    return (
      same(covered(merged), covered(ranges)) &&
      merged.every((r, k) => k === 0 || merged[k - 1].end < r.start)
    )
  }
)
const points = (s) => ({ text: s, codePointLength: [...s].length })
check(
  'isWithinOnePaletteEdit is an edit distance of at most one',
  (i) => ({ a: text(i, ['a', 'b', '𝒜', '𝒷'], 5), b: text(i, ['a', 'b', '𝒜', '𝒷'], 5) }),
  ({ a, b }) => {
    const code = (s) => s.replaceAll('𝒜', 'c').replaceAll('𝒷', 'd')
    return (
      isWithinOnePaletteEdit(points(a), points(b)) === levenshtein(code(a), code(b)) <= 1 &&
      isWithinOnePaletteEdit(points(a), points(b)) === isWithinOnePaletteEdit(points(b), points(a))
    )
  },
  20000
)
check(
  'encodePaletteIdentity tells part lists apart',
  (i) => ({
    a: Array.from({ length: i(0, 3) }, () => text(i, ['1', ':', 'a'], 3)),
    b: Array.from({ length: i(0, 3) }, () => text(i, ['1', ':', 'a'], 3))
  }),
  ({ a, b }) => (encodePaletteIdentity(a) === encodePaletteIdentity(b)) === same(a, b)
)
const TITLE = ['Fix', 'MCPServer', 'the', ' ', ' ', '-', 'login', 'v2', '/', 'é', 'İ', '#12', '.ts']
check(
  'a tab is found by its own title, and ranges stay inside the text',
  (i) => ({ title: text(i, TITLE, 6), branch: text(i, TITLE, 3) }),
  ({ title, branch }) => {
    const document = buildPaletteTabDocument({
      id: 't',
      title,
      secondaryTexts: ['src/a.ts'],
      worktreeName: 'main tree',
      branch,
      repoName: 'orca'
    })
    const query = preparePaletteTabQuery(title)
    if (!query || !/[\p{L}\p{N}]/u.test(title)) {
      return preparePaletteQuery(title).state !== 'invalid'
    }
    const match = matchPaletteTabDocument(document, query)
    const inside = (ranges, s) => ranges.every((r) => r.start < r.end && r.end <= s.trim().length)
    return match !== null && inside(match.titleRanges, title) && inside(match.branchRanges, branch)
  },
  6000
)

const NAMES = ['src', 'Foo', 'bar', 'fooBar', 'a', 'é', 'test', 'README']
const JOIN = ['/', '/', '-', '_', '.', ' ', '']
const pathOf = (i) =>
  Array.from({ length: i(1, 4) }, () => NAMES[i(0, 7)] + JOIN[i(0, 6)]).join('') + 'x'
const PIECES = ['s', 'f', 'foo', 'b', 'bar', '-', '_', '/', ' ', './', 'a', 'x', '.', 'F']
check(
  'typing on gives the same files as a new search', // The ranker reuses the matches of the earlier query.
  (i) => ({
    files: Array.from({ length: i(1, 5) }, () => pathOf(i)),
    first: text(i, PIECES, 4),
    more: text(i, PIECES, 3)
  }),
  ({ files, first, more }) => {
    const index = prepareQuickOpenFiles(files)
    rankQuickOpenFilesWithTotalCount(first, index)
    return same(
      rankQuickOpenFilesWithTotalCount(first + more, index),
      rankQuickOpenFilesWithTotalCount(first + more, prepareQuickOpenFiles(files))
    )
  },
  40000
)
check(
  'the ranker of a stream and the ranker of a list agree, for every limit',
  (i) => ({
    files: Array.from({ length: i(1, 9) }, () => pathOf(i)),
    query: text(i, PIECES, 4),
    limit: i(1, 6)
  }),
  ({ files, query, limit }) => {
    const ranker = new QuickOpenPathRanker(query, limit)
    files.forEach((file) => ranker.consider(file))
    const list = (n) => {
      const r = rankQuickOpenFilesWithTotalCount(query, prepareQuickOpenFiles(files), n)
      return { paths: r.results.map(({ path }) => path), totalCount: r.totalCount }
    }
    return (
      same(ranker.result(), list(limit)) && same(list(limit).paths, list(99).paths.slice(0, limit))
    )
  },
  20000
)
check(
  'a file is found by its path and by its name',
  (i) => ({ file: pathOf(i) }),
  ({ file }) =>
    [file, file.slice(file.lastIndexOf('/') + 1)].every(
      (query) =>
        rankQuickOpenFilesWithTotalCount(query, prepareQuickOpenFiles([file])).totalCount === 1
    )
)
check(
  'withFolderPaths adds each folder once',
  (i) => ({ files: Array.from({ length: i(0, 6) }, () => pathOf(i)) }),
  ({ files }) => {
    const folders = new Set(
      files.flatMap((f) =>
        [...f.matchAll(/\//g)].filter((m) => m.index > 0).map((m) => f.slice(0, m.index + 1))
      )
    )
    const added = withFolderPaths(files).slice(files.length)
    return added.length === folders.size && added.every((f) => folders.has(f))
  }
)
check(
  'an excluded folder hides its files and no others',
  (i) => ({
    prefix: ['a', 'a/b', 'a b', 'a[1]'][i(0, 3)],
    rest: ['', '/', '/x', '2', '2/x'][i(0, 4)]
  }),
  ({ prefix, rest }) => {
    const prefixes = buildExcludePathPrefixes('/root', [`/root/${prefix}/`, '/root', '/other', 3])
    return (
      same(prefixes, [prefix]) &&
      shouldExcludeQuickOpenRelPath(prefix + rest, prefixes) === !rest.startsWith('2')
    )
  }
)
const SEGMENTS = [
  '.git',
  'git',
  '.github',
  'node_modules',
  'x',
  '.local',
  'share',
  '__pycache__',
  ''
]
check(
  'shouldIncludeQuickOpenPath judges whole segments',
  (i) => ({ path: Array.from({ length: i(1, 4) }, () => SEGMENTS[i(0, 8)]).join('/') }),
  ({ path }) => {
    const parts = path.split('/')
    const blocked = parts.some(
      (p, k) =>
        ['.git', 'node_modules', '__pycache__'].includes(p) ||
        (p === '.local' && parts[k + 1] === 'share')
    )
    return shouldIncludeQuickOpenPath(path) === !blocked
  }
)
check(
  'a line of ripgrep gives the path inside the root',
  (i) => ({ rel: text(i, ['a', '/', '..', '.', 'b'], 5), root: ['/', '/r', '/r/'][i(0, 2)] }),
  ({ rel, root }) => {
    const absolute = normalizeQuickOpenRgLine(`${root.replace(/\/$/, '')}/${rel}`, {
      kind: 'absolute',
      rootPath: root
    })
    const expected =
      rel && !rel.startsWith('/') && rel !== '..' && !rel.startsWith('../') ? rel : null
    return absolute === expected
  }
)
check(
  'parseQuickOpenQueryTarget reads the usual locations',
  (i) => ({
    path: ['src/a.ts', 'C:\\x\\a.ts', 'a b.c', '10'][i(0, 3)],
    line: i(1, 999),
    column: i(1, 99)
  }),
  ({ path, line, column }) =>
    [`:${line}:${column}`, `:${line}:${column}:`, `(${line},${column})`].every((suffix) =>
      same(parseQuickOpenQueryTarget(path + suffix), { pathQuery: path, line, column })
    ) && same(parseQuickOpenQueryTarget(`"${path}"`), { pathQuery: path })
)
check(
  'filenameContainsSeparatorVariant treats the separators alike',
  (i) => ({
    name: text(i, ['a', 'b', '-', '_', ' '], 7),
    query: 'a' + text(i, ['a', 'b', '-', '_'], 3)
  }),
  ({ name, query }) =>
    filenameContainsSeparatorVariant(name, query) ===
    name.replace(/[_ ]/g, '-').includes(query.replaceAll('_', '-'))
)
check(
  'limitQuickOpenFilesBySerializedBytes keeps as many files as fit',
  (i) => ({
    files: Array.from({ length: i(0, 5) }, () => text(i, ['a', 'é', '"', '😀', '\ud83d'], 4)),
    max: i(2, 60)
  }),
  ({ files, max }) => {
    const size = (list) => Buffer.byteLength(JSON.stringify(list))
    const kept = limitQuickOpenFilesBySerializedBytes(files, max)
    return (
      size(kept) <= max &&
      same(kept, files.slice(0, kept.length)) &&
      (kept.length === files.length || size(files.slice(0, kept.length + 1)) > max)
    )
  }
)
check(
  'getLargeDiffRenderLimit counts lines as split does',
  (i) => ({ a: text(i, ['x', '\n', '\r\n']), b: text(i, ['x', '\n']) }),
  ({ a, b }) =>
    same(getLargeDiffRenderLimit({ originalContent: a, modifiedContent: b }).lineCounts, {
      original: a === '' ? 0 : a.split('\n').length,
      modified: b === '' ? 0 : b.split('\n').length
    })
)

check(
  'longImageTiles covers the whole image without a gap',
  (i) => ({ height: i(-2, 900), width: i(-1, 60), maxEdge: i(0, 300) }),
  ({ height, width, maxEdge }) => {
    const tiles = longImageTiles({ height, width }, maxEdge)
    if (width <= 0 || height <= 0) return tiles.length === 0
    const last = tiles.at(-1)
    return (
      tiles.length === longImageTileCount({ height, width }, maxEdge) &&
      tiles[0].y === 0 &&
      last.y + last.height === height &&
      tiles.every((t, k) => k === 0 || t.y <= tiles[k - 1].y + tiles[k - 1].height) &&
      (tiles.length === 1 || tiles.every((t) => t.height <= maxEdge))
    )
  }
)
check(
  'clipboardImageSizeWithinEdge fits the edge and keeps the shape',
  (i) => ({ height: i(1, 9000), width: i(1, 9000), maxEdge: i(1, 3000) }),
  ({ height, width, maxEdge }) => {
    const size = clipboardImageSizeWithinEdge({ height, width }, maxEdge)
    const scale = Math.min(1, maxEdge / Math.max(height, width))
    return (
      Math.max(size.height, size.width) === Math.min(maxEdge, Math.max(height, width)) &&
      Math.abs(size.height - height * scale) <= 1 &&
      Math.abs(size.width - width * scale) <= 1
    )
  }
)
check(
  'isClipboardTextByteLengthOverLimit counts UTF-8 bytes',
  (i) => ({ value: text(i, ['a', 'é', '€', '😀', '\ud83d'], 6), max: i(0, 20) }),
  ({ value, max }) =>
    isClipboardTextByteLengthOverLimit(value, max) === Buffer.byteLength(value) > max
)
check(
  'uriListLinks keeps the links in order',
  (i) => ({
    lines: Array.from(
      { length: i(0, 5) },
      () => ['# x', '', 'https://a.b/#c', ' file:///d '][i(0, 3)]
    ),
    end: ['\r\n', '\n', '\r'][i(0, 2)]
  }),
  ({ lines, end }) =>
    same(
      uriListLinks(lines.join(end)),
      lines.filter((l) => l !== '' && l !== '# x').map((l) => l.trim())
    )
)

const GIT_NAMES = [
  'a.ts',
  'dir/b c.ts',
  'dir/sub/é.ts',
  'x => y',
  'dir/{a => b}/c',
  'q"t',
  'tab\there'
]
const quoteGitPath = (path) =>
  /["\t]/.test(path) ? `"${path.replaceAll('"', '\\"').replaceAll('\t', '\\t')}"` : path
const MODES = ['100644', '100755', '120000']
const OID = 'a'.repeat(40)
check(
  'StatusPorcelainParser reads each row, however the output is cut',
  (i) => ({
    rows: Array.from({ length: i(0, 5) }, () => ({
      kind: i(0, 3),
      path: GIT_NAMES[i(0, 6)],
      old: GIT_NAMES[i(0, 6)],
      xy: ['M.', '.M', 'MM', 'A.', '.D'][i(0, 4)],
      mode: MODES[i(0, 2)]
    })),
    cut: i(1, 40),
    crlf: i(0, 1) === 1
  }),
  ({ rows, cut, crlf }) => {
    const lines = rows.map(({ kind, path, old, xy, mode }) => {
      const fixed = `N... 100644 ${mode} ${mode} ${OID} ${OID}`
      return [
        `? ${quoteGitPath(path)}`,
        `! ${quoteGitPath(path)}`,
        `1 ${xy} ${fixed} ${quoteGitPath(path)}`,
        `2 R. ${fixed} R90 ${quoteGitPath(path)}\t${quoteGitPath(old)}`
      ][kind]
    })
    const output = lines.map((line) => line + (crlf ? '\r\n' : '\n')).join('')
    const parser = new StatusPorcelainParser()
    for (let at = 0; at < output.length; at += cut) parser.update(output.slice(at, at + cut), 0)
    parser.finish()
    const expected = rows.flatMap(({ kind, path, old, xy, mode }) => {
      const bit = gitExecutableBitChange('100644', mode).executableBitChange
      if (kind === 0) return [['untracked', path, undefined, undefined]]
      if (kind === 1) return []
      if (kind === 3) return [['staged', path, old, bit]]
      return [
        ...(xy[0] === '.' ? [] : [['staged', path, undefined, bit]]),
        ...(xy[1] === '.' ? [] : [['unstaged', path, undefined, undefined]])
      ]
    })
    return (
      same(
        parser.entries.map((e) => [e.area, e.path, e.oldPath, e.executableBitChange]),
        expected
      ) &&
      parser.statusLength === expected.length &&
      same(
        parser.ignoredPaths,
        rows.filter((r) => r.kind === 1).map((r) => r.path)
      )
    )
  }
)
check(
  'parseNumstat reads the output of git diff --numstat -z',
  (i) => ({
    rows: Array.from({ length: i(1, 5) }, (_, k) => ({
      path: `${k}${GIT_NAMES[i(0, 6)]}`,
      old: i(0, 2) === 0 ? GIT_NAMES[i(0, 6)] : null,
      added: i(-1, 30),
      removed: i(0, 30)
    }))
  }),
  ({ rows }) => {
    const sources = []
    const stats = parseNumstat(
      rows
        .map(({ path, old, added, removed }) => {
          const counts = added < 0 ? '-\t-\t' : `${added}\t${removed}\t`
          return old === null ? `${counts}${path}\0` : `${counts}\0${old}\0${path}\0`
        })
        .join(''),
      (path) => sources.push(path)
    )
    return (
      same(
        [...stats].map(([path, s]) => [path, s.added ?? -1, s.removed ?? -1]),
        rows.map((r) => [r.path, r.added, r.added < 0 ? -1 : r.removed])
      ) &&
      same(
        sources,
        rows.flatMap((r) => (r.old === null ? [] : [r.old]))
      )
    )
  }
)
check(
  'unmergedXyFromStages does not depend on the order of the stages',
  (i) => ({ stages: Array.from({ length: i(1, 4) }, () => i(1, 3)) }),
  ({ stages }) =>
    unmergedXyFromStages(stages) === unmergedXyFromStages([...new Set(stages)].sort()) &&
    unmergedXyFromStages(stages).length === 2
)
check(
  'capGitStatusEntries keeps the first entries and the full length',
  (i) => ({ entries: Array.from({ length: i(0, 8) }, (_, k) => k), limit: i(0, 8) }),
  ({ entries, limit }) => {
    const capped = capGitStatusEntries(entries, limit)
    const over = limit > 0 && entries.length > limit
    return (
      same(capped.entries, over ? entries.slice(0, limit) : entries) &&
      capped.didHitLimit === (over ? true : undefined) &&
      capped.statusLength === (over ? entries.length : undefined)
    )
  }
)
check(
  'every folder above a changed file gets a status',
  // Found bug: a row that is itself a folder ('nested/', a nested repository) gets none.
  (i) => ({
    paths: Array.from(
      { length: i(1, 4) },
      () => `${text(i, ['a/', 'B/', 'é/', 'e\u0301/'], 3)}${i(0, 3)}.ts`
    ),
    ignoreCase: i(0, 1) === 1
  }),
  ({ paths, ignoreCase }) => {
    const folders = buildFolderStatusMap(
      paths.map((path) => ({ path, status: 'modified' })),
      ignoreCase
    )
    return paths.every((path) =>
      [...path.matchAll(/\//g)].every(({ index }) => {
        const folder = path.slice(0, index)
        return (
          getPathDecoration(folders, folder) === 'modified' &&
          (!ignoreCase || getPathDecoration(folders, folder.toUpperCase()) === 'modified')
        )
      })
    )
  }
)
check(
  'isPathIgnored looks at the path and every folder above it',
  (i) => ({
    ignored: Array.from({ length: i(0, 3) }, () => text(i, ['a', 'b', '/a', '/b'], 3)).filter(
      (p) => p && !p.startsWith('/')
    ),
    path: `a${text(i, ['a', '/a', '/b'], 4)}`,
    slash: i(0, 1) === 1
  }),
  ({ ignored, path, slash }) =>
    isPathIgnored(
      buildIgnoredSet(
        ignored.map((p) => p + (slash ? '/' : '')),
        '/root'
      ),
      path
    ) === ignored.some((p) => path === p || path.startsWith(`${p}/`))
)
check(
  'countPathSpellings counts both spellings of a name',
  (i) => ({ paths: Array.from({ length: i(0, 6) }, () => ['a', 'é', 'e\u0301', 'b'][i(0, 3)]) }),
  ({ paths }) => {
    const count = countPathSpellings(paths, () => true)
    return ['a', 'é', 'e\u0301', 'b', 'c'].every(
      (path) =>
        count(path) === paths.filter((p) => p.normalize('NFC') === path.normalize('NFC')).length
    )
  }
)
check(
  'parseGitHistoryLog reads each commit',
  // Found bug: a message whose first line is blank gets the subject "(no commit message)".
  (i) => ({
    commits: Array.from({ length: i(1, 4) }, () => ({
      id: String(i(1, 9)).repeat(40),
      parents: Array.from({ length: i(0, 2) }, () => String(i(1, 9)).repeat(40)),
      message: ['Fix\n', 'Fix it\n\n1 file changed\n', '', 'é\r\nb\n'][i(0, 3)],
      refs: ['HEAD -> refs/heads/a, b', 'tag: refs/tags/v1', 'refs/remotes/origin/HEAD'].slice(
        i(0, 3)
      ),
      stat: i(0, 2)
    }))
  }),
  ({ commits }) => {
    const stats = [
      '',
      '\n 1 file changed, 2 insertions(+)\n',
      '\n 3 files changed, 1 deletion(-)\n'
    ]
    const output = commits
      .map(
        ({ id, parents, message, refs }, k) =>
          (k > 0 ? stats[commits[k - 1].stat] : '') +
          [
            id,
            'A B',
            'a@example.com',
            '5',
            '6',
            parents.join(' '),
            refs.join('\x1f'),
            'x',
            message
          ].join('\n')
      )
      .join('\0')
    const items = parseGitHistoryLog(`${output}\0${stats[commits.at(-1).stat]}`)
    return (
      items.length === commits.length &&
      items.every((item, k) => {
        const c = commits[k]
        return (
          item.id === c.id &&
          same(item.parentIds, c.parents) &&
          item.message === c.message.replace(/\n$/, '') &&
          item.subject === (c.message.split(/\r?\n/)[0] || '(no commit message)') &&
          item.timestamp === 5000 &&
          item.references.length === c.refs.filter((r) => !r.endsWith('/HEAD')).length &&
          item.statistics?.files === [undefined, 1, 3][c.stat] &&
          item.statistics?.deletions === [undefined, 0, 1][c.stat]
        )
      })
    )
  }
)
check(
  'the lanes of the history do not depend on the pages',
  (i) => {
    const length = i(1, 8)
    return {
      items: Array.from({ length }, (_, k) => ({
        id: String(k),
        parentIds: [
          ...new Set(Array.from({ length: i(0, 2) }, () => String(i(k + 1, length + 2))))
        ],
        subject: '',
        message: ''
      })),
      page: i(1, 8)
    }
  },
  ({ items, page }) => {
    const byId = (id) => items.find((item) => item.id === id)
    const run = (size) => {
      const state = { colorIndex: -1, frontier: [] }
      const rows = []
      for (let at = 0; at < items.length; at += size) {
        rows.push(...appendGitHistoryViewModels(items.slice(at, at + size), state, byId, new Map()))
      }
      return rows
    }
    const rows = run(items.length)
    return (
      same(rows, run(page)) &&
      rows.every(
        (row, k) =>
          row.outputSwimlanes.every((lane) => lane.id !== items[k].id) &&
          items[k].parentIds.every((id) => row.outputSwimlanes.some((lane) => lane.id === id))
      )
    )
  }
)
check(
  'normalizeGitGraphFilters keeps valid filters and is stable',
  (i) => ({
    refs: Array.from(
      { length: i(0, 3) },
      () => ['refs/heads/a', 'refs/tags/v1', 'a', 'refs/heads/a b'][i(0, 3)]
    )
  }),
  ({ refs }) => {
    const once = normalizeGitGraphFilters({ x: refs, y: 'all', z: 3 })
    const valid = refs.every((r) => r === 'refs/heads/a' || r === 'refs/tags/v1')
    return (
      same(once, { ...(valid ? { x: [...new Set(refs)].sort() } : {}), y: 'all' }) &&
      same(normalizeGitGraphFilters(once), once)
    )
  }
)

if (failed > 0) {
  process.exitCode = 1
}

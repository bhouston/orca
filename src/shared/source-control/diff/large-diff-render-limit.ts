export const MAX_RENDERED_DIFF_LINES_PER_SIDE = 120_000
export const MAX_RENDERED_DIFF_COMBINED_CHARACTERS = 6_000_000

type LargeDiffRenderLimitReason = 'line-count' | 'character-count'

export type DiffLineCounts = {
  original: number
  modified: number
}

type DiffLineCountMinimums = {
  original: boolean
  modified: boolean
}

export type LargeDiffRenderLimit =
  | {
      limited: false
      lineCounts: DiffLineCounts
      characterCount: number
    }
  | {
      limited: true
      reason: LargeDiffRenderLimitReason
      lineCounts: DiffLineCounts | null
      lineCountsAreMinimum?: DiffLineCountMinimums
      characterCount: number
      limits: {
        maxLinesPerSide: number
        maxCombinedCharacters: number
      }
    }

type BoundedLineCount = {
  count: number
  exceeded: boolean
}

/**
 * @numeric int
 * @requires maxLines >= 1 && maxLines <= 4294967295
 * @requires content.length < 4294967295
 * @ensures empty: implies(content.length === 0, result.count === 0 && !result.exceeded)
 * @ensures nonempty: implies(content.length > 0, result.count >= 1)
 * @ensures exceeded: result.exceeded === (result.count > maxLines)
 * @ensures capped: result.count <= maxLines + 1 && result.count <= content.length + 1
 */
function countLinesEmptyAsZeroUpToLimit(content: string, maxLines: number): BoundedLineCount {
  if (content.length === 0) {
    return { count: 0, exceeded: false }
  }

  let lineCount = 1
  /**
   * @invariant 0 <= index && index <= content.length
   * @invariant 1 <= lineCount && lineCount <= maxLines && lineCount <= index + 1
   * @decreases content.length - index
   */
  for (let index = 0; index < content.length; index += 1) {
    if (content.charCodeAt(index) !== 10) {
      continue
    }
    lineCount += 1
    if (lineCount > maxLines) {
      return { count: lineCount, exceeded: true }
    }
  }
  return { count: lineCount, exceeded: false }
}

/**
 * @numeric int
 * @ensures 1 <= result && result <= content.length + 1
 * @ensures implies(content.length === 0, result === 1)
 */
export function countLinesLikeSplit(content: string): number {
  let lineCount = 1
  /**
   * @invariant 0 <= index && index <= content.length
   * @invariant 1 <= lineCount && lineCount <= index + 1
   * @decreases content.length - index
   */
  for (let index = 0; index < content.length; index += 1) {
    if (content.charCodeAt(index) === 10) {
      lineCount += 1
    }
  }
  return lineCount
}

type LargeDiffRenderLimitInput = {
  originalContent: string
  modifiedContent: string
}

type LargeDiffRenderLimitCountsInput = {
  originalLineCount: number
  modifiedLineCount: number
  originalCharacterCount: number
  modifiedCharacterCount: number
}

/**
 * @ensures limitedExactly: result.limited === (originalLineCount > 120000 || modifiedLineCount > 120000 || originalCharacterCount + modifiedCharacterCount > 6000000)
 * @ensures sum: Object.is(result.characterCount, originalCharacterCount + modifiedCharacterCount)
 * @ensures lineReason: implies(originalLineCount > 120000 || modifiedLineCount > 120000, result.limited && result.reason === 'line-count')
 */
export function getLargeDiffRenderLimitFromCounts({
  originalLineCount,
  modifiedLineCount,
  originalCharacterCount,
  modifiedCharacterCount
}: LargeDiffRenderLimitCountsInput): LargeDiffRenderLimit {
  const lineCounts = {
    original: originalLineCount,
    modified: modifiedLineCount
  }
  const characterCount = originalCharacterCount + modifiedCharacterCount

  if (
    lineCounts.original > MAX_RENDERED_DIFF_LINES_PER_SIDE ||
    lineCounts.modified > MAX_RENDERED_DIFF_LINES_PER_SIDE
  ) {
    return {
      limited: true,
      reason: 'line-count',
      lineCounts,
      characterCount,
      limits: {
        maxLinesPerSide: MAX_RENDERED_DIFF_LINES_PER_SIDE,
        maxCombinedCharacters: MAX_RENDERED_DIFF_COMBINED_CHARACTERS
      }
    }
  }

  if (characterCount > MAX_RENDERED_DIFF_COMBINED_CHARACTERS) {
    return {
      limited: true,
      reason: 'character-count',
      lineCounts,
      characterCount,
      limits: {
        maxLinesPerSide: MAX_RENDERED_DIFF_LINES_PER_SIDE,
        maxCombinedCharacters: MAX_RENDERED_DIFF_COMBINED_CHARACTERS
      }
    }
  }

  return {
    limited: false,
    lineCounts,
    characterCount
  }
}

/**
 * @ensures sum: result.characterCount === originalContent.length + modifiedContent.length
 * @ensures characters: implies(originalContent.length + modifiedContent.length > 6000000, result.limited && result.reason === 'character-count')
 * @ensures small: implies(originalContent.length + modifiedContent.length < 120000, !result.limited)
 */
export function getLargeDiffRenderLimit({
  originalContent,
  modifiedContent
}: LargeDiffRenderLimitInput): LargeDiffRenderLimit {
  const characterCount = originalContent.length + modifiedContent.length

  if (characterCount > MAX_RENDERED_DIFF_COMBINED_CHARACTERS) {
    return {
      limited: true,
      reason: 'character-count',
      lineCounts: null,
      characterCount,
      limits: {
        maxLinesPerSide: MAX_RENDERED_DIFF_LINES_PER_SIDE,
        maxCombinedCharacters: MAX_RENDERED_DIFF_COMBINED_CHARACTERS
      }
    }
  }

  const originalLineCount = countLinesEmptyAsZeroUpToLimit(
    originalContent,
    MAX_RENDERED_DIFF_LINES_PER_SIDE
  )
  const modifiedLineCount = countLinesEmptyAsZeroUpToLimit(
    modifiedContent,
    MAX_RENDERED_DIFF_LINES_PER_SIDE
  )

  if (originalLineCount.exceeded || modifiedLineCount.exceeded) {
    return {
      limited: true,
      reason: 'line-count',
      lineCounts: {
        original: originalLineCount.count,
        modified: modifiedLineCount.count
      },
      lineCountsAreMinimum: {
        original: originalLineCount.exceeded,
        modified: modifiedLineCount.exceeded
      },
      characterCount,
      limits: {
        maxLinesPerSide: MAX_RENDERED_DIFF_LINES_PER_SIDE,
        maxCombinedCharacters: MAX_RENDERED_DIFF_COMBINED_CHARACTERS
      }
    }
  }

  return {
    limited: false,
    lineCounts: {
      original: originalLineCount.count,
      modified: modifiedLineCount.count
    },
    characterCount
  }
}

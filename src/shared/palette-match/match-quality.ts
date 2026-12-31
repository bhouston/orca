/** Per-token match strength, ordered best to worst. */
const PALETTE_MATCH_QUALITIES = [
  'field-exact',
  'word-exact',
  'field-prefix',
  'word-prefix',
  'boundary-substring',
  'literal-substring',
  'compact',
  'typo'
] as const

export type PaletteMatchQuality = (typeof PALETTE_MATCH_QUALITIES)[number]

/**
 * @ensures result === (quality === 'typo')
 */
function isFuzzyPaletteMatchQuality(quality: PaletteMatchQuality): boolean {
  return quality === 'typo'
}

/**
 * @ensures result === (quality === 'field-exact' || quality === 'word-exact')
 */
function isExactPaletteMatchQuality(quality: PaletteMatchQuality): boolean {
  return quality === 'field-exact' || quality === 'word-exact'
}

/**
 * @ensures result === (quality === 'field-prefix' || quality === 'word-prefix' || quality === 'boundary-substring')
 */
function isPrefixOrBoundaryPaletteMatchQuality(quality: PaletteMatchQuality): boolean {
  return quality === 'field-prefix' || quality === 'word-prefix' || quality === 'boundary-substring'
}

/** Compare sections using coarse shared strengths; raw domain scores are not comparable. */
const PALETTE_RESULT_QUALITY_CLASSES = [
  'exact-intent',
  'exact-visible',
  'visible-prefix',
  'exact-evidence',
  'partial-evidence',
  'fuzzy-evidence'
] as const

export type PaletteResultQualityClass = (typeof PALETTE_RESULT_QUALITY_CLASSES)[number]

const CLASS_RANK = new Map<PaletteResultQualityClass, number>(
  PALETTE_RESULT_QUALITY_CLASSES.map((value, index) => [value, index])
)

export function paletteResultQualityClassRank(value: PaletteResultQualityClass): number {
  return CLASS_RANK.get(value) ?? PALETTE_RESULT_QUALITY_CLASSES.length
}

/**
 * Maps the worst token quality plus evidence usage onto the shared class.
 * @ensures typo: implies(args.worstQuality === 'typo', result === 'fuzzy-evidence')
 * @ensures never: result !== 'exact-intent'
 * @ensures exact: implies(args.worstQuality === 'field-exact' && !args.usesSupportingEvidence && !args.isContainerOnly, result === 'exact-visible')
 * @ensures evidence: implies(args.usesSupportingEvidence, result === 'fuzzy-evidence' || result === 'exact-evidence' || result === 'partial-evidence')
 */
export function resolvePaletteResultQualityClass(args: {
  worstQuality: PaletteMatchQuality
  usesSupportingEvidence: boolean
  isContainerOnly?: boolean
}): PaletteResultQualityClass {
  const worstQuality = args.worstQuality
  const usesSupportingEvidence = args.usesSupportingEvidence
  const isContainerOnly = args.isContainerOnly
  if (isFuzzyPaletteMatchQuality(worstQuality)) {
    return 'fuzzy-evidence'
  }
  if (isContainerOnly) {
    return isExactPaletteMatchQuality(worstQuality) ? 'exact-evidence' : 'partial-evidence'
  }
  if (usesSupportingEvidence) {
    return isExactPaletteMatchQuality(worstQuality) ? 'exact-evidence' : 'partial-evidence'
  }
  if (isExactPaletteMatchQuality(worstQuality)) {
    return 'exact-visible'
  }
  if (isPrefixOrBoundaryPaletteMatchQuality(worstQuality)) {
    return 'visible-prefix'
  }
  return 'partial-evidence'
}

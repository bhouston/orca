export const COMBINED_DIFF_FILE_TREE_MIN_WIDTH = 200
export const COMBINED_DIFF_FILE_TREE_DEFAULT_WIDTH = 256
export const COMBINED_DIFF_FILE_TREE_MIN_DIFF_WIDTH = 200
export const COMBINED_DIFF_FILE_TREE_MAX_WIDTH = 640
export const COMBINED_DIFF_FILE_TREE_RESIZE_STEP = 16

/**
 * @ensures ordered: 0 <= result.minWidth && result.minWidth <= result.maxWidth && result.maxWidth <= 640
 * @ensures unknown: implies(!Number.isFinite(containerWidth) || containerWidth <= 0, result.minWidth === 200 && result.maxWidth === 640)
 * @ensures roomy: implies(Number.isFinite(containerWidth) && containerWidth >= 400, result.minWidth === 200 && result.maxWidth === Math.min(640, containerWidth - 200))
 * @ensures narrow: implies(containerWidth > 0 && containerWidth < 400, result.minWidth === result.maxWidth && result.maxWidth === Math.floor(containerWidth / 2))
 */
export function computeCombinedDiffFileTreeWidthBounds(containerWidth: number): {
  maxWidth: number
  minWidth: number
} {
  // Hidden panes measure zero; treat it as unknown so stored width cannot shrink.
  if (!Number.isFinite(containerWidth) || containerWidth <= 0) {
    return {
      maxWidth: COMBINED_DIFF_FILE_TREE_MAX_WIDTH,
      minWidth: COMBINED_DIFF_FILE_TREE_MIN_WIDTH
    }
  }

  const fittedMax = Math.min(
    COMBINED_DIFF_FILE_TREE_MAX_WIDTH,
    containerWidth - COMBINED_DIFF_FILE_TREE_MIN_DIFF_WIDTH
  )
  if (fittedMax >= COMBINED_DIFF_FILE_TREE_MIN_WIDTH) {
    return { maxWidth: fittedMax, minWidth: COMBINED_DIFF_FILE_TREE_MIN_WIDTH }
  }

  // Below both minimums, divide evenly rather than push the diff outside its container.
  const shared = Math.max(0, Math.floor(containerWidth / 2))
  return { maxWidth: shared, minWidth: shared }
}

/**
 * @ensures notANumber: implies(typeof width !== 'number', Object.is(result, fallback))
 * @ensures bounded: implies(typeof width === 'number' && Number.isFinite(width), 0 <= result && result <= 640)
 * @ensures fits: implies(typeof width === 'number' && Number.isFinite(width) && containerWidth !== undefined && Number.isFinite(containerWidth) && containerWidth >= 400, result <= containerWidth - 200)
 * @ensures kept: implies(typeof width === 'number' && width >= 200 && width <= 640 && containerWidth === undefined, result === width)
 */
export function clampCombinedDiffFileTreeWidth(
  width: unknown,
  containerWidth?: number,
  fallback = COMBINED_DIFF_FILE_TREE_DEFAULT_WIDTH
): number {
  if (typeof width !== 'number' || !Number.isFinite(width)) {
    return fallback
  }

  // An unknown container has the bounds of a hidden pane.
  const { maxWidth, minWidth } = computeCombinedDiffFileTreeWidthBounds(
    containerWidth ?? Number.NaN
  )

  return Math.min(maxWidth, Math.max(minWidth, width))
}

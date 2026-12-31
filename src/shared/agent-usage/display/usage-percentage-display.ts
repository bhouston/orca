export type UsagePercentageDisplay = 'used' | 'remaining'

// Why: missing settings preserve the consumption-meter behavior introduced in #8167.
export const DEFAULT_USAGE_PERCENTAGE_DISPLAY = 'used'

/**
 * @ensures known: implies(value === 'used' || value === 'remaining', result === value)
 * @ensures otherwise: implies(value !== 'used' && value !== 'remaining', result === 'used')
 */
export function normalizeUsagePercentageDisplay(value: unknown): UsagePercentageDisplay {
  return value === 'used' || value === 'remaining' ? value : DEFAULT_USAGE_PERCENTAGE_DISPLAY
}

// Share clamp/round for bar and label; finite raw and pre-clamped inputs then display identically (#7574).
/**
 * @ensures range: 0 <= result && result <= 100 && Number.isInteger(result)
 * @ensures invalid: implies(!Number.isFinite(usedPercent), result === 0)
 * @ensures nearest: implies(usedPercent >= 0 && usedPercent <= 100, result === Math.round(usedPercent))
 * @ensures below: implies(usedPercent < 0, result === 0)
 * @ensures above: implies(usedPercent > 100 && Number.isFinite(usedPercent), result === 100)
 */
export function clampUsedPercent(usedPercent: number): number {
  if (!Number.isFinite(usedPercent)) {
    return 0
  }
  return Math.max(0, Math.min(100, Math.round(usedPercent)))
}

/** Used % at which usage turns yellow (20% or less left). */
export const USAGE_WARNING_PERCENT = 80
/** Used % at which usage turns red (10% or less left). */
export const USAGE_URGENT_PERCENT = 90

export type UsageHealthTone = 'healthy' | 'warning' | 'urgent'

/**
 * Tone always follows consumption, whichever percentage the user chose to display.
 * @ensures urgent: (result === 'urgent') === (Number.isFinite(usedPercent) && usedPercent >= 89.5)
 * @ensures warning: (result === 'warning') === (usedPercent >= 79.5 && usedPercent < 89.5)
 */
export function getUsageHealthTone(usedPercent: number): UsageHealthTone {
  const used = clampUsedPercent(usedPercent)
  if (used >= USAGE_URGENT_PERCENT) {
    return 'urgent'
  }
  if (used >= USAGE_WARNING_PERCENT) {
    return 'warning'
  }
  return 'healthy'
}

/**
 * @ensures invalid: implies(!Number.isFinite(usedPercent), result === 0)
 * @ensures used: implies(display === 'used' && usedPercent >= 0 && usedPercent <= 100, result === Math.round(usedPercent))
 */
export function getDisplayedUsagePercentage(
  usedPercent: number,
  display: UsagePercentageDisplay
): number {
  if (!Number.isFinite(usedPercent)) {
    // Why: invalid provider data must not be presented as 100% remaining capacity.
    return 0
  }
  const boundedUsedPercent = Math.min(100, Math.max(0, usedPercent))
  // Round used before complementing so raw and pre-rounded inputs agree: 20.5 becomes 79 remaining, not 80 (#7574).
  const roundedUsedPercent = Math.round(boundedUsedPercent)
  return display === 'used' ? roundedUsedPercent : 100 - roundedUsedPercent
}

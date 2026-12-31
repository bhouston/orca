/**
 * Format usage-window duration; retain 10080 minutes → wk compatibility with the original status bar.
 * @numeric int
 * @ensures week: implies(windowMinutes === 10080, result === 'wk')
 * @ensures session: implies(windowMinutes === 300, result === '5h')
 * @ensures hour: implies(windowMinutes === 60, result === '1h')
 * @ensures day: implies(windowMinutes === 1440, result === '1d')
 * @ensures short: implies(windowMinutes < 60, result === `${windowMinutes}m`)
 */
export function formatWindowLabel(windowMinutes: number): string {
  if (windowMinutes === 10080) {
    return 'wk'
  }
  if (windowMinutes === 300) {
    return '5h'
  }
  if (windowMinutes === 60) {
    return '1h'
  }
  if (windowMinutes < 60) {
    return `${windowMinutes}m`
  }
  if (windowMinutes % (60 * 24 * 7) === 0) {
    return `${windowMinutes / (60 * 24 * 7)}wk`
  }
  if (windowMinutes % (60 * 24) === 0) {
    return `${windowMinutes / (60 * 24)}d`
  }
  if (windowMinutes % 60 === 0) {
    return `${windowMinutes / 60}h`
  }
  return `${windowMinutes}m`
}

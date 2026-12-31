import type { RgOutputMode } from './quick-open-filter'

/**
 * @ensures implies(rawLine === translatedLine && !rawLine.startsWith('/') && rawLine === '', result.kind === 'cwd-relative')
 */
export function getQuickOpenRgOutputMode(
  rawLine: string,
  translatedLine: string,
  rootPath: string
): RgOutputMode {
  return translatedLine !== rawLine ||
    rawLine.startsWith('/') ||
    /^[A-Za-z]:[\\/]/.test(rawLine) ||
    rawLine.startsWith('\\\\')
    ? { kind: 'absolute', rootPath }
    : { kind: 'cwd-relative' }
}

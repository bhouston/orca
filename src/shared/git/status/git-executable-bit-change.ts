import type { GitExecutableBitChange } from './git-status-types'

/**
 * @ensures added: implies(oldMode === '100644' && newMode === '100755', result.executableBitChange === 'added')
 * @ensures removed: implies(oldMode === '100755' && newMode === '100644', result.executableBitChange === 'removed')
 * @ensures same: implies(oldMode === newMode, result.executableBitChange === undefined)
 */
export function gitExecutableBitChange(oldMode: string, newMode: string): GitExecutableBitChange {
  if (oldMode === '100644' && newMode === '100755') {
    return { executableBitChange: 'added' }
  }
  if (oldMode === '100755' && newMode === '100644') {
    return { executableBitChange: 'removed' }
  }
  return {}
}

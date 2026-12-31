const REF_PREFIX = 'refs/'
const LOCAL_BRANCH_REF_PREFIX = 'refs/heads/'
const WORKTREE_REF_PREFIXES = ['refs/bisect/', 'refs/rewritten/', 'refs/worktree/']
const FORBIDDEN_REF_CHARS = '~^:?*[\\'

/**
 * @ensures implies(ref === '', result === false)
 */
function hasForbiddenRefChar(ref: string): boolean {
  /**
   * @invariant 0 <= index && index <= ref.length
   * @decreases ref.length - index
   */
  for (let index = 0; index < ref.length; index++) {
    const char = ref[index]
    const code = ref.charCodeAt(index)
    if (code <= 0x20 || code === 0x7f || FORBIDDEN_REF_CHARS.includes(char)) {
      return true
    }
  }
  return false
}

/**
 * @ensures prefix: implies(result, ref.startsWith('refs/'))
 * @ensures end: implies(result, !ref.endsWith('/') && !ref.endsWith('.'))
 * @ensures dots: implies(result, !ref.includes('..') && !ref.includes('@{'))
 */
export function isSafeGitRefName(ref: string): boolean {
  if (!ref.startsWith(REF_PREFIX) || ref.endsWith('/') || ref.endsWith('.')) {
    return false
  }
  if (ref.includes('..') || ref.includes('@{') || hasForbiddenRefChar(ref)) {
    return false
  }
  const parts = ref.split('/')
  return (
    parts.length >= 2 &&
    parts.every(
      (part) =>
        part.length > 0 &&
        part !== '.' &&
        part !== '..' &&
        !part.startsWith('.') &&
        !part.endsWith('.lock')
    )
  )
}

export function isSafeGitStatusUpstreamRef(ref: string): boolean {
  return (
    isSafeGitRefName(ref) &&
    ref !== 'refs/heads' &&
    !ref.startsWith(LOCAL_BRANCH_REF_PREFIX) &&
    !WORKTREE_REF_PREFIXES.some((prefix) => ref === prefix.slice(0, -1) || ref.startsWith(prefix))
  )
}

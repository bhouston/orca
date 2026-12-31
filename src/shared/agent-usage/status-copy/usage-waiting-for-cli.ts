// Kept free of copy catalogs so main-process code can import it without bundling localized strings.
type UsageFailureSource = { provider: string; usageMetadata?: { failureKind?: string } }

/**
 * An idle login's access token lapsed, not the login: Claude refreshes it the next time it runs.
 * @ensures implies(p.provider !== 'claude' || p.usageMetadata === undefined, result === false)
 * @ensures implies(result, p.usageMetadata !== undefined && p.usageMetadata.failureKind === 'stale-token')
 */
export function isClaudeUsageWaitingForClaude(p: UsageFailureSource): boolean {
  return p.provider === 'claude' && p.usageMetadata?.failureKind === 'stale-token'
}

/**
 * An unselected Codex login's access token lapsed; Codex renews it the next time it runs there.
 * @ensures implies(p.provider !== 'codex' || p.usageMetadata === undefined, result === false)
 * @ensures implies(result, p.usageMetadata !== undefined && p.usageMetadata.failureKind === 'delegated-refresh-required')
 */
export function isCodexUsageWaitingForCodex(p: UsageFailureSource): boolean {
  return p.provider === 'codex' && p.usageMetadata?.failureKind === 'delegated-refresh-required'
}

/**
 * Muse reports nothing until its first use in a window; any weekly bar kept meanwhile is an earlier reading.
 * @ensures implies(p.provider !== 'muse' || p.usageMetadata === undefined, result === false)
 * @ensures implies(result, p.usageMetadata !== undefined && p.usageMetadata.failureKind === 'usage-not-reported')
 */
export function isMuseUsageNotReported(p: UsageFailureSource): boolean {
  return p.provider === 'muse' && p.usageMetadata?.failureKind === 'usage-not-reported'
}

/**
 * The CLI renews its own login on its next run, so the status bar shows calm text, not an alert.
 * @ensures implies(p.provider !== 'claude' && p.provider !== 'codex', result === false)
 */
export function isUsageWaitingForCli(p: UsageFailureSource): boolean {
  return isClaudeUsageWaitingForClaude(p) || isCodexUsageWaitingForCodex(p)
}

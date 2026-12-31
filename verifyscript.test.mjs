import { findCounterexample } from '@verifyscript/core'
import { shouldIgnoreTrimWhitespace } from './src/shared/source-control/diff/diff-whitespace.ts'
import { clampUsedPercent } from './src/shared/agent-usage/display/usage-percentage-display.ts'

const checks = [
  findCounterexample(
    (integer) => ({ value: [true, false, undefined][integer(0, 2)] }),
    ({ value }) => value === true ? shouldIgnoreTrimWhitespace(value) === false : shouldIgnoreTrimWhitespace(value) === true,
    { numRuns: 5000 }
  ),
  findCounterexample(
    (integer) => ({ value: [NaN, Infinity, -Infinity, integer(-1000, 1000) / 10][integer(0, 3)] }),
    ({ value }) => {
      const result = clampUsedPercent(value)
      return result >= 0 && result <= 100 && (value !== value ? result === 0 : true) && (value === 0 ? result === 0 : true) && (value === 100 ? result === 100 : true) && (value >= 0 && value <= 100 ? result >= value - 0.5 && result <= value + 0.5 : true)
    },
    { numRuns: 5000 }
  )
]
for (const failure of checks) {
  if (failure) throw new Error(JSON.stringify(failure))
}
console.log('Generated input checks passed (5,000 runs each).')

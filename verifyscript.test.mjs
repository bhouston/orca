import { findCounterexample } from '@verifyscript/core'
import { shouldIgnoreTrimWhitespace } from './src/shared/source-control/diff/diff-whitespace.ts'
import { clampUsedPercent, getUsageHealthTone } from './src/shared/agent-usage/display/usage-percentage-display.ts'

import { countLinesWithoutAllocation } from './src/renderer/src/components/editor/diff/sections/diff-line-stats.ts'

import { parseUsageNumber } from './src/main/rate-limits/providers/usage-number.ts'

const checks = [
  findCounterexample(
    (integer) => ({ value: [true, false, undefined][integer(0, 2)] }),
    ({ value }) => value === true ? shouldIgnoreTrimWhitespace(value) === false : shouldIgnoreTrimWhitespace(value) === true,
    { numRuns: 5000 }
  ),
  findCounterexample(
    (integer) => ({ value: [NaN, Infinity, -Infinity, 0, 80, 90, 100, integer(-1000, 1000) / 10][integer(0, 7)] }),
    ({ value }) => {
      const result = clampUsedPercent(value)
      return result >= 0 && result <= 100 && (value !== value ? result === 0 : true) && (value === 0 ? result === 0 : true) && (value === 100 ? result === 100 : true) && (value === 80 ? result === 80 : true) && (value === 90 ? result === 90 : true) && (value >= 0 && value <= 100 ? result >= value - 0.5 && result <= value + 0.5 : true)
    },
    { numRuns: 5000 }
  ),
  findCounterexample(
    (integer) => ({ value: [0, 80, 90, integer(-1000, 1000) / 10][integer(0, 3)] }),
    ({ value }) => {
      const result = getUsageHealthTone(value)
      return (value === 0 ? result === 'healthy' : true) && (value === 80 ? result === 'warning' : true) && (value === 90 ? result === 'urgent' : true) && (value >= 0 && value < 79.5 ? result === 'healthy' : true) && (value >= 80.5 && value < 89.5 ? result === 'warning' : true) && (value >= 90.5 && value <= 100 ? result === 'urgent' : true)
    },
    { numRuns: 5000 }
  ),
  findCounterexample(
    (integer) => ({ content: Array.from({ length: integer(0, 40) }, () => ['a', '\n', '\r'][integer(0, 2)]).join('') }),
    ({ content }) => {
      const result = countLinesWithoutAllocation(content)
      return result >= 0 && result <= content.length
    },
    { numRuns: 5000 }
  ),
  findCounterexample(
    (integer) => ({ value: [NaN, Infinity, -Infinity, null, undefined, '', '5', Symbol(), integer(-1000, 1000) / 10][integer(0, 8)] }),
    ({ value }) => {
      const result = parseUsageNumber(value)
      return (typeof value === 'number' && Number.isFinite(value) ? result === value : true) && (typeof value === 'number' && !Number.isFinite(value) ? result === null : true) && (value === '' ? result === null : true) && (typeof value !== 'number' && typeof value !== 'string' ? result === null : true)
    },
    { numRuns: 5000 }
  )
]
for (const failure of checks) {
  if (failure) throw new Error(JSON.stringify(failure))
}
console.log('Generated input checks passed (5,000 runs each).')

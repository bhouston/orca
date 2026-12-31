# VerifyScript study

Run `pnpm verify` to check the contracts. VerifyScript 0.0.24 verifies 207 functions and reports no diagnostics.

The study covers all functions in these folders of `src/shared`: `agent-usage`, `automations/scheduling`, `clipboard`, `git/history`, `git/status`, `palette-match`, `quick-open`, `source-control/diff` and `text`. The contracts are in the comments of the functions. They state ranges, limits, results for special inputs and rules for accepted values. Some state only part of what a function does. The rest of Orca was not studied.

`pnpm exec tsx verifyscript.test.mjs` checks 71 more properties with inputs that VerifyScript generates. They cover many functions that `pnpm verify` cannot check yet, but they prove nothing.

A few functions were rewritten in small steps so that they can be checked. They behave as before.

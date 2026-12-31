# VerifyScript study (in progress)

Run `pnpm verify` to check the current contracts. VerifyScript 0.0.24 verifies three functions: whitespace handling for diffs, the usage percentage clamp, and selected usage health thresholds. These checks do not cover the rest of Orca. Run `node verifyscript.test.mjs` to exercise these guarantees with generated inputs.

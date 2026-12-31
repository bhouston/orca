# VerifyScript study (in progress)

Run `pnpm verify` to check the current contracts. VerifyScript 0.0.24 verifies five functions: whitespace handling for diffs, the usage percentage clamp, selected usage health thresholds, a range bound on a diff line counter, and selected cases of usage number parsing. These checks do not cover the rest of Orca. Run `pnpm exec tsx verifyscript.test.mjs` to exercise these guarantees with generated inputs.

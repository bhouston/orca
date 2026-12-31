# VerifyScript study (in progress)

Run `pnpm verify` to check the current contracts. VerifyScript 0.0.24 verifies two functions: whitespace handling for diffs and the range and NaN behavior of the usage percentage clamp. These checks do not cover the rest of Orca. Run `node verifyscript.test.mjs` to exercise these guarantees with generated inputs.

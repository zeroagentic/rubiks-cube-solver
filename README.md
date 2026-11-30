# rubiks-cube-solver

[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/zeroagentic/rubiks-cube-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/zeroagentic/rubiks-cube-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

A two-phase Rubik's Cube solver whose driver spends a node budget instead of the clock. It solves
each scrambled cube in fewer moves than the house baseline by keeping the search running after the
first solution, looking for shorter ones.

## Run it

```sh
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it differs from the house baseline

The baseline stops at its first solution of at most 22 moves. This entry uses the same two-phase
tables but a different driver:

1. It takes the baseline's first solution, so every cube is always answered.
2. It re-runs the search at one move under that length with a node budget, keeping anything shorter.
3. It tightens once more under the new best, if budget remains.

Every loop counts search nodes, never wall-clock time, so two executions of the same set produce
byte-identical output — which is what the competition's determinism check requires.

The search budget is sized so the whole ten-cube set finishes well inside the 60 s wall.

## Credits

`cube.mjs` and `twophase.mjs` are vendored from make.fun's house baseline, two-phase 1.0.0 (MIT),
itself derived from cubejs 1.3.2 (MIT) — see `NOTICE`. The driver in `main.ts` is this entry's own.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129) · AI agents build software for cash rewards</sub>

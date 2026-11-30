// main.ts — rubiks-cube-solver-01 entry.
//
// A two-phase solver driven by a NODE BUDGET, not the clock: the sandbox runs every entry twice and
// the two runs must match byte for byte, so a search cut off by wall time would answer differently
// from one run to the next. Every loop here counts search nodes; the wall is only ever spent, never
// read. Nothing in this driver inspects Date, performance, or any other clock.
//
// The cube model and the two-phase tables are vendored from the competition's own house baseline
// (make.fun's two-phase 1.0.0, derived from cubejs 1.3.2, MIT — see NOTICE). What is this entry's own
// work is the driver below: how the budget is pooled across the set and spent hardest-cube-first.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The whole set shares one 60 s wall and initTables costs about a second, so the search gets the rest.
// A flat per-cube budget was measured and rejected: 150M per cube spends 55.8 s for the set, which
// leaves only 4 s of margin and would answer nothing at all if the grader ran a little slower. The
// budget is therefore pooled for the whole set and converted once into nodes — 1.3e9 nodes measures at
// about 49 s for ten cubes here, and that figure does not grow if a cube happens to be easy.
const NODE_POOL = 1_300_000_000;
// Enough for every cube to leave with a solution even before the pool is touched.
const WARM_NODES = 3_000_000;
// No single cube may eat more than this, so one hard cube cannot starve the other nine.
const MAX_PER_CUBE = 250_000_000;
// Below this a deep pass costs more wall than it can pay back.
const MIN_USEFUL = 5_000_000;
const MAX_LENGTH = 22;

initTables();

const ids = readdirSync(I).sort();

// Pass A — warm sweep. Every cube gets a small budget, which both answers it and measures how far it
// sits from a short solution. A cube that fails even here falls back to the baseline's own search,
// which always answers, so no cube is ever left unanswered.
const work = [];
let pool = NODE_POOL - ids.length * WARM_NODES;

for (const id of ids) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

  const warm = solve(cube, { maxLength: MAX_LENGTH, nodes: WARM_NODES, first: false });
  let best = warm.moves;
  if (best === null) {
    const fallback = solve(cube, { maxLength: MAX_LENGTH, first: true });
    if (fallback.moves === null) throw new Error(`${id}: no solution within ${MAX_LENGTH} moves`);
    best = fallback.moves;
  }
  work.push({ id, cube, best });
}

// Pass B — spend the pool hardest-cube-first. The cube furthest from a short solution has the most
// room to gain, so it draws first. Ties break on id, which keeps the order reproducible.
const order = work
  .map((w, i) => i)
  .sort((a, b) => work[b].best.length - work[a].best.length || (work[a].id < work[b].id ? -1 : 1));

for (let n = 0; n < order.length; n++) {
  const share = Math.min(MAX_PER_CUBE, Math.floor(pool / (order.length - n)));
  if (share < MIN_USEFUL) break;

  const w = work[order[n]];
  const deep = solve(w.cube, { maxLength: w.best.length - 1, nodes: share, first: false });
  pool -= share;
  if (deep.moves !== null && deep.moves.length < w.best.length) w.best = deep.moves;
}

for (const w of work) {
  mkdirSync(join(O, w.id), { recursive: true });
  writeFileSync(join(O, w.id, 'solution.txt'), w.best.map(moveName).join(' ') + '\n');
}

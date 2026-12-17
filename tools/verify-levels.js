// Checks every level for fairness, using the real game physics.
//
//   node tools/verify-levels.js        summary of all levels
//   node tools/verify-levels.js 4      every jump in level 4, with its window
//
// For each jump the best route needs, the "window" is how many frames
// (1/60 s) you can start that jump in and still survive. Each level declares
// a difficulty tier, and every window must meet the tier's minimum:
const MIN_WINDOW = { easy: 10, normal: 8, hard: 6 };   // frames: 167 / 133 / 100 ms
const FIRST_JUMP_MIN = 60;      // no jump needed in the first second after starting
const RISER_READY_MIN = 36;     // rising pillars finish rising >= 0.6 s before you reach them

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const core = require('../levelsPage/shared/game.js');
const { analyse } = require('./fairness.js');

const dir = path.join(__dirname, '..', 'levelsPage', 'levels');
const load = (file) => {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(dir, file), 'utf8'), sandbox, { filename: file });
  return sandbox.window;
};
const registry = load('registry.js').DASH_LEVELS;
const only = parseInt(process.argv[2], 10);

let failures = 0;
const rows = [];
registry.forEach((entry, i) => {
  const n = i + 1;
  if (only && n !== only) return;
  const def = load(entry.file).DASH_LEVEL;
  const problems = [];
  const min = MIN_WINDOW[def.difficulty];
  if (!min) problems.push(`difficulty must be one of ${Object.keys(MIN_WINDOW).join(', ')}`);

  for (const o of core.buildLevel(def)) {
    if (o.type === 'riser') {
      const ready = (o.lead - o.span) / def.speed;
      if (ready < RISER_READY_MIN) problems.push(`riser at x=${o.x} finishes rising only ${Math.round(ready)} frames before you reach it`);
    }
  }

  const r = analyse(def);
  if (!r.beatable) {
    problems.push(`IMPOSSIBLE: every run dies by x=${r.furthest}`);
  } else {
    const widths = r.jumps.map((j) => j.width);
    const tight = r.jumps.filter((j) => j.width < min);
    tight.forEach((j) => problems.push(`jump at x=${j.x} has a ${j.width}-frame window (tier minimum ${min})`));
    if (r.jumps.length && r.jumps[0].frame < FIRST_JUMP_MIN) {
      problems.push(`first jump is needed after only ${r.jumps[0].frame} frames`);
    }
    const sorted = [...widths].sort((a, b) => a - b);
    rows.push({
      n, name: entry.name, tier: def.difficulty, speed: def.speed,
      secs: r.seconds.toFixed(1), jumps: widths.length,
      perTen: (widths.length / r.seconds * 10).toFixed(1),
      min: sorted[0] ?? '-', median: sorted[Math.floor(sorted.length / 2)] ?? '-',
      ok: problems.length === 0,
    });
    if (only) {
      console.log(`Level ${n} "${entry.name}" — ${def.difficulty}, speed ${def.speed}, ${r.seconds.toFixed(1)} s`);
      r.jumps.forEach((j, k) => console.log(
        `  jump ${String(k + 1).padStart(2)} at x=${String(j.x).padStart(5)}  window ${String(j.width).padStart(3)} frames` +
        (j.width < min ? '   <-- too tight' : '')));
    }
  }
  if (problems.length) {
    failures++;
    console.log(`Level ${n} "${entry.name}":`);
    problems.forEach((p) => console.log('   ✗ ' + p));
  }
});

if (rows.length) {
  console.log('\n  #  name              tier    speed  length  jumps  per10s  min  median  result');
  for (const r of rows) {
    console.log(
      `${String(r.n).padStart(3)}  ${r.name.padEnd(16)}  ${r.tier.padEnd(6)}  ${String(r.speed).padEnd(5)}  ` +
      `${(r.secs + 's').padStart(6)}  ${String(r.jumps).padStart(5)}  ${r.perTen.padStart(6)}  ${String(r.min).padStart(3)}  ` +
      `${String(r.median).padStart(6)}  ${r.ok ? 'OK' : 'FAIL'}`);
  }
  console.log(`\nWindows are in frames (1/60 s). Tier minimums: easy ${MIN_WINDOW.easy}, normal ${MIN_WINDOW.normal}, hard ${MIN_WINDOW.hard}.`);
}
process.exit(failures ? 1 : 0);

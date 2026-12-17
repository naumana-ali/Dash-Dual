// Fairness analysis for Dash Duel levels, using the real game physics.
//
// It explores every possible run (jump / don't jump on each 60Hz step), marks
// which states can still reach the flag, then walks the most forgiving route
// a player could take. For every jump that route needs it measures the
// *timing window*: how many consecutive frames the jump can start in and
// still lead to a win. 1 frame = 1/60 s ≈ 17 ms.
//
// Rough feel of a window:  ≤3 frames = pixel-perfect, 5 = tight,
// 8 = comfortable, 12+ = relaxed.

const core = require('../levelsPage/shared/game.js');

// The game buffers a tap for this many steps, so a window that opens the
// moment you land is effectively wider: pressing slightly early still works.
const BUFFER_STEPS = 8;

function keyOf(s) {
  return s.y.toFixed(2) + '|' + s.vy.toFixed(2) + '|' + (s.grounded ? 1 : 0) + '|' + (s.on == null ? -1 : s.on);
}

// Build the full reachable state graph, frame by frame.
function explore(def) {
  const objects = core.buildLevel(def);
  const frames = [];
  let cur = new Map();
  const s0 = core.newState();
  cur.set(keyOf(s0), { s: s0, res: [] });
  for (let f = 0; f < 6000 && cur.size; f++) {
    frames.push(cur);
    const next = new Map();
    for (const node of cur.values()) {
      const opts = node.s.grounded ? [false, true] : [false];
      for (const jump of opts) {
        const t = { ...node.s };
        const r = core.step(t, objects, def.speed, jump);
        if (r === 'win') node.res[+jump] = 'W';
        else if (r === 'dead') node.res[+jump] = 'D';
        else {
          const k = keyOf(t);
          if (!next.has(k)) next.set(k, { s: t, res: [] });
          node.res[+jump] = k;
        }
      }
    }
    cur = next;
  }
  // Backward pass: which states can still win?
  for (let f = frames.length - 1; f >= 0; f--) {
    const nextMap = frames[f + 1];
    for (const node of frames[f].values()) {
      node.good = node.res.some((r) => r === 'W' || (r && r !== 'D' && nextMap && nextMap.get(r).good));
    }
  }
  return { frames, objects };
}

function child(frames, f, node, jump) {
  const r = node.res[+jump];
  if (r === 'W' || r === 'D' || r == null) return r || 'D';
  return frames[f + 1].get(r);
}

const isGood = (c) => c === 'W' || (c && c !== 'D' && c.good);

// Walk the most forgiving route and record each required jump's window.
function analyse(def) {
  const { frames } = explore(def);
  const startNode = frames[0].values().next().value;
  if (!startNode.good) return { beatable: false, furthest: furthestX(frames) };

  const jumps = [];
  let f = 0, node = startNode, landedAt = 0;
  while (node !== 'W') {
    if (!node.s.grounded) {
      const c = child(frames, f, node, false);
      f++;
      if (c !== 'W' && c.s.grounded) landedAt = f;
      node = c;
      continue;
    }
    // Run along the ground without jumping, noting where a jump would work.
    const chain = [];
    let n = node, g = f, runEnd;
    while (true) {
      chain.push({ n, f: g });
      const c = child(frames, g, n, false);
      if (c === 'W' || c === 'D' || !c.s.grounded) { runEnd = c; break; }
      n = c; g++;
    }
    if (isGood(runEnd)) {
      // Running on is safe (reaches the flag, or rolls off a ledge safely).
      const last = chain[chain.length - 1];
      f = last.f + 1;
      node = runEnd;
      continue;
    }
    // Must jump somewhere along this run. A jump "clears" the danger if,
    // with no further input, it carries the player past the frame where
    // running would have died, into a state that can still win.
    let deathFrame = chain[chain.length - 1].f + 1;
    for (let c = runEnd; c !== 'D' && c !== 'W'; deathFrame++) c = child(frames, deathFrame, c, false);
    const good = chain.map(({ n, f: g }) => {
      let c = child(frames, g, n, true), h = g + 1;
      while (c !== 'W' && c !== 'D' && h <= deathFrame) { c = child(frames, h, c, false); h++; }
      return isGood(c);
    });
    const windows = [];
    for (let i = 0; i < good.length; i++) {
      if (!good[i]) continue;
      let j = i;
      while (j + 1 < good.length && good[j + 1]) j++;
      const opensOnLanding = i === 0 && chain[0].f === landedAt && landedAt > 0;
      windows.push({ from: i, to: j, width: j - i + 1 + (opensOnLanding ? BUFFER_STEPS : 0), raw: j - i + 1 });
      i = j;
    }
    // Several separate windows can clear it (e.g. jump from a ledge or from
    // the ground); assume the player finds the most forgiving one.
    if (!windows.length) {
      // No single jump clears it (needs a second press mid-sequence): fall
      // back to the plain "still winnable" frames.
      chain.forEach(({ n, f: g }, i) => { good[i] = isGood(child(frames, g, n, true)); });
      for (let i = 0; i < good.length; i++) {
        if (!good[i]) continue;
        let j = i;
        while (j + 1 < good.length && good[j + 1]) j++;
        windows.push({ from: i, to: j, width: j - i + 1, raw: j - i + 1 });
        i = j;
      }
    }
    windows.sort((a, b) => b.width - a.width || b.from - a.from);
    const w = windows[0];
    const mid = Math.floor((w.from + w.to) / 2);
    const at = chain[mid];
    jumps.push({
      frame: at.f,
      x: Math.round(at.n.s.scrollX + core.PLAYER_X),
      width: w.width,
      raw: w.raw,
      restBefore: at.f - landedAt,
    });
    f = at.f + 1;
    node = child(frames, at.f, at.n, true);
  }
  return { beatable: true, jumps, frames: f, seconds: f / 60 };
}

function furthestX(frames) {
  const last = frames[frames.length - 1];
  const any = last && last.values().next().value;
  return any ? Math.round(any.s.scrollX + core.PLAYER_X) : 0;
}

module.exports = { analyse, BUFFER_STEPS };

// Level 10 — Final Dash. The finale: the longest, fastest course, built from
// set pieces that combine every mechanic in the game.
window.DASH_LEVEL = {
  difficulty: 'hard',
  speed: 6.8,
  hint: 'The last run. Good luck',
  objects: [
    // opening rhythm
    { type: 'spike',    x:  640, w: 30, h: 30 },
    { type: 'block',    x:  880, w: 40, h: 40 },
    { type: 'spike',    x: 1100, w: 30, h: 30 },
    { type: 'spike',    x: 1130, w: 30, h: 30 },

    // pad up to a high ledge above spikes, with a spike on the ledge
    { type: 'pad',      x: 1400 },
    { type: 'platform', x: 1520, w: 280, lift: 140 },
    { type: 'spike',    x: 1690, w: 30, h: 30, lift: 140 },
    { type: 'spike',    x: 1480, w: 30, h: 30 },
    { type: 'spike',    x: 1510, w: 30, h: 30 },
    { type: 'spike',    x: 1540, w: 30, h: 30 },
    { type: 'spike',    x: 1570, w: 30, h: 30 },
    { type: 'spike',    x: 1600, w: 30, h: 30 },
    { type: 'spike',    x: 1630, w: 30, h: 30 },
    { type: 'spike',    x: 1660, w: 30, h: 30 },
    { type: 'spike',    x: 1690, w: 30, h: 30 },
    { type: 'spike',    x: 1720, w: 30, h: 30 },
    { type: 'spike',    x: 1750, w: 30, h: 30 },

    // quick pits
    { type: 'gap',      x: 2100, w: 100 },
    { type: 'gap',      x: 2380, w: 120 },
    { type: 'gap',      x: 2680, w:  90 },

    // moving stepping stones across a long pit
    { type: 'gap',      x: 3050, w: 640 },
    { type: 'platform', x: 3140, w: 120, lift: 30, move: { amp: 20, every: 600 } },
    { type: 'platform', x: 3350, w: 120, lift: 45, move: { amp: 20, every: 600, phase: 0.5 } },
    { type: 'platform', x: 3560, w: 120, lift: 30, move: { amp: 20, every: 600 } },

    // ceiling corridor: stay low, jump, stay low, jump, jump
    { type: 'block',    x: 4050, w: 180, h: 30, lift: 45 },
    { type: 'spike',    x: 4360, w: 30, h: 30 },
    { type: 'spike',    x: 4560, w: 30, h: 30, lift: 75, flip: true },
    { type: 'spike',    x: 4590, w: 30, h: 30, lift: 75, flip: true },
    { type: 'spike',    x: 4790, w: 30, h: 30 },
    { type: 'block',    x: 5000, w: 40, h: 40 },

    // rising staircase straight into a pit
    { type: 'riser',    x: 5350, w: 150, lift: 40 },
    { type: 'riser',    x: 5500, w: 150, lift: 80 },
    { type: 'gap',      x: 5650, w: 150 },

    // last stretch: bobbing block, spike pair, riser, block
    { type: 'block',    x: 6150, w: 40, h: 30, lift: 25, move: { amp: 25, every: 520, phase: 0.65 } },
    { type: 'spike',    x: 6380, w: 30, h: 30 },
    { type: 'spike',    x: 6410, w: 30, h: 30 },
    { type: 'riser',    x: 6650, w: 120, lift: 50 },
    { type: 'spike',    x: 6900, w: 30, h: 30 },
    { type: 'block',    x: 7120, w: 40, h: 45 },

    { type: 'finish',   x: 7500 },
  ],
};

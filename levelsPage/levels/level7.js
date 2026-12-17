// Level 7 — Moving Parts. Introduces things that move up and down. Their
// whole path is drawn as a faint track, so you can read them from afar.
// move: { amp: px up/down, every: course px per full cycle, phase: 0..1 }
window.DASH_LEVEL = {
  difficulty: 'normal',
  speed: 6.4,
  hint: 'New: moving blocks. Watch their tracks',
  objects: [
    // a block bobbing high overhead: never reaches you on the ground
    { type: 'block',    x:  700, w: 40, h: 40, lift: 100, move: { amp: 30, every: 500 } },

    // bobbing block at jump height: jump it when it's low
    { type: 'block',    x: 1100, w: 40, h: 40, lift: 30, move: { amp: 30, every: 640, phase: 0.75 } },

    // a moving platform carries you over a pit
    { type: 'gap',      x: 1450, w: 320 },
    { type: 'platform', x: 1530, w: 150, lift: 35, move: { amp: 20, every: 700 } },

    // lift up to a high ledge above spikes
    { type: 'platform', x: 1980, w: 170, lift: 60, move: { amp: 30, every: 900, phase: 0.5 } },
    { type: 'platform', x: 2200, w: 220, lift: 140 },
    { type: 'spike',    x: 2160, w: 30, h: 30 },
    { type: 'spike',    x: 2190, w: 30, h: 30 },
    { type: 'spike',    x: 2220, w: 30, h: 30 },
    { type: 'spike',    x: 2250, w: 30, h: 30 },
    { type: 'spike',    x: 2280, w: 30, h: 30 },
    { type: 'spike',    x: 2310, w: 30, h: 30 },
    { type: 'spike',    x: 2340, w: 30, h: 30 },
    { type: 'spike',    x: 2370, w: 30, h: 30 },

    // two crushers that rise and fall over the path
    { type: 'block',    x: 2800, w: 50, h: 50, lift: 70, move: { amp: 45, every: 520, phase: 0.25 } },
    { type: 'block',    x: 3100, w: 40, h: 30, lift: 25, move: { amp: 25, every: 520, phase: 0.58 } },

    // moving stepping stones across a long pit
    { type: 'gap',      x: 3500, w: 620 },
    { type: 'platform', x: 3590, w: 110, lift: 30, move: { amp: 20, every: 600 } },
    { type: 'platform', x: 3800, w: 110, lift: 45, move: { amp: 20, every: 600, phase: 0.5 } },
    { type: 'platform', x: 4000, w: 110, lift: 30, move: { amp: 20, every: 600 } },

    // ground spike under a bobbing block
    { type: 'spike',    x: 4500, w: 30, h: 30 },
    { type: 'block',    x: 4490, w: 50, h: 30, lift: 130, move: { amp: 25, every: 400 } },

    { type: 'finish',   x: 4950 },
  ],
};

// Level 9 — Gauntlet. No new mechanics: everything so far, mixed and
// coming at you faster, with less breathing room between sections.
window.DASH_LEVEL = {
  difficulty: 'hard',
  speed: 6.6,
  hint: 'Everything you’ve learned, back to back',
  objects: [
    { type: 'block',    x:  620, w: 40, h: 40 },
    { type: 'spike',    x:  870, w: 30, h: 30 },
    { type: 'spike',    x:  900, w: 30, h: 30 },

    // pit, then a pad over a wall
    { type: 'gap',      x: 1120, w: 110 },
    { type: 'pad',      x: 1400 },
    { type: 'block',    x: 1490, w: 30, h: 130 },

    // ceiling, then a spike on the way out
    { type: 'block',    x: 1850, w: 200, h: 30, lift: 45 },
    { type: 'spike',    x: 2150, w: 30, h: 30 },

    // moving platform over a pit
    { type: 'gap',      x: 2450, w: 330 },
    { type: 'platform', x: 2530, w: 150, lift: 35, move: { amp: 20, every: 700 } },

    // rising staircase, then a spike pair
    { type: 'riser',    x: 3050, w: 150, lift: 40 },
    { type: 'riser',    x: 3200, w: 150, lift: 80 },
    { type: 'spike',    x: 3520, w: 30, h: 30 },
    { type: 'spike',    x: 3550, w: 30, h: 30 },

    // low hanging spikes, a ground spike, then a block
    { type: 'spike',    x: 3820, w: 30, h: 30, lift: 75, flip: true },
    { type: 'spike',    x: 3850, w: 30, h: 30, lift: 75, flip: true },
    { type: 'spike',    x: 4040, w: 30, h: 30 },
    { type: 'block',    x: 4260, w: 40, h: 40 },

    // risers out of a pit
    { type: 'gap',      x: 4550, w: 440 },
    { type: 'riser',    x: 4650, w: 90, lift: 30 },
    { type: 'riser',    x: 4840, w: 90, lift: 45 },

    // bobbing block, then a spike
    { type: 'block',    x: 5300, w: 40, h: 30, lift: 25, move: { amp: 25, every: 520, phase: 0.3 } },
    { type: 'spike',    x: 5520, w: 30, h: 30 },
    { type: 'spike',    x: 5550, w: 30, h: 30 },

    { type: 'finish',   x: 5950 },
  ],
};

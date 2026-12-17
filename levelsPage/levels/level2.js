// Level 2 — Rising Heights. Pillars: solid from the ground up, so jump on
// top of them rather than running into them. Builds up to staircases.
window.DASH_LEVEL = {
  difficulty: 'easy',
  speed: 6,
  hint: 'Dark green pillars are solid: hop on top',
  objects: [
    // single pillars, getting taller
    { type: 'pillar',   x:  650, w: 100, lift: 35 },
    { type: 'pillar',   x:  980, w: 100, lift: 50 },

    // two-step staircase, then drop back down
    { type: 'pillar',   x: 1320, w: 110, lift: 40 },
    { type: 'pillar',   x: 1430, w: 140, lift: 85 },

    // a platform over a short spike bed
    { type: 'spike',    x: 1850, w: 30, h: 30 },
    { type: 'spike',    x: 1880, w: 30, h: 30 },
    { type: 'spike',    x: 1910, w: 30, h: 30 },
    { type: 'platform', x: 1820, w: 150, lift: 70 },

    // twin pillars with a spike between them
    { type: 'pillar',   x: 2250, w: 120, lift: 45 },
    { type: 'spike',    x: 2400, w: 30, h: 30 },
    { type: 'pillar',   x: 2460, w: 120, lift: 45 },

    // three-step staircase over spikes
    { type: 'pillar',   x: 2850, w: 150, lift: 40 },
    { type: 'pillar',   x: 3000, w: 150, lift: 80 },
    { type: 'pillar',   x: 3150, w: 150, lift: 120 },
    { type: 'spike',    x: 3360, w: 30, h: 30 },
    { type: 'spike',    x: 3390, w: 30, h: 30 },

    { type: 'finish',   x: 3800 },
  ],
};

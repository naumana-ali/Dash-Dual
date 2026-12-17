// Level 4 — Mind the Gap. Introduces pits: no ground, no second chances.
// Small pits first, then stepping stones across wide ones.
window.DASH_LEVEL = {
  difficulty: 'normal',
  speed: 6.2,
  hint: 'New: pits. Jump them, or fall',
  objects: [
    // pits, each a little wider
    { type: 'gap',      x:  650, w:  70 },
    { type: 'gap',      x:  950, w: 100 },
    { type: 'gap',      x: 1280, w: 130 },

    // a platform as a stepping stone over a wide pit
    { type: 'gap',      x: 1650, w: 330 },
    { type: 'platform', x: 1760, w: 110, lift: 30 },

    // pit, then a spike straight after landing
    { type: 'gap',      x: 2250, w: 100 },
    { type: 'spike',    x: 2520, w:  30, h: 30 },

    // pillars rising out of a long pit
    { type: 'gap',      x: 2800, w: 480 },
    { type: 'pillar',   x: 2900, w:  90, lift: 20 },
    { type: 'pillar',   x: 3090, w:  90, lift: 45 },

    // spike right before a pit: one long jump clears both
    { type: 'spike',    x: 3560, w:  30, h: 30 },
    { type: 'gap',      x: 3590, w:  60 },

    // climb out of a pit on ascending platforms
    { type: 'gap',      x: 3950, w: 520 },
    { type: 'platform', x: 4050, w: 100, lift: 30 },
    { type: 'platform', x: 4230, w: 100, lift: 60 },
    { type: 'pillar',   x: 4400, w: 160, lift: 40 },

    { type: 'finish',   x: 4900 },
  ],
};

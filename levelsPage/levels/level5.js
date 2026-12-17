// Level 5 — Spring Loaded. Introduces yellow jump pads: touch one and you're
// launched about twice as high as a normal jump. Pads let the course use
// walls and ledges that a normal jump can't reach.
window.DASH_LEVEL = {
  difficulty: 'normal',
  speed: 6.3,
  hint: 'New: yellow pads launch you high',
  objects: [
    // a pad on open ground, just to feel it
    { type: 'pad',      x:  650 },

    // pad over a wall too tall to jump
    { type: 'pad',      x: 1000 },
    { type: 'block',    x: 1110, w: 40, h: 120 },

    // pad up to a high ledge over a spike bed
    { type: 'pad',      x: 1450 },
    { type: 'platform', x: 1560, w: 220, lift: 130 },
    { type: 'spike',    x: 1600, w: 30, h: 30 },
    { type: 'spike',    x: 1630, w: 30, h: 30 },
    { type: 'spike',    x: 1660, w: 30, h: 30 },
    { type: 'spike',    x: 1690, w: 30, h: 30 },
    { type: 'spike',    x: 1720, w: 30, h: 30 },

    { type: 'spike',    x: 1850, w: 30, h: 30 },

    // pad across a wide pit
    { type: 'gap',      x: 2090, w: 150 },
    { type: 'pad',      x: 2040 },

    // jump onto a pillar that has a pad on top
    { type: 'pillar',   x: 2550, w: 200, lift: 45 },
    { type: 'pad',      x: 2700, lift: 45 },
    { type: 'block',    x: 2790, w: 40, h: 150 },

    { type: 'spike',    x: 3060, w: 30, h: 30 },
    { type: 'spike',    x: 3090, w: 30, h: 30 },

    // pad, land, then a normal jump over spikes, then a pad up to a ledge
    { type: 'pad',      x: 3150 },
    { type: 'spike',    x: 3560, w: 30, h: 30 },
    { type: 'spike',    x: 3590, w: 30, h: 30 },
    { type: 'pad',      x: 3880 },
    { type: 'platform', x: 4000, w: 220, lift: 140 },
    { type: 'block',    x: 4040, w: 40, h: 60 },
    { type: 'block',    x: 4160, w: 40, h: 60 },

    // finale: jump onto a ledge, then its pad clears a spike wall
    { type: 'pillar',   x: 4550, w: 200, lift: 50 },
    { type: 'pad',      x: 4700, lift: 50 },
    { type: 'spike',    x: 4810, w: 30, h: 30 },
    { type: 'block',    x: 4840, w: 60, h: 110 },
    { type: 'spike',    x: 4900, w: 30, h: 30 },

    { type: 'block',    x: 5180, w: 40, h: 40 },

    { type: 'finish',   x: 5550 },
  ],
};

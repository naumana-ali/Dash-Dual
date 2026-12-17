// Level 8 — Uprising. Introduces risers: pillars that grow out of the ground
// as you approach. A dashed outline shows their final height well before
// they rise, and they finish rising about 0.75 s before you reach them.
window.DASH_LEVEL = {
  difficulty: 'hard',
  speed: 6.5,
  hint: 'New: dashed outlines become pillars',
  objects: [
    // a single riser to hop onto
    { type: 'riser',    x:  750, w: 110, lift: 40 },

    // risers forming a two-step staircase
    { type: 'riser',    x: 1150, w: 120, lift: 40 },
    { type: 'riser',    x: 1270, w: 130, lift: 85 },

    // a wall rises: the pad just before it carries you over
    { type: 'pad',      x: 1650 },
    { type: 'riser',    x: 1740, w: 30, lift: 130 },

    // stepping stones rising out of a pit
    { type: 'gap',      x: 2150, w: 480 },
    { type: 'riser',    x: 2250, w: 90, lift: 25 },
    { type: 'riser',    x: 2440, w: 90, lift: 45 },

    // hop from riser to riser over spikes
    { type: 'riser',    x: 2950, w: 80, lift: 50 },
    { type: 'spike',    x: 3060, w: 30, h: 30 },
    { type: 'riser',    x: 3130, w: 80, lift: 50 },
    { type: 'spike',    x: 3240, w: 30, h: 30 },
    { type: 'riser',    x: 3310, w: 80, lift: 50 },

    // ride a long riser under a ceiling (don't jump), then clear a spike
    { type: 'riser',    x: 3750, w: 330, lift: 40 },
    { type: 'block',    x: 3860, w: 150, h: 30, lift: 118 },
    { type: 'spike',    x: 4250, w: 30, h: 30 },

    // rising staircase, then a pit straight after
    { type: 'riser',    x: 4550, w: 150, lift: 40 },
    { type: 'riser',    x: 4700, w: 150, lift: 80 },
    { type: 'riser',    x: 4850, w: 150, lift: 120 },
    { type: 'gap',      x: 5000, w: 160 },

    { type: 'finish',   x: 5550 },
  ],
};

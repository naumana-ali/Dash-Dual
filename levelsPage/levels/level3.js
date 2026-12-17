// Level 3 — Stepping Stones. Introduces a low ceiling (don't jump!) and
// platforms hopping over a spike floor.
window.DASH_LEVEL = {
  difficulty: 'normal',
  speed: 6.2,
  hint: 'Red overhead? Stay low',
  objects: [
    // warm-up: double spike, then a block
    { type: 'spike',    x:  600, w: 30, h: 30 },
    { type: 'spike',    x:  630, w: 30, h: 30 },
    { type: 'block',    x:  900, w: 40, h: 45 },

    // low ceiling: stay on the ground, don't jump
    { type: 'block',    x: 1150, w: 220, h: 30, lift: 42 },

    // spike right after the ceiling: jump as soon as you're out
    { type: 'spike',    x: 1460, w: 30, h: 30 },

    // stepping stones over a long spike floor
    { type: 'pillar',   x: 1720, w: 90, lift: 60 },
    { type: 'spike',    x: 1810, w: 30, h: 35 },
    { type: 'spike',    x: 1840, w: 40, h: 35 },
    { type: 'spike',    x: 1880, w: 40, h: 35 },
    { type: 'platform', x: 1900, w: 90, lift: 120 },
    { type: 'spike',    x: 1920, w: 40, h: 35 },
    { type: 'spike',    x: 1960, w: 40, h: 35 },
    { type: 'spike',    x: 2000, w: 40, h: 35 },
    { type: 'spike',    x: 2040, w: 40, h: 35 },
    { type: 'platform', x: 2080, w: 70, lift: 150 },
    { type: 'spike',    x: 2080, w: 40, h: 35 },
    { type: 'spike',    x: 2120, w: 40, h: 35 },
    { type: 'spike',    x: 2160, w: 40, h: 35 },

    // long platform with a spike on top of it
    { type: 'platform', x: 2250, w: 320, lift: 70 },
    { type: 'spike',    x: 2420, w: 30, h: 30, lift: 70 },
    { type: 'block',    x: 2400, w: 60, h: 40 },

    // triple spike: needs a full-length jump
    { type: 'spike',    x: 2780, w: 30, h: 30 },
    { type: 'spike',    x: 2810, w: 30, h: 30 },
    { type: 'spike',    x: 2840, w: 30, h: 30 },

    // rising pillars, each one higher
    { type: 'pillar',   x: 3050, w: 60, lift: 50 },
    { type: 'pillar',   x: 3230, w: 60, lift: 100 },
    { type: 'spike',    x: 3110, w: 40, h: 35 },
    { type: 'spike',    x: 3150, w: 40, h: 35 },
    { type: 'spike',    x: 3190, w: 40, h: 35 },
    { type: 'block',    x: 3370, w: 40, h: 120 },

    // last stretch: spike, block, spike
    { type: 'spike',    x: 3800, w: 30, h: 30 },
    { type: 'block',    x: 4020, w: 50, h: 45 },
    { type: 'spike',    x: 4250, w: 30, h: 30 },
    { type: 'spike',    x: 4280, w: 30, h: 30 },

    { type: 'finish',   x: 4600 },
  ],
};

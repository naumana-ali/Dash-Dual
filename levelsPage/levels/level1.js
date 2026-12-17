// Level 1 — First Steps. Basics: jump red, land on green.
// x = distance along the course; lift = height above the ground.
window.DASH_LEVEL = {
  difficulty: 'easy',
  speed: 6,
  hint: 'Jump over red, land on green',
  objects: [
    { type: 'block',    x:  620, w:  40, h: 40 },
    { type: 'platform', x:  820, w: 180, lift: 80 },
    { type: 'spike',    x: 1120, w:  30, h: 30 },
    { type: 'platform', x: 1340, w: 140, lift: 60 },
    { type: 'block',    x: 1640, w:  50, h: 40 },
    { type: 'platform', x: 1860, w: 200, lift: 60 },
    { type: 'spike',    x: 2240, w:  30, h: 30 },
    { type: 'platform', x: 2420, w: 260, lift: 50 },
    { type: 'block',    x: 2880, w:  40, h: 45 },
    { type: 'finish',   x: 3250 },
  ],
};

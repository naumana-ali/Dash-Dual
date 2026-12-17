// Level 6 — Underpass. Introduces hanging spikes and works on knowing when
// NOT to jump: stay low under ceilings, then jump as soon as you're clear.
// (A jump from the ground reaches about 115 px with your head; spikes hung
//  higher than that are safe to jump under, lower ones are not.)
window.DASH_LEVEL = {
  difficulty: 'normal',
  speed: 6.4,
  hint: 'New: hanging spikes. Low ones mean don’t jump',
  objects: [
    // low ceiling: stay on the ground
    { type: 'block',    x:  650, w: 240, h: 30, lift: 45 },

    // high hanging spikes are only scenery: jump the ground spike freely
    { type: 'spike',    x: 1050, w: 30, h: 30, lift: 125, flip: true },
    { type: 'spike',    x: 1080, w: 30, h: 30, lift: 125, flip: true },
    { type: 'spike',    x: 1110, w: 30, h: 30, lift: 125, flip: true },
    { type: 'spike',    x: 1140, w: 30, h: 30, lift: 125, flip: true },
    { type: 'spike',    x: 1170, w: 30, h: 30, lift: 125, flip: true },
    { type: 'spike',    x: 1110, w: 30, h: 30 },

    // low hanging spikes: don't jump under them, then jump the spike after
    { type: 'spike',    x: 1500, w: 30, h: 30, lift: 75, flip: true },
    { type: 'spike',    x: 1530, w: 30, h: 30, lift: 75, flip: true },
    { type: 'spike',    x: 1560, w: 30, h: 30, lift: 75, flip: true },
    { type: 'spike',    x: 1590, w: 30, h: 30, lift: 75, flip: true },
    { type: 'spike',    x: 1820, w: 30, h: 30 },

    // stay low, jump, stay low, jump
    { type: 'spike',    x: 2150, w: 30, h: 30, lift: 75, flip: true },
    { type: 'spike',    x: 2180, w: 30, h: 30, lift: 75, flip: true },
    { type: 'spike',    x: 2390, w: 30, h: 30 },
    { type: 'spike',    x: 2600, w: 30, h: 30, lift: 75, flip: true },
    { type: 'spike',    x: 2630, w: 30, h: 30, lift: 75, flip: true },
    { type: 'spike',    x: 2840, w: 30, h: 30 },
    { type: 'spike',    x: 2870, w: 30, h: 30 },

    // raised walkway under a ceiling, with a spike on it once you're out
    { type: 'pillar',   x: 3200, w: 520, lift: 40 },
    { type: 'block',    x: 3320, w: 200, h: 30, lift: 115 },
    { type: 'spike',    x: 3640, w: 30, h: 30, lift: 40 },

    // ceiling, then a block right after it
    { type: 'block',    x: 4050, w: 220, h: 30, lift: 45 },
    { type: 'block',    x: 4420, w: 40, h: 40 },

    // finale: hanging spikes over a spike pair, timed between them
    { type: 'spike',    x: 4800, w: 30, h: 30, lift: 80, flip: true },
    { type: 'spike',    x: 4830, w: 30, h: 30, lift: 80, flip: true },
    { type: 'spike',    x: 5050, w: 30, h: 30 },
    { type: 'spike',    x: 5080, w: 30, h: 30 },
    { type: 'spike',    x: 5300, w: 30, h: 30, lift: 80, flip: true },
    { type: 'spike',    x: 5330, w: 30, h: 30, lift: 80, flip: true },

    { type: 'finish',   x: 5700 },
  ],
};

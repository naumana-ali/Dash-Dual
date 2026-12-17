// The list of levels, in play order. Level numbers come from this order.
//
// To add a level:
//   1. create levels/levelN.js  (copy an existing one; it sets window.DASH_LEVEL)
//   2. add a line here
//   3. run  node tools/verify-levels.js  to check it is fair
// The level select screen, the play page and the checker all read this list.
window.DASH_LEVELS = [
  { file: 'level1.js',  name: 'First Steps' },
  { file: 'level2.js',  name: 'Rising Heights' },
  { file: 'level3.js',  name: 'Stepping Stones' },
  { file: 'level4.js',  name: 'Mind the Gap' },
  { file: 'level5.js',  name: 'Spring Loaded' },
  { file: 'level6.js',  name: 'Underpass' },
  { file: 'level7.js',  name: 'Moving Parts' },
  { file: 'level8.js',  name: 'Uprising' },
  { file: 'level9.js',  name: 'Gauntlet' },
  { file: 'level10.js', name: 'Final Dash' },
];

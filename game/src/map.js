// The battle map, "The Inkwell Ford": a river splits the parchment, two bridges cross it, and the
// spilled inkwell pools on the far bank where the Smudge gathers.

export const COLS = 12;
export const ROWS = 9;

// m meadow, w woods, h hill, r ruins, ~ river, = bridge, i ink pool, # cliff
const LAYOUT = [
  'mmwwmm~mmiim',
  'mhwmmm~mrmii',
  'mmmrmm=mmmwi',
  'wwmmmm~mhmmm',
  'mmhmrm~~mwwm',
  'mmmmmm=mm#mm',
  'wrmmwm~mm#hm',
  'mmwmmm~mrmmi',
  'mhmmww~mmmii',
];

const CODE = { m: 'meadow', w: 'woods', h: 'hill', r: 'ruins', '~': 'river', '=': 'bridge', i: 'ink', '#': 'cliff' };

export function createMap() {
  return {
    name: 'The Inkwell Ford',
    cols: COLS,
    rows: ROWS,
    tiles: LAYOUT.map((row) => [...row].map((c) => CODE[c])),
  };
}

/** Where each side starts: cartographers on the west bank, the Smudge on the inky east bank. */
export const DEPLOY = {
  hero: [
    { kind: 'warden', x: 3, y: 4 },
    { kind: 'quillblade', x: 4, y: 2 },
    { kind: 'surveyor', x: 1, y: 3 },
    { kind: 'binder', x: 2, y: 5 },
  ],
  smudge: [
    { kind: 'blotling', x: 8, y: 2 },
    { kind: 'blotling', x: 8, y: 6 },
    { kind: 'spatter', x: 10, y: 1 },
    { kind: 'spatter', x: 10, y: 7 },
    { kind: 'inkhulk', x: 9, y: 4 },
    { kind: 'blotling', x: 11, y: 5 },
  ],
};

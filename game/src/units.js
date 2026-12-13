// Unit classes: the four cartographers' figures and the three kinds of Smudge.

export const CLASSES = {
  warden: {
    name: 'Warden', side: 'hero', hp: 14, move: 3, speed: 4, min: 1, max: 1, dmg: [3, 4], aim: 0.9,
    ability: 'bulwark', blurb: 'Shield-bearer. Bulwark: allies beside the Warden gain 20% cover.',
  },
  quillblade: {
    name: 'Quillblade', side: 'hero', hp: 10, move: 5, speed: 8, min: 1, max: 1, dmg: [3, 5], aim: 0.9,
    ability: 'flank', blurb: 'Duelist. Flank: +50% damage when an ally stands beside the target.',
  },
  surveyor: {
    name: 'Surveyor', side: 'hero', hp: 8, move: 4, speed: 6, min: 2, max: 4, dmg: [3, 4], aim: 0.8,
    ability: 'mark', blurb: 'Long sight. Mark: the target is hit 30% more easily by everyone.',
  },
  binder: {
    name: 'Binder', side: 'hero', hp: 9, move: 4, speed: 5, min: 1, max: 3, dmg: [2, 3], aim: 0.85,
    ability: 'pin', blurb: 'Ink-binder. Pin: the target cannot move on its next turn. Mend: heal an ally 4.',
  },
  blotling: {
    name: 'Blotling', side: 'smudge', hp: 7, move: 4, speed: 7, min: 1, max: 1, dmg: [2, 3], aim: 0.8,
    blurb: 'A quick drip of living ink.',
  },
  spatter: {
    name: 'Spatter', side: 'smudge', hp: 6, move: 3, speed: 5, min: 2, max: 3, dmg: [2, 3], aim: 0.75,
    blurb: 'Flings ink from range.',
  },
  inkhulk: {
    name: 'Inkhulk', side: 'smudge', hp: 16, move: 2, speed: 2, min: 1, max: 1, dmg: [4, 6], aim: 0.75,
    blurb: 'The spill made flesh. Slow, heavy blows.',
  },
};

let nextId = 1;

export function createUnit(kind, x, y) {
  const c = CLASSES[kind];
  return {
    id: nextId++, kind, side: c.side, name: c.name, x, y,
    hp: c.hp, maxHp: c.hp,
    pinned: 0, marked: 0, moved: false, acted: false,
  };
}

export const classOf = (unit) => CLASSES[unit.kind];
export const alive = (units) => units.filter((u) => u.hp > 0);
export const unitAt = (units, x, y) => units.find((u) => u.hp > 0 && u.x === x && u.y === y);

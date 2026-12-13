// Active abilities: the Surveyor's Mark, the Binder's Pin and Mend. Bulwark and Flank are passive
// and live in combat.js.
import { strikeTiles } from './grid.js';
import { classOf, unitAt } from './units.js';

export const ABILITIES = {
  mark: { key: '2', name: 'Mark', range: [2, 5], targets: 'enemy', text: '+30% to hit for every ally until it is struck' },
  pin: { key: '2', name: 'Pin', range: [1, 3], targets: 'enemy', text: 'It cannot move on its next turn' },
  mend: { key: '3', name: 'Mend', range: [0, 2], targets: 'ally', text: 'Heal an ally 4' },
};

/** The active abilities a unit has, in key order. */
export function abilitiesOf(unit) {
  if (unit.kind === 'surveyor') return ['mark'];
  if (unit.kind === 'binder') return ['pin', 'mend'];
  return [];
}

/** Units the ability can be used on from where `unit` stands. */
export function abilityTargets(state, unit, id) {
  const a = ABILITIES[id];
  const tiles = strikeTiles(state.map, unit, unit.x, unit.y, a.range[0], a.range[1]);
  return tiles
    .map((t) => unitAt(state.units, t.x, t.y))
    .filter((u) => u && (a.targets === 'enemy' ? u.side !== unit.side : u.side === unit.side && u.hp < u.maxHp));
}

/** Applies the ability; returns a line for the log and the floating text. */
export function useAbility(state, unit, id, target) {
  if (id === 'mark') { target.marked = 1; return { text: 'MARKED', line: `${classOf(unit).name} marks the ${target.name}: +30% to hit.` }; }
  if (id === 'pin') { target.pinned = 1; return { text: 'PINNED', line: `${classOf(unit).name} pins the ${target.name} to the page.` }; }
  const healed = Math.min(4, target.maxHp - target.hp);
  target.hp += healed;
  return { text: `+${healed}`, line: `${classOf(unit).name} mends the ${target.name} for ${healed}.` };
}

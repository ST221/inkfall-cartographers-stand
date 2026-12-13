// The Smudge's mind: for every tile it could reach, weigh the best strike from there (expected
// damage, a kill, the cover it would stand in, ink pools that heal it) and pick the best plan.
import { reachable, targetsFrom, distance } from './grid.js';
import { preview } from './combat.js';
import { terrainAt } from './terrain.js';

export function planSmudgeTurn(state, unit) {
  const tiles = reachable(state.map, state.units, unit);
  const heroes = state.units.filter((u) => u.hp > 0 && u.side === 'hero');
  let best = null;
  for (const tile of tiles) {
    const t = terrainAt(state.map, tile.x, tile.y);
    const standing = t.cover * 3 + (t.inky ? 1.5 : 0);
    const ghost = { ...unit, x: tile.x, y: tile.y };
    const others = state.units.map((u) => (u.id === unit.id ? ghost : u));
    const targets = targetsFrom(state.map, others, ghost, tile.x, tile.y);
    for (const target of targets) {
      const p = preview({ ...state, units: others }, ghost, target, tile);
      const expected = p.chance * (p.lo + p.hi) / 2;
      const score = 10 + expected * 2 + (p.canKill ? 6 * p.chance : 0) + standing - tile.cost * 0.05 + (target.kind === 'surveyor' || target.kind === 'binder' ? 1 : 0);
      if (!best || score > best.score) best = { score, move: tile, target };
    }
    if (targets.length === 0) {
      const near = Math.min(...heroes.map((h) => distance(h, tile)));
      const score = -near + standing * 0.5;
      if (!best || score > best.score) best = { score, move: tile, target: null };
    }
  }
  return best;
}

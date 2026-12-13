// Grid geometry: where a unit can walk this turn (terrain costs, blocked by enemies), the path it
// takes, which tiles it can strike from a spot, and whether a cliff blocks the line of sight.
import { TERRAIN, terrainAt } from './terrain.js';
import { classOf, unitAt } from './units.js';

const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const inBounds = (map, x, y) => x >= 0 && y >= 0 && x < map.cols && y < map.rows;
export const distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const key = (x, y) => `${x},${y}`;

/** Every tile `unit` may end its move on, with the cheapest cost and the step it came from. */
export function reachable(map, units, unit) {
  const budget = unit.pinned > 0 || unit.moved ? 0 : classOf(unit).move;
  const best = new Map([[key(unit.x, unit.y), { x: unit.x, y: unit.y, cost: 0, from: null }]]);
  const open = [best.get(key(unit.x, unit.y))];
  while (open.length > 0) {
    open.sort((a, b) => a.cost - b.cost);
    const cur = open.shift();
    for (const [dx, dy] of STEPS) {
      const x = cur.x + dx;
      const y = cur.y + dy;
      if (!inBounds(map, x, y)) continue;
      const t = terrainAt(map, x, y);
      if (!t.passable) continue;
      const other = unitAt(units, x, y);
      if (other && other.side !== unit.side) continue;
      const cost = cur.cost + t.cost;
      if (cost > budget) continue;
      const seen = best.get(key(x, y));
      if (seen && seen.cost <= cost) continue;
      const node = { x, y, cost, from: cur };
      best.set(key(x, y), node);
      open.push(node);
    }
  }
  // Allies may be walked through but not stood on.
  return [...best.values()].filter((n) => !unitAt(units, n.x, n.y) || (n.x === unit.x && n.y === unit.y));
}

/** The tiles from `unit`'s start to the reachable node, start first. */
export function pathTo(node) {
  const path = [];
  for (let n = node; n; n = n.from) path.unshift({ x: n.x, y: n.y });
  return path;
}

/** True when nothing blocks sight between two tiles (cliffs block; units and woods do not). */
export function lineOfSight(map, a, b) {
  let x0 = a.x, y0 = a.y;
  const dx = Math.abs(b.x - x0), dy = Math.abs(b.y - y0);
  const sx = x0 < b.x ? 1 : -1, sy = y0 < b.y ? 1 : -1;
  let err = dx - dy;
  while (x0 !== b.x || y0 !== b.y) {
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x0 += sx; }
    if (e2 < dx) { err += dx; y0 += sy; }
    if ((x0 !== b.x || y0 !== b.y) && TERRAIN[map.tiles[y0][x0]].blocksSight) return false;
  }
  return true;
}

/** The longest reach of `unit` standing on (x, y): hills lengthen a shooter's range by one. */
export function maxRange(map, unit, x = unit.x, y = unit.y) {
  const c = classOf(unit);
  const bonus = c.max > 1 ? terrainAt(map, x, y).rangeBonus ?? 0 : 0;
  return c.max + bonus;
}

/** Every tile `unit` could strike standing on (x, y). */
export function strikeTiles(map, unit, x = unit.x, y = unit.y, min = classOf(unit).min, max = maxRange(map, unit, x, y)) {
  const tiles = [];
  for (let ty = 0; ty < map.rows; ty++) {
    for (let tx = 0; tx < map.cols; tx++) {
      const d = Math.abs(tx - x) + Math.abs(ty - y);
      if (d < min || d > max) continue;
      if (d > 1 && !lineOfSight(map, { x, y }, { x: tx, y: ty })) continue;
      tiles.push({ x: tx, y: ty });
    }
  }
  return tiles;
}

/** Enemy units `unit` can hit from (x, y). */
export function targetsFrom(map, units, unit, x = unit.x, y = unit.y) {
  return strikeTiles(map, unit, x, y)
    .map((t) => unitAt(units, t.x, t.y))
    .filter((u) => u && u.side !== unit.side);
}

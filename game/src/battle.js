// The battle's rules as plain state changes: start a battle, move, strike, use an ability, end a
// turn (ink pools, pins and marks wear off), and decide victory or defeat. No drawing here.
import { createMap, DEPLOY } from './map.js';
import { createUnit, classOf } from './units.js';
import { createRng } from './rng.js';
import { reachable, targetsFrom } from './grid.js';
import { resolveStrike } from './combat.js';
import { useAbility, abilityTargets } from './abilities.js';
import { buildRound, advance, activeUnit } from './turnOrder.js';
import { terrainAt } from './terrain.js';

export function createBattle(seed) {
  const units = [
    ...DEPLOY.hero.map((d) => createUnit(d.kind, d.x, d.y)),
    ...DEPLOY.smudge.map((d) => createUnit(d.kind, d.x, d.y)),
  ];
  const state = {
    seed, rng: createRng(seed), map: createMap(), units,
    round: 1, queue: [], turnIndex: 0,
    log: [], floats: [], outcome: null,
    stats: { dealt: 0, taken: 0, kills: 0, misses: 0, turns: 0 },
  };
  state.queue = buildRound(units);
  startTurn(state, activeUnit(state));
  return state;
}

const say = (state, line, tone = 'plain') => { state.log.push({ line, tone, round: state.round }); if (state.log.length > 40) state.log.shift(); };
const float = (state, x, y, text, tone) => state.floats.push({ x, y, text, tone, born: state.clock ?? 0 });

function startTurn(state, unit) {
  unit.moved = false;
  unit.acted = false;
  const t = terrainAt(state.map, unit.x, unit.y);
  if (t.inky) {
    if (unit.side === 'smudge' && unit.hp < unit.maxHp) {
      const h = Math.min(2, unit.maxHp - unit.hp); unit.hp += h; float(state, unit.x, unit.y, `+${h}`, 'heal');
    } else if (unit.side === 'hero') {
      unit.hp = Math.max(1, unit.hp - 1); float(state, unit.x, unit.y, '-1 ink', 'hurt');
    }
  }
  if (unit.pinned > 0) { unit.moved = true; say(state, `The ${unit.name} is pinned and cannot move.`, 'note'); }
  if (unit.side === 'hero') state.stats.turns += 1;
}

export function moveUnit(state, unit, x, y) {
  const node = reachable(state.map, state.units, unit).find((n) => n.x === x && n.y === y);
  if (!node || unit.moved) return null;
  unit.x = x; unit.y = y; unit.moved = true;
  return node;
}

export function strike(state, unit, target) {
  if (unit.acted || !targetsFrom(state.map, state.units, unit).includes(target)) return null;
  const r = resolveStrike(state, unit, target);
  unit.acted = true;
  unit.moved = true;
  const who = classOf(unit).name;
  if (r.hit) {
    float(state, target.x, target.y, `-${r.dmg}${r.flank ? ' FLANK' : ''}`, unit.side === 'hero' ? 'deal' : 'hurt');
    say(state, `${who} hits the ${target.name} for ${r.dmg}${r.flank ? ' (flanked, +50%)' : ''}${r.killed ? ', and it falls' : ''}. (${Math.round(r.chance * 100)}%)`, unit.side === 'hero' ? 'good' : 'bad');
    if (unit.side === 'hero') state.stats.dealt += r.dmg; else state.stats.taken += r.dmg;
    if (r.killed && unit.side === 'hero') state.stats.kills += 1;
  } else {
    float(state, target.x, target.y, `MISS: ${r.reason}`, 'miss');
    say(state, `${who} misses the ${target.name}: ${r.reason}. (${Math.round(r.chance * 100)}% to hit)`, 'note');
    if (unit.side === 'hero') state.stats.misses += 1;
  }
  checkOutcome(state);
  return r;
}

export function ability(state, unit, id, target) {
  if (unit.acted || !abilityTargets(state, unit, id).includes(target)) return null;
  const r = useAbility(state, unit, id, target);
  unit.acted = true;
  unit.moved = true;
  float(state, target.x, target.y, r.text, id === 'mend' ? 'heal' : 'note');
  say(state, r.line, 'good');
  return r;
}

export function endTurn(state) {
  const unit = activeUnit(state);
  if (unit && unit.pinned > 0 && unit.moved) unit.pinned = 0;
  if (state.outcome) return null;
  const next = advance(state);
  startTurn(state, next);
  return next;
}

export function checkOutcome(state) {
  const heroes = state.units.some((u) => u.hp > 0 && u.side === 'hero');
  const smudge = state.units.some((u) => u.hp > 0 && u.side === 'smudge');
  if (!smudge) { state.outcome = 'victory'; say(state, 'The last of the Smudge soaks into the page. The map is saved.', 'good'); }
  else if (!heroes) { state.outcome = 'defeat'; say(state, 'The ink closes over the last cartographer.', 'bad'); }
  return state.outcome;
}

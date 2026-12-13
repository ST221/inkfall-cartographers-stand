// Attack maths: the hit chance with every reason that moved it, the damage range (flanking
// included), and the resolution of one strike with a seeded roll.
import { terrainAt } from './terrain.js';
import { classOf } from './units.js';
import { distance } from './grid.js';

const adjacentAllies = (units, target, side, exceptId) =>
  units.filter((u) => u.hp > 0 && u.side === side && u.id !== exceptId && distance(u, target) === 1);

/** Hit chance of `attacker` on `target` from (fromX, fromY), and the reasons, each a signed share. */
export function hitChance(state, attacker, target, from = attacker) {
  const c = classOf(attacker);
  const reasons = [{ label: `${c.name} aim`, value: c.aim }];
  const t = terrainAt(state.map, target.x, target.y);
  if (t.cover > 0) reasons.push({ label: `${t.name} cover`, value: -t.cover });
  const wardens = adjacentAllies(state.units, target, target.side, target.id).filter((u) => u.kind === 'warden');
  if (wardens.length > 0) reasons.push({ label: 'Bulwark', value: -0.2 });
  if (target.marked > 0) reasons.push({ label: 'Marked', value: 0.3 });
  if (classOf(attacker).max > 1 && distance(from, target) === classOf(attacker).max + 1) reasons.push({ label: 'Hill reach', value: -0.05 });
  const raw = reasons.reduce((s, r) => s + r.value, 0);
  return { chance: Math.max(0.05, Math.min(0.97, raw)), reasons };
}

/** Damage range of `attacker` on `target` when `attacker` stands at `from`; flank adds half. */
export function damageRange(state, attacker, target, from = attacker) {
  const [lo, hi] = classOf(attacker).dmg;
  let flank = false;
  if (classOf(attacker).ability === 'flank') {
    flank = adjacentAllies(state.units, target, attacker.side, attacker.id).some((u) => u.x !== from.x || u.y !== from.y);
  }
  const k = flank ? 1.5 : 1;
  return { lo: Math.round(lo * k), hi: Math.round(hi * k), flank };
}

/** Everything a strike preview shows. */
export function preview(state, attacker, target, from = attacker) {
  const hit = hitChance(state, attacker, target, from);
  const dmg = damageRange(state, attacker, target, from);
  return { ...hit, ...dmg, canKill: dmg.hi >= target.hp, sureKill: dmg.lo >= target.hp };
}

/** Rolls one strike and applies it. Returns what happened, for the log and the floating text. */
export function resolveStrike(state, attacker, target) {
  const p = preview(state, attacker, target);
  const roll = state.rng.next();
  const result = { attacker, target, chance: p.chance, hit: roll < p.chance, dmg: 0, flank: p.flank, killed: false, reason: '' };
  if (result.hit) {
    result.dmg = state.rng.int(p.lo, p.hi);
    target.hp = Math.max(0, target.hp - result.dmg);
    result.killed = target.hp === 0;
    if (target.marked > 0) target.marked = 0;
  } else {
    const worst = p.reasons.filter((r) => r.value < 0).sort((a, b) => a.value - b.value)[0];
    result.reason = worst ? `${worst.label} ${Math.round(-worst.value * 100)}%` : `rolled ${Math.round(roll * 100)} vs ${Math.round(p.chance * 100)}`;
  }
  return result;
}

// The initiative queue: each round every living unit acts once, fastest first, both sides mixed.
import { classOf } from './units.js';

export function buildRound(units) {
  return units
    .filter((u) => u.hp > 0)
    .sort((a, b) => classOf(b).speed - classOf(a).speed || (a.side === b.side ? 0 : a.side === 'hero' ? -1 : 1) || a.id - b.id)
    .map((u) => u.id);
}

/** Moves the queue to the next living unit, starting a new round when it runs out. */
export function advance(state) {
  state.turnIndex += 1;
  while (true) {
    if (state.turnIndex >= state.queue.length) {
      state.round += 1;
      state.queue = buildRound(state.units);
      state.turnIndex = 0;
    }
    const u = state.units.find((v) => v.id === state.queue[state.turnIndex]);
    if (u && u.hp > 0) return u;
    state.turnIndex += 1;
  }
}

export const activeUnit = (state) => state.units.find((u) => u.id === state.queue[state.turnIndex]);

/** The next `n` units to act, the active one first, running on into the next round. */
export function upcoming(state, n) {
  const list = [];
  let i = state.turnIndex;
  let queue = state.queue;
  let round = state.round;
  let guard = 0;
  while (list.length < n && guard++ < 60) {
    if (i >= queue.length) { queue = buildRound(state.units); i = 0; round += 1; }
    const u = state.units.find((v) => v.id === queue[i]);
    if (u && u.hp > 0) list.push({ unit: u, round, newRound: i === 0 && list.length > 0 });
    i += 1;
  }
  return list;
}

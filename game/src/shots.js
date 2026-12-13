// The screenshot scenes behind ?shot=battle|combo|enemy|victory. Each sets up the real battle
// from its seed, places the units where a few rounds of play would put them, then plays real
// actions (pins, marks, strikes) through the battle rules, so the frame is the game's own state.
import { createBattle, ability, strike, endTurn } from './battle.js';
import { activeUnit, buildRound } from './turnOrder.js';

function setup(seed, layout, round) {
  const state = createBattle(seed);
  for (const [kind, n, x, y, hp] of layout) {
    const u = state.units.filter((v) => v.kind === kind)[n];
    u.x = x; u.y = y; u.hp = hp ?? u.hp;
  }
  state.round = round;
  state.queue = buildRound(state.units);
  state.log = [];
  return state;
}

/** Makes `kind` the acting unit, as the queue would when its turn comes. */
function giveTurn(state, kind, n = 0) {
  const u = state.units.filter((v) => v.kind === kind)[n];
  state.turnIndex = state.queue.indexOf(u.id);
  u.moved = false; u.acted = false;
  return u;
}

const unit = (state, kind, n = 0) => state.units.filter((v) => v.kind === kind)[n];

const MID = [
  ['warden', 0, 6, 5, 11], ['quillblade', 0, 8, 5, 8], ['surveyor', 0, 5, 4], ['binder', 0, 5, 6, 7],
  ['blotling', 0, 7, 1, 0], ['blotling', 1, 7, 6, 4], ['spatter', 0, 9, 3, 6], ['spatter', 1, 8, 8, 5],
  ['inkhulk', 0, 7, 5, 13], ['blotling', 2, 9, 4, 5],
];

export function runShot(name, seed) {
  const clock = 10;
  const ui = { screen: 'battle', mode: 'move', hover: null, showResult: false };
  let state;
  if (name === 'battle') {
    state = setup(seed, MID, 3);
    state.clock = clock - 4;
    giveTurn(state, 'binder');
    ability(state, unit(state, 'binder'), 'pin', unit(state, 'inkhulk'));
    giveTurn(state, 'spatter');
    strike(state, unit(state, 'spatter'), unit(state, 'quillblade'));
    state.clock = clock - 0.35;
    giveTurn(state, 'warden');
    strike(state, unit(state, 'warden'), unit(state, 'inkhulk'));
    giveTurn(state, 'surveyor');
    unit(state, 'blotling', 2).marked = 1;
    ui.mode = 'move';
    ui.hover = { x: 9, y: 4 };
  } else if (name === 'combo') {
    state = setup(seed, MID, 3);
    state.clock = clock - 4;
    giveTurn(state, 'binder');
    ability(state, unit(state, 'binder'), 'pin', unit(state, 'inkhulk'));
    giveTurn(state, 'surveyor');
    ability(state, unit(state, 'surveyor'), 'mark', unit(state, 'blotling', 2));
    state.clock = clock - 0.4;
    giveTurn(state, 'warden');
    strike(state, unit(state, 'warden'), unit(state, 'inkhulk'));
    const q = giveTurn(state, 'quillblade');
    q.moved = true;
    ui.mode = 'strike';
    ui.hover = { x: 7, y: 5 };
  } else if (name === 'enemy') {
    state = setup(seed, MID, 4);
    state.clock = clock - 0.9;
    const s = giveTurn(state, 'surveyor');
    strike(state, s, unit(state, 'blotling', 2));
    state.clock = clock - 0.3;
    const sp = giveTurn(state, 'spatter');
    strike(state, sp, unit(state, 'quillblade'));
    state.streak = { from: sp, to: unit(state, 'quillblade'), hero: false, born: clock - 0.15 };
    ui.hover = { x: 9, y: 3 };
  } else {
    state = setup(seed, MID, 7);
    for (const u of state.units) if (u.side === 'smudge') u.hp = 0;
    unit(state, 'surveyor').hp = 0;
    state.stats = { dealt: 58, taken: 31, kills: 6, misses: 4, turns: 24 };
    state.outcome = 'victory';
    state.log.push({ line: 'The last of the Smudge soaks into the page. The map is saved.', tone: 'good', round: 7 });
    giveTurn(state, 'quillblade');
    ui.showResult = true;
  }
  void activeUnit; void endTurn;
  return { state, ui, clock };
}

// Entry point: sets up the canvas, runs the frame loop, and steers the battle: the player's
// clicks and keys on a cartographer's turn, the Smudge's planned turns paced so each step reads.
import { createBattle, moveUnit, strike, ability, endTurn } from './battle.js';
import { planSmudgeTurn } from './ai.js';
import { activeUnit } from './turnOrder.js';
import { describeChoices, drawFrame } from './render/frame.js';
import { bindInput } from './input.js';
import { sfx, unlockAudio } from './audio.js';
import { runShot } from './shots.js';
import { unitAt } from './units.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const view = { scale: 1, ox: 0, oy: 0 };

function fit() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
  view.scale = Math.min(innerWidth / 1280, innerHeight / 800);
  view.ox = (innerWidth - 1280 * view.scale) / 2; view.oy = (innerHeight - 800 * view.scale) / 2;
  view.dpr = dpr;
}
addEventListener('resize', fit); fit();

function paint(state, ui, clock) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#2a2118'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale * view.dpr, 0, 0, view.scale * view.dpr, view.ox * view.dpr, view.oy * view.dpr);
  drawFrame(ctx, state, ui, clock);
}

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 1;

if (params.get('shot')) {
  const { state, ui, clock } = runShot(params.get('shot'), seed);
  const draw = () => paint(state, ui, clock);
  draw(); addEventListener('resize', draw);
} else {
  play(seed);
}

function play(firstSeed) {
  let state = createBattle(firstSeed);
  const ui = { screen: 'title', mode: 'move', hover: null, showResult: false };
  let clock = 0, last = performance.now(), wait = 0, aiStep = null;

  const announce = () => { const u = activeUnit(state); status.textContent = state.log.at(-1)?.line ?? ''; if (u) status.textContent += ` ${u.name}'s turn.`; };
  const tween = (u, path) => { u.path = path.slice(1); u.drawX = path[0].x; u.drawY = path[0].y; };
  const finishHeroTurn = () => { ui.mode = 'move'; endTurn(state); wait = 0.35; announce(); };

  function afterAction(r, tone) {
    state.streak = r && r.attacker ? { from: r.attacker, to: r.target, hero: r.attacker.side === 'hero', born: clock } : state.streak;
    if (tone) sfx[tone]();
    if (state.outcome) { setTimeout(() => { ui.showResult = true; sfx[state.outcome](); }, 900); }
  }

  const handlers = {
    hover(tile) { ui.hover = tile; },
    click(tile) {
      unlockAudio();
      if (ui.screen === 'title') { ui.screen = 'battle'; sfx.select(); return; }
      if (state.outcome) { if (ui.showResult) restart(); return; }
      const u = activeUnit(state);
      if (!tile || u.side !== 'hero' || wait > 0) return;
      const c = describeChoices(state, ui);
      const target = unitAt(state.units, tile.x, tile.y);
      if (target && c.targets.includes(target)) {
        if (ui.mode === 'move' || ui.mode === 'strike') { const r = strike(state, u, target); afterAction(r, r.hit ? 'hit' : 'miss'); }
        else { ability(state, u, ui.mode, target); afterAction(null, 'ability'); }
        state.floats.at(-1).born = clock;
        wait = 0.9; ui.pendingEnd = true; return;
      }
      const node = c.moves.find((n) => n.x === tile.x && n.y === tile.y);
      if (node) {
        const from = { x: u.x, y: u.y };
        moveUnit(state, u, node.x, node.y);
        const path = [from, ...pathFrom(node).slice(1)];
        tween(u, path); sfx.move(); ui.mode = 'strike';
        if (c.moves.length && describeChoices(state, ui).targets.length === 0 && !hasAbilityTargets(u)) { ui.pendingEnd = true; wait = 0.6; }
      }
    },
    key(k) {
      unlockAudio();
      if (ui.screen === 'title') { if (k === 'Enter' || k === ' ') ui.screen = 'battle'; return; }
      if (state.outcome) { if (k === 'r' || k === 'R' || k === 'Enter') restart(); return; }
      const u = activeUnit(state);
      if (u.side !== 'hero' || wait > 0) return;
      const c = describeChoices(state, ui);
      if (k === ' ') { finishHeroTurn(); return; }
      if (k === 'Escape') { ui.mode = u.moved ? 'strike' : 'move'; return; }
      const act = c.actions.find((a) => a.key === k && !a.disabled);
      if (act) { ui.mode = act.mode; sfx.select(); }
    },
  };
  bindInput(canvas, view, handlers);

  function hasAbilityTargets(u) { return ['surveyor', 'binder'].includes(u.kind); }
  function pathFrom(node) { const p = []; for (let n = node; n; n = n.from) p.unshift({ x: n.x, y: n.y }); return p; }
  function restart() { state = createBattle(Math.floor(Math.random() * 1e9)); ui.mode = 'move'; ui.showResult = false; ui.pendingEnd = false; }

  function smudgeTurn(u) {
    const plan = planSmudgeTurn(state, u);
    const steps = [];
    if (plan && (plan.move.x !== u.x || plan.move.y !== u.y)) steps.push(() => { const from = { x: u.x, y: u.y }; const node = moveUnit(state, u, plan.move.x, plan.move.y); if (node) { tween(u, [from, ...pathFrom(node).slice(1)]); sfx.move(); } return 0.55; });
    if (plan && plan.target) steps.push(() => { const r = strike(state, u, plan.target); if (r) { afterAction(r, r.hit ? 'hit' : 'miss'); state.floats.at(-1).born = clock; } return 0.9; });
    steps.push(() => { endTurn(state); announce(); return 0.3; });
    return steps;
  }

  function update(dt) {
    clock += dt;
    state.clock = clock;
    for (const u of state.units) {
      if (!u.path || u.path.length === 0) { u.drawX = undefined; u.drawY = undefined; continue; }
      const next = u.path[0];
      const sp = 7 * dt;
      u.drawX += Math.sign(next.x - u.drawX) * Math.min(sp, Math.abs(next.x - u.drawX));
      u.drawY += Math.sign(next.y - u.drawY) * Math.min(sp, Math.abs(next.y - u.drawY));
      if (u.drawX === next.x && u.drawY === next.y) u.path.shift();
    }
    state.floats = state.floats.filter((f) => clock - f.born < 2);
    if (ui.screen !== 'battle' || state.outcome) return;
    if (wait > 0) { wait -= dt; return; }
    if (ui.pendingEnd) { ui.pendingEnd = false; finishHeroTurn(); return; }
    const u = activeUnit(state);
    if (u.side === 'smudge') {
      if (!aiStep || aiStep.unit !== u) aiStep = { unit: u, steps: smudgeTurn(u) };
      const step = aiStep.steps.shift();
      wait = step ? step() : 0;
      if (aiStep.steps.length === 0) aiStep = null;
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt);
    paint(state, ui, clock);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

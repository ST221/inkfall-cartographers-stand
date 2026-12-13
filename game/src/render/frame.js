// Composes one frame: works out what the acting unit can do under the cursor (move tiles, strike
// reach, preview, path) and draws the board, units, feedback, panel, log and any scroll on top.
import { drawParchment, drawTerrain, drawMoveOverlay, drawStrikeOverlay, drawPath, drawCursor, drawUnit } from './board.js';
import { drawTopBar, drawPanel, drawLog } from './hud.js';
import { drawFloats, drawStreak, drawAimLine } from './fx.js';
import { drawTitle, drawResult } from './screens.js';
import { reachable, pathTo, strikeTiles, targetsFrom } from '../grid.js';
import { preview } from '../combat.js';
import { abilitiesOf, abilityTargets, ABILITIES } from '../abilities.js';
import { activeUnit, upcoming } from '../turnOrder.js';
import { unitAt, classOf } from '../units.js';

/** What the acting unit could do right now, given the mode and the tile under the cursor. */
export function describeChoices(state, ui) {
  const u = activeUnit(state);
  const out = { active: u, mode: ui.mode, hover: ui.hover, moves: [], strikes: [], targets: [], path: null, preview: null, abilityPreview: null, actions: [] };
  if (!u) return out;
  const hero = u.side === 'hero' && !state.outcome;
  const hovered = ui.hover && unitAt(state.units, ui.hover.x, ui.hover.y);
  if (hero && !u.acted) {
    if (ui.mode === 'move' || ui.mode === 'strike') {
      if (ui.mode === 'move' && !u.moved) out.moves = reachable(state.map, state.units, u).filter((n) => n.x !== u.x || n.y !== u.y);
      out.strikes = strikeTiles(state.map, u);
      out.targets = targetsFrom(state.map, state.units, u);
      if (hovered && out.targets.includes(hovered)) out.preview = { attacker: u, target: hovered, ...preview(state, u, hovered) };
      const node = ui.hover && out.moves.find((n) => n.x === ui.hover.x && n.y === ui.hover.y);
      if (node) out.path = pathTo(node);
    } else if (ABILITIES[ui.mode]) {
      const a = ABILITIES[ui.mode];
      out.strikes = strikeTiles(state.map, u, u.x, u.y, a.range[0], a.range[1]);
      out.targets = abilityTargets(state, u, ui.mode);
      if (hovered && out.targets.includes(hovered)) out.abilityPreview = { id: ui.mode, target: hovered, combo: comboHint(ui.mode) };
    }
  }
  const abil = abilitiesOf(u);
  out.actions = [
    { key: '1', label: 'Strike', mode: 'strike', disabled: !hero || u.acted },
    ...abil.map((id) => ({ key: ABILITIES[id].key, label: ABILITIES[id].name, mode: id, disabled: !hero || u.acted })),
    { key: 'Space', label: 'End turn', mode: 'end', disabled: !hero },
  ];
  return out;
}

function comboHint(id) {
  if (id === 'pin') return 'Combo: a pinned foe cannot step away from the Quillblade’s flank.';
  if (id === 'mark') return 'Combo: mark the Smudge in the woods, then shoot through its cover.';
  return '';
}

export function drawFrame(ctx, state, ui, clock) {
  drawParchment(ctx, 1280, 800);
  if (ui.screen === 'title') { drawTerrain(ctx, state.map); drawTitle(ctx); return; }
  const c = describeChoices(state, ui);
  drawTerrain(ctx, state.map);
  drawMoveOverlay(ctx, c.moves);
  drawStrikeOverlay(ctx, c.strikes, ABILITIES[ui.mode] ? 'rgba(106,63,160,0.85)' : 'rgba(170,30,30,0.8)');
  if (c.path) drawPath(ctx, c.path);
  for (const t of c.targets) drawCursor(ctx, t.x, t.y, ABILITIES[ui.mode] ? '#6a3fa0' : '#a3262a');
  if (ui.hover) drawCursor(ctx, ui.hover.x, ui.hover.y, '#3a2614');
  const order = [...state.units].filter((u) => u.hp > 0).sort((a, b) => (a.drawY ?? a.y) - (b.drawY ?? b.y));
  for (const u of order) drawUnit(ctx, u, u === c.active && !state.outcome, clock);
  if (c.preview) drawAimLine(ctx, c.active, c.preview.target, c.preview.chance);
  drawStreak(ctx, state.streak, clock);
  drawFloats(ctx, state.floats, clock);
  drawTopBar(ctx, state, upcoming(state, 11));
  drawPanel(ctx, state, c);
  drawLog(ctx, state);
  if (state.outcome && ui.showResult) drawResult(ctx, state);
  void classOf;
}

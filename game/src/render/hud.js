// The frame around the board: the title and turn-order strip on top, the side panel (acting
// unit, its actions, the strike preview with every reason behind the hit chance, the tile under
// the cursor) and the battle log below.
import { drawUnitFigure } from './unitArt.js';
import { classOf } from '../units.js';
import { TERRAIN } from '../terrain.js';
import { ABILITIES } from '../abilities.js';

export const PANEL = { x: 836, y: 112, w: 412, h: 576 };
const INK = '#3a2614';
const FONT = 'Georgia, "Times New Roman", serif';

function card(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(250,240,215,0.92)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(58,38,20,0.35)'; ctx.lineWidth = 1; ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
}

function text(ctx, s, x, y, size, color = INK, weight = 400, align = 'left') {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y);
}

/** Wraps `s` to `w` pixels; returns the lines. */
function wrap(ctx, s, w, size) {
  ctx.font = `400 ${size}px ${FONT}`;
  const lines = []; let line = '';
  for (const word of s.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > w && line) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawTopBar(ctx, state, upcoming) {
  text(ctx, 'INKFALL', 32, 48, 34, INK, 700);
  text(ctx, "The Cartographers' Stand · The Inkwell Ford", 34, 74, 15, '#6b4a2a', 400);
  text(ctx, `ROUND ${state.round}`, 214, 46, 15, '#a3262a', 700);
  // turn order strip
  const x0 = 440, y0 = 14, cell = 60;
  text(ctx, 'NOW', x0 + cell / 2, y0 + 2, 11, '#a3262a', 700, 'center');
  text(ctx, 'TURN ORDER  ›  next to act', x0 + cell + 8, y0 + 2, 11, '#6b4a2a', 700);
  let shift = 0;
  upcoming.forEach((e, i) => {
    if (e.newRound) {
      const gx = x0 + i * (cell + 6) + shift;
      shift += 20;
      ctx.fillStyle = '#a3262a'; ctx.fillRect(gx - 1, y0 + 8, 18, cell + 10);
      ctx.save(); ctx.translate(gx + 12, y0 + 8 + (cell + 10) / 2); ctx.rotate(-Math.PI / 2);
      text(ctx, `ROUND ${e.round}`, 0, 0, 10, '#fff6e0', 700, 'center'); ctx.restore();
    }
    const x = x0 + i * (cell + 6) + shift, y = y0 + 8;
    ctx.fillStyle = e.unit.side === 'hero' ? 'rgba(245,226,190,0.95)' : 'rgba(205,205,230,0.95)';
    ctx.fillRect(x, y, cell, cell + 10);
    ctx.strokeStyle = i === 0 ? '#a3262a' : INK; ctx.lineWidth = i === 0 ? 3.5 : 1.5; ctx.strokeRect(x, y, cell, cell + 10);
    drawUnitFigure(ctx, e.unit.kind, x + cell / 2, y + cell / 2 - 2, 52, e.unit.side === 'hero');
    ctx.fillStyle = e.unit.side === 'hero' ? '#b3302c' : '#3b3f8f';
    ctx.fillRect(x + 4, y + cell + 3, (cell - 8) * e.unit.hp / e.unit.maxHp, 4);
  });
}

export function drawPanel(ctx, state, ui) {
  const { x, y, w } = PANEL;
  const u = ui.active;
  const c = classOf(u);
  // acting unit
  card(ctx, x, y, w, 196);
  ctx.fillStyle = u.side === 'hero' ? 'rgba(163,38,42,0.12)' : 'rgba(40,45,90,0.15)'; ctx.fillRect(x + 12, y + 14, 92, 92);
  drawUnitFigure(ctx, u.kind, x + 58, y + 58, 84, u.side === 'hero');
  text(ctx, c.name, x + 118, y + 38, 24, INK, 700);
  text(ctx, u.side === 'hero' ? 'Cartographer · your turn' : 'The Smudge · enemy turn', x + 118, y + 60, 13, u.side === 'hero' ? '#a3262a' : '#3b3f8f', 700);
  text(ctx, `HP ${u.hp}/${u.maxHp}   Move ${c.move}   Reach ${c.min === c.max ? c.max : `${c.min}–${c.max}`}`, x + 118, y + 84, 14);
  text(ctx, `Damage ${c.dmg[0]}–${c.dmg[1]}   Aim ${Math.round(c.aim * 100)}%   Speed ${c.speed}`, x + 118, y + 104, 14);
  wrap(ctx, c.blurb, w - 32, 14).slice(0, 3).forEach((l, i) => text(ctx, l, x + 16, y + 134 + i * 18, 14, '#4a3420'));
  // actions
  const ay = y + 206;
  card(ctx, x, ay, w, 92);
  text(ctx, 'ACTIONS', x + 14, ay + 22, 11, '#6b4a2a', 700);
  const acts = ui.actions;
  acts.forEach((a, i) => {
    const bx = x + 14 + i * 98, by = ay + 32, bw = 92, bh = 48;
    const on = ui.mode === a.mode;
    ctx.fillStyle = a.disabled ? 'rgba(120,100,80,0.18)' : on ? '#a3262a' : 'rgba(255,248,230,1)';
    ctx.fillRect(bx, by, bw, bh); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by, bw, bh);
    const col = a.disabled ? 'rgba(60,40,20,0.4)' : on ? '#fff6e0' : INK;
    text(ctx, a.key, bx + 8, by + 18, 12, col, 700);
    text(ctx, a.label, bx + bw / 2, by + 36, 15, col, 700, 'center');
  });
  // preview or tile info
  const py = ay + 102;
  card(ctx, x, py, w, PANEL.h - (py - y));
  if (ui.preview) drawPreview(ctx, ui.preview, x, py, w);
  else if (ui.abilityPreview) drawAbilityPreview(ctx, ui.abilityPreview, x, py, w);
  else drawTileInfo(ctx, state, ui.hover, x, py, w);
}

function drawPreview(ctx, p, x, y, w) {
  text(ctx, 'STRIKE PREVIEW', x + 14, y + 24, 11, '#6b4a2a', 700);
  text(ctx, `${classOf(p.attacker).name} → ${p.target.name}`, x + 14, y + 50, 18, INK, 700);
  text(ctx, `${Math.round(p.chance * 100)}%`, x + 14, y + 98, 44, p.chance >= 0.7 ? '#2f6b2a' : p.chance >= 0.45 ? '#9a6a14' : '#a3262a', 700);
  text(ctx, 'to hit', x + 18, y + 116, 13, '#6b4a2a');
  text(ctx, `${p.lo}–${p.hi}`, x + 170, y + 98, 44, '#a3262a', 700);
  text(ctx, p.flank ? 'damage · FLANK +50%' : 'damage', x + 174, y + 116, 13, p.flank ? '#a3262a' : '#6b4a2a', p.flank ? 700 : 400);
  // the target's health after the blow
  const bx = x + 14, by = y + 132, bw = w - 28;
  ctx.fillStyle = 'rgba(60,40,20,0.15)'; ctx.fillRect(bx, by, bw, 12);
  ctx.fillStyle = '#3b3f8f'; ctx.fillRect(bx, by, bw * p.target.hp / p.target.maxHp, 12);
  ctx.fillStyle = 'rgba(200,40,40,0.75)'; ctx.fillRect(bx + bw * Math.max(0, p.target.hp - p.hi) / p.target.maxHp, by, bw * Math.min(p.hi, p.target.hp) / p.target.maxHp, 12);
  text(ctx, `${p.target.name} ${p.target.hp}/${p.target.maxHp} HP${p.sureKill ? ' · CERTAIN KILL' : p.canKill ? ' · CAN KILL' : ''}`, bx, by + 30, 13, p.canKill ? '#a3262a' : INK, 700);
  text(ctx, 'WHY', x + 14, y + 180, 11, '#6b4a2a', 700);
  const why = p.flank ? [...p.reasons, { label: 'Flank: an ally beside it · damage ×1.5', value: 0, note: true }] : p.reasons;
  why.forEach((r, i) => {
    const ry = y + 200 + i * 20;
    text(ctx, r.label, x + 14, ry, 14);
    if (!r.note) text(ctx, `${r.value > 0 ? '+' : '−'}${Math.round(Math.abs(r.value) * 100)}%`, x + w - 16, ry, 14, r.value >= 0 ? '#2f6b2a' : '#a3262a', 700, 'right');
  });
}

function drawAbilityPreview(ctx, p, x, y, w) {
  const a = ABILITIES[p.id];
  text(ctx, 'ABILITY', x + 14, y + 24, 11, '#6b4a2a', 700);
  text(ctx, `${a.name} → ${p.target.name}`, x + 14, y + 52, 20, INK, 700);
  wrap(ctx, a.text, w - 28, 15).forEach((l, i) => text(ctx, l, x + 14, y + 80 + i * 20, 15));
  if (p.combo) wrap(ctx, p.combo, w - 28, 14).forEach((l, i) => text(ctx, l, x + 14, y + 130 + i * 18, 14, '#a3262a', 700));
}

function drawTileInfo(ctx, state, hover, x, y, w) {
  text(ctx, 'TERRAIN', x + 14, y + 24, 11, '#6b4a2a', 700);
  if (!hover) { text(ctx, 'Point at a tile to read it.', x + 14, y + 52, 15); return; }
  const t = TERRAIN[state.map.tiles[hover.y][hover.x]];
  text(ctx, `${t.name}  ${String.fromCharCode(65 + hover.x)}${hover.y + 1}`, x + 14, y + 52, 20, INK, 700);
  text(ctx, t.note, x + 14, y + 78, 15);
  const lines = ['Click a dashed tile to move, then a', 'ticked enemy to strike. 1 Strike,', '2 / 3 abilities, Space ends the turn,', 'Esc cancels.'];
  lines.forEach((l, i) => text(ctx, l, x + 14, y + 130 + i * 20, 14, '#6b4a2a'));
}

export function drawLog(ctx, state) {
  const x = 32, y = 704, w = 1216, h = 80;
  card(ctx, x, y, w, h);
  const last = state.log.slice(-3);
  last.forEach((l, i) => {
    const col = l.tone === 'good' ? '#2f5a26' : l.tone === 'bad' ? '#a3262a' : l.tone === 'note' ? '#7a5418' : INK;
    text(ctx, `R${l.round} · ${l.line}`, x + 16, y + 24 + i * 22, 15, col, i === last.length - 1 ? 700 : 400);
  });
}

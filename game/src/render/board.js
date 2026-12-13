// The parchment board: terrain drawn as map symbols, the ink grid, the move and strike overlays
// (outlines and corner ticks, never a solid fill over the terrain), the path preview and the units.
import { drawUnitFigure } from './unitArt.js';
import { createRng } from '../rng.js';

export const TILE = 64;
export const BOARD_X = 32;
export const BOARD_Y = 112;
export const tileCenter = (x, y) => ({ cx: BOARD_X + x * TILE + TILE / 2, cy: BOARD_Y + y * TILE + TILE / 2 });

const INK = '#3a2614';

export function drawParchment(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, 100, w / 2, h / 2, w * 0.7);
  g.addColorStop(0, '#efe0bd'); g.addColorStop(1, '#cdb184');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const r = createRng(7);
  ctx.fillStyle = 'rgba(110,70,30,0.08)';
  for (let i = 0; i < 140; i++) { ctx.beginPath(); ctx.arc(r.next() * w, r.next() * h, 4 + r.next() * 22, 0, Math.PI * 2); ctx.fill(); }
}

function wobbleLine(ctx, x1, y1, x2, y2, r) {
  ctx.beginPath(); ctx.moveTo(x1, y1);
  const mx = (x1 + x2) / 2 + (r.next() - 0.5) * 2, my = (y1 + y2) / 2 + (r.next() - 0.5) * 2;
  ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
}

const TERRAIN_ART = {
  meadow(ctx, x, y, r) {
    ctx.strokeStyle = 'rgba(90,110,40,0.55)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) { const px = x + 12 + r.next() * 40, py = y + 18 + r.next() * 34; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 3, py - 6); ctx.moveTo(px, py); ctx.lineTo(px + 3, py - 6); ctx.stroke(); }
  },
  woods(ctx, x, y, r) {
    ctx.fillStyle = 'rgba(70,100,45,0.28)'; ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
    for (const [dx, dy] of [[18, 26], [42, 22], [30, 46], [50, 48], [14, 50]]) {
      const tx = x + dx + (r.next() - 0.5) * 4, ty = y + dy;
      ctx.fillStyle = '#5c7a3a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(tx, ty - 14); ctx.lineTo(tx + 8, ty + 2); ctx.lineTo(tx - 8, ty + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tx, ty + 2); ctx.lineTo(tx, ty + 7); ctx.stroke();
    }
  },
  hill(ctx, x, y) {
    ctx.fillStyle = 'rgba(150,110,60,0.25)'; ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.fillStyle = '#c49a5e';
    ctx.beginPath(); ctx.moveTo(x + 6, y + 50); ctx.quadraticCurveTo(x + 24, y + 14, x + 40, y + 50); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 28, y + 50); ctx.quadraticCurveTo(x + 44, y + 22, x + 58, y + 50); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 16 + i * 4, y + 34 + i * 3); ctx.lineTo(x + 12 + i * 4, y + 42 + i * 2); ctx.stroke(); }
  },
  ruins(ctx, x, y) {
    ctx.fillStyle = '#b9a07a'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.fillRect(x + 10, y + 18, 10, 34); ctx.strokeRect(x + 10, y + 18, 10, 34);
    ctx.fillRect(x + 42, y + 28, 10, 24); ctx.strokeRect(x + 42, y + 28, 10, 24);
    ctx.beginPath(); ctx.moveTo(x + 8, y + 18); ctx.lineTo(x + 34, y + 14); ctx.lineTo(x + 30, y + 20); ctx.stroke();
    ctx.fillRect(x + 22, y + 44, 16, 8); ctx.strokeRect(x + 22, y + 44, 16, 8);
  },
  river(ctx, x, y, r) {
    ctx.fillStyle = '#7fa3a6'; ctx.fillRect(x, y, TILE, TILE);
    ctx.strokeStyle = 'rgba(30,60,70,0.6)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) { const py = y + 14 + i * 18; ctx.beginPath(); ctx.moveTo(x + 8, py); ctx.bezierCurveTo(x + 22, py - 6, x + 34, py + 6, x + 56, py); ctx.stroke(); }
    void r;
  },
  bridge(ctx, x, y) {
    TERRAIN_ART.river(ctx, x, y);
    ctx.fillStyle = '#a77b4a'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.fillRect(x - 2, y + 14, TILE + 4, 36); ctx.strokeRect(x - 2, y + 14, TILE + 4, 36);
    ctx.lineWidth = 1; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x + i * 11, y + 14); ctx.lineTo(x + i * 11, y + 50); ctx.stroke(); }
  },
  ink(ctx, x, y, r) {
    ctx.fillStyle = 'rgba(70,72,120,0.55)';
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2; const k = 25 + Math.sin(a * 6 + x) * 3 + r.next() * 2; const px = x + 32 + Math.cos(a) * k, py = y + 32 + Math.sin(a) * k * 0.82; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,32,70,0.6)'; ctx.lineWidth = 1.2;
    for (const k of [8, 15]) { ctx.beginPath(); ctx.ellipse(x + 32, y + 32, k, k * 0.6, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.font = '700 9px Georgia, serif'; ctx.fillStyle = 'rgba(25,25,60,0.75)'; ctx.textAlign = 'center'; ctx.fillText('INK', x + 32, y + 60);
  },
  cliff(ctx, x, y) {
    ctx.fillStyle = '#8b6e4c'; ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + 6 + i * 12, y + 8); ctx.lineTo(x + 12 + i * 12, y + 32); ctx.lineTo(x + 4 + i * 12, y + 58); ctx.stroke(); }
  },
};

export function drawTerrain(ctx, map) {
  const r = createRng(11);
  for (let y = 0; y < map.rows; y++) {
    for (let x = 0; x < map.cols; x++) {
      TERRAIN_ART[map.tiles[y][x]](ctx, BOARD_X + x * TILE, BOARD_Y + y * TILE, r);
    }
  }
  ctx.strokeStyle = 'rgba(58,38,20,0.45)'; ctx.lineWidth = 1;
  for (let x = 0; x <= map.cols; x++) wobbleLine(ctx, BOARD_X + x * TILE, BOARD_Y, BOARD_X + x * TILE, BOARD_Y + map.rows * TILE, r);
  for (let y = 0; y <= map.rows; y++) wobbleLine(ctx, BOARD_X, BOARD_Y + y * TILE, BOARD_X + map.cols * TILE, BOARD_Y + y * TILE, r);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.strokeRect(BOARD_X - 4, BOARD_Y - 4, map.cols * TILE + 8, map.rows * TILE + 8);
  ctx.font = '600 11px Georgia, serif'; ctx.fillStyle = 'rgba(58,38,20,0.7)'; ctx.textAlign = 'center';
  for (let x = 0; x < map.cols; x++) ctx.fillText(String.fromCharCode(65 + x), BOARD_X + x * TILE + TILE / 2, BOARD_Y - 8);
  ctx.textAlign = 'right';
  for (let y = 0; y < map.rows; y++) ctx.fillText(String(y + 1), BOARD_X - 8, BOARD_Y + y * TILE + TILE / 2 + 4);
}

/** Move tiles: a light wash and a dashed blue outline, so the terrain still shows through. */
export function drawMoveOverlay(ctx, tiles) {
  for (const t of tiles) {
    const x = BOARD_X + t.x * TILE, y = BOARD_Y + t.y * TILE;
    ctx.fillStyle = 'rgba(40,110,170,0.16)'; ctx.fillRect(x + 3, y + 3, TILE - 6, TILE - 6);
    ctx.strokeStyle = 'rgba(30,90,150,0.85)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    ctx.strokeRect(x + 4, y + 4, TILE - 8, TILE - 8); ctx.setLineDash([]);
  }
}

/** Strike reach: red corner ticks on every tile in reach, never filled. */
export function drawStrikeOverlay(ctx, tiles, color = 'rgba(170,30,30,0.85)') {
  ctx.strokeStyle = color; ctx.lineWidth = 2.5;
  for (const t of tiles) {
    const x = BOARD_X + t.x * TILE, y = BOARD_Y + t.y * TILE, a = 6, b = 15;
    ctx.beginPath();
    ctx.moveTo(x + a, y + b); ctx.lineTo(x + a, y + a); ctx.lineTo(x + b, y + a);
    ctx.moveTo(x + TILE - b, y + a); ctx.lineTo(x + TILE - a, y + a); ctx.lineTo(x + TILE - a, y + b);
    ctx.moveTo(x + TILE - a, y + TILE - b); ctx.lineTo(x + TILE - a, y + TILE - a); ctx.lineTo(x + TILE - b, y + TILE - a);
    ctx.moveTo(x + b, y + TILE - a); ctx.lineTo(x + a, y + TILE - a); ctx.lineTo(x + a, y + TILE - b);
    ctx.stroke();
  }
}

export function drawPath(ctx, path) {
  if (path.length < 2) return;
  ctx.strokeStyle = 'rgba(30,70,130,0.9)'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
  ctx.beginPath();
  path.forEach((p, i) => { const { cx, cy } = tileCenter(p.x, p.y); if (i === 0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy); });
  ctx.stroke(); ctx.setLineDash([]);
  const end = tileCenter(path.at(-1).x, path.at(-1).y);
  ctx.fillStyle = 'rgba(30,70,130,0.9)'; ctx.beginPath(); ctx.arc(end.cx, end.cy, 6, 0, Math.PI * 2); ctx.fill();
}

export function drawCursor(ctx, x, y, color = '#3a2614') {
  const px = BOARD_X + x * TILE, py = BOARD_Y + y * TILE;
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.strokeRect(px + 1.5, py + 1.5, TILE - 3, TILE - 3);
}

/** A unit with its health pips, status tags and a glow if it is the one acting. */
export function drawUnit(ctx, unit, active, t) {
  const { cx, cy } = tileCenter(unit.drawX ?? unit.x, unit.drawY ?? unit.y);
  if (active) {
    ctx.strokeStyle = unit.side === 'hero' ? '#c8302f' : '#4b4fb0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy + 22, 26 + Math.sin(t * 4) * 2, 9, 0, 0, Math.PI * 2); ctx.stroke();
  }
  drawUnitFigure(ctx, unit.kind, cx, cy - 4, TILE * 0.95, unit.side === 'hero');
  // health pips
  const n = unit.maxHp, w = Math.min(4, 46 / n), x0 = cx - (n * w) / 2;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i < unit.hp ? (unit.side === 'hero' ? '#b3302c' : '#3b3f8f') : 'rgba(60,40,20,0.25)';
    ctx.fillRect(x0 + i * w, cy + 26, w - 0.8, 4);
  }
  const tags = [];
  if (unit.pinned > 0) tags.push(['PIN', '#6a3fa0']);
  if (unit.marked > 0) tags.push(['MARK', '#b5651d']);
  tags.forEach(([txt, col], i) => {
    ctx.font = '700 10px Georgia, serif'; const tw = ctx.measureText(txt).width + 8;
    ctx.fillStyle = col; ctx.fillRect(cx + 30 - tw, cy - 31 + i * 14, tw, 13);
    ctx.fillStyle = '#fff6e0'; ctx.textAlign = 'left'; ctx.fillText(txt, cx + 34 - tw, cy - 21 + i * 14);
  });
}

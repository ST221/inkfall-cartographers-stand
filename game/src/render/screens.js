// The title scroll and the end-of-battle scroll (victory or defeat, with the battle's numbers).
import { drawUnitFigure } from './unitArt.js';

const INK = '#3a2614';
const FONT = 'Georgia, "Times New Roman", serif';

function scroll(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(40,25,10,0.45)'; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#f3e4c2'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#c9a66b';
  for (const yy of [y - 14, y + h - 6]) { ctx.fillRect(x - 20, yy, w + 40, 20); ctx.strokeRect(x - 20, yy, w + 40, 20); }
}

function line(ctx, s, x, y, size, color = INK, weight = 400) {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.fillText(s, x, y);
}

export function drawTitle(ctx) {
  scroll(ctx, 290, 130, 700, 520);
  line(ctx, 'INKFALL', 640, 230, 72, INK, 700);
  line(ctx, "The Cartographers' Stand", 640, 272, 24, '#a3262a', 700);
  const words = ['A spilled inkwell has come alive on a half-drawn map.', 'Four cartographers must hold the parchment', 'against the Smudge before it soaks through.'];
  words.forEach((w, i) => line(ctx, w, 640, 318 + i * 26, 18));
  ['warden', 'quillblade', 'surveyor', 'binder', 'blotling', 'spatter', 'inkhulk'].forEach((k, i) => drawUnitFigure(ctx, k, 395 + i * 82, 440, 74, i < 4));
  line(ctx, 'Click or press Enter to begin', 640, 540, 22, '#a3262a', 700);
  line(ctx, 'Mouse: move & strike · 1 strike · 2/3 abilities · Space end turn · Esc cancel', 640, 580, 15, '#6b4a2a');
}

export function drawResult(ctx, state) {
  const win = state.outcome === 'victory';
  scroll(ctx, 330, 150, 620, 480);
  line(ctx, win ? 'THE MAP HOLDS' : 'THE INK WINS', 640, 240, 52, win ? '#2f5a26' : '#a3262a', 700);
  line(ctx, win ? 'The last of the Smudge soaks into the page.' : 'The ink closes over the last cartographer.', 640, 280, 19);
  const s = state.stats;
  const rows = [['Rounds', state.round], ['Damage dealt', s.dealt], ['Damage taken', s.taken], ['Smudge erased', `${s.kills} / 6`], ['Missed strikes', s.misses]];
  rows.forEach(([k, v], i) => {
    ctx.font = `400 20px ${FONT}`; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText(k, 470, 336 + i * 34);
    ctx.font = `700 20px ${FONT}`; ctx.textAlign = 'right'; ctx.fillText(String(v), 810, 336 + i * 34);
  });
  const heroes = state.units.filter((u) => u.side === 'hero');
  heroes.forEach((u, i) => {
    ctx.globalAlpha = u.hp > 0 ? 1 : 0.35;
    drawUnitFigure(ctx, u.kind, 520 + i * 80, 540, 64, true);
    ctx.globalAlpha = 1;
  });
  line(ctx, 'Press R or click to play again', 640, 606, 17, '#6b4a2a', 700);
}

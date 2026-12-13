// Battle feedback: floating damage and MISS reasons that rise and fade, and the ink streak of a
// strike from attacker to target.
import { tileCenter } from './board.js';

const TONES = { deal: '#a3262a', hurt: '#7d1414', heal: '#2f6b2a', miss: '#3a2614', note: '#6a3fa0' };
export const FLOAT_LIFE = 1.8;

export function drawFloats(ctx, floats, clock) {
  for (const f of floats) {
    const age = clock - f.born;
    if (age < 0 || age > FLOAT_LIFE) continue;
    const { cx, cy } = tileCenter(f.x, f.y);
    const k = age / FLOAT_LIFE;
    ctx.globalAlpha = Math.min(1, 2.2 * (1 - k));
    ctx.font = `700 ${f.tone === 'miss' ? 16 : 22}px Georgia, serif`;
    const w = ctx.measureText(f.text).width;
    const y = cy - 30 - k * 26;
    ctx.fillStyle = 'rgba(255,248,228,0.92)'; ctx.fillRect(cx - w / 2 - 6, y - 19, w + 12, 26);
    ctx.strokeStyle = TONES[f.tone]; ctx.lineWidth = 1.5; ctx.strokeRect(cx - w / 2 - 6, y - 19, w + 12, 26);
    ctx.fillStyle = TONES[f.tone]; ctx.textAlign = 'center'; ctx.fillText(f.text, cx, y);
    ctx.globalAlpha = 1;
  }
}

export function drawStreak(ctx, streak, clock) {
  if (!streak) return;
  const age = clock - streak.born;
  if (age < 0 || age > 0.6) return;
  const a = tileCenter(streak.from.x, streak.from.y), b = tileCenter(streak.to.x, streak.to.y);
  ctx.globalAlpha = 1 - age / 0.6;
  ctx.strokeStyle = streak.hero ? '#a3262a' : '#1a1f3a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a.cx, a.cy - 8); ctx.quadraticCurveTo((a.cx + b.cx) / 2, Math.min(a.cy, b.cy) - 40, b.cx, b.cy - 8); ctx.stroke();
  ctx.lineCap = 'butt'; ctx.globalAlpha = 1;
}

/** Aiming line from the acting unit to the target under the cursor, with the hit chance on it. */
export function drawAimLine(ctx, from, to, chance) {
  const a = tileCenter(from.x, from.y), b = tileCenter(to.x, to.y);
  ctx.strokeStyle = 'rgba(163,38,42,0.9)'; ctx.lineWidth = 2.5; ctx.setLineDash([3, 5]);
  ctx.beginPath(); ctx.moveTo(a.cx, a.cy - 6); ctx.lineTo(b.cx, b.cy - 6); ctx.stroke(); ctx.setLineDash([]);
  const mx = a.cx + (b.cx - a.cx) * 0.7, my = a.cy + (b.cy - a.cy) * 0.7 - 6;
  ctx.font = '700 15px Georgia, serif'; const s = `${Math.round(chance * 100)}%`; const w = ctx.measureText(s).width;
  ctx.fillStyle = '#a3262a'; ctx.fillRect(mx - w / 2 - 6, my - 12, w + 12, 22);
  ctx.fillStyle = '#fff6e0'; ctx.textAlign = 'center'; ctx.fillText(s, mx, my + 4);
}

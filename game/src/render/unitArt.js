// Unit figures drawn in ink with canvas paths: each class has its own silhouette, so the board
// reads at a glance. Cartographers are sepia figures on a crimson-rimmed base; the Smudge are
// glossy blue-black blobs with pale eyes.

const INK = '#2b1d12';
const SEPIA = '#7a4b24';
const CRIMSON = '#a3262a';
const SMUDGE = '#1a1f3a';
const SHEEN = '#6d6fd1';

function base(ctx, s, hero) {
  ctx.fillStyle = 'rgba(40,25,10,0.25)';
  ctx.beginPath(); ctx.ellipse(0, s * 0.36, s * 0.34, s * 0.1, 0, 0, Math.PI * 2); ctx.fill();
  if (hero) {
    ctx.strokeStyle = CRIMSON; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, s * 0.34, s * 0.3, s * 0.085, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

function head(ctx, x, y, r) {
  ctx.fillStyle = '#e9d6b0'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

function body(ctx, s, w, color) {
  ctx.fillStyle = color; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w, s * 0.33); ctx.lineTo(-w * 0.55, -s * 0.08); ctx.lineTo(w * 0.55, -s * 0.08); ctx.lineTo(w, s * 0.33);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

const DRAW = {
  warden(ctx, s) {
    body(ctx, s, s * 0.22, SEPIA);
    head(ctx, 0, -s * 0.17, s * 0.1);
    ctx.fillStyle = INK; ctx.fillRect(-s * 0.1, -s * 0.24, s * 0.2, s * 0.05); // helm brim
    // tower shield
    ctx.fillStyle = '#c9a66b'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-s * 0.36, -s * 0.06); ctx.lineTo(-s * 0.06, -s * 0.06); ctx.lineTo(-s * 0.06, s * 0.2);
    ctx.quadraticCurveTo(-s * 0.21, s * 0.34, -s * 0.36, s * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = CRIMSON; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-s * 0.21, -s * 0.02); ctx.lineTo(-s * 0.21, s * 0.24); ctx.moveTo(-s * 0.32, s * 0.08); ctx.lineTo(-s * 0.1, s * 0.08); ctx.stroke();
  },
  quillblade(ctx, s) {
    body(ctx, s, s * 0.13, '#5b3a1e');
    head(ctx, 0, -s * 0.16, s * 0.085);
    // feathered cap
    ctx.fillStyle = CRIMSON; ctx.beginPath(); ctx.moveTo(-s * 0.09, -s * 0.21); ctx.quadraticCurveTo(s * 0.1, -s * 0.42, s * 0.2, -s * 0.36); ctx.quadraticCurveTo(s * 0.06, -s * 0.28, s * 0.09, -s * 0.21); ctx.fill();
    // long quill-sword raised
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(s * 0.1, s * 0.05); ctx.lineTo(s * 0.38, -s * 0.38); ctx.stroke();
    ctx.fillStyle = '#efe4c8'; ctx.beginPath(); ctx.moveTo(s * 0.38, -s * 0.38); ctx.quadraticCurveTo(s * 0.46, -s * 0.2, s * 0.3, -s * 0.22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s * 0.06, -s * 0.02); ctx.lineTo(s * 0.2, s * 0.08); ctx.stroke();
  },
  surveyor(ctx, s) {
    body(ctx, s, s * 0.17, '#6b5a2e');
    head(ctx, 0, -s * 0.15, s * 0.09);
    // wide brim hat
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, -s * 0.21, s * 0.2, s * 0.045, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-s * 0.08, -s * 0.31, s * 0.16, s * 0.1);
    // tripod with spyglass
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(s * 0.3, -s * 0.05); ctx.lineTo(s * 0.2, s * 0.32); ctx.moveTo(s * 0.3, -s * 0.05); ctx.lineTo(s * 0.4, s * 0.32); ctx.moveTo(s * 0.3, -s * 0.05); ctx.lineTo(s * 0.3, s * 0.32); ctx.stroke();
    ctx.fillStyle = '#b08d3c'; ctx.save(); ctx.translate(s * 0.3, -s * 0.09); ctx.rotate(-0.35);
    ctx.fillRect(-s * 0.16, -s * 0.035, s * 0.3, s * 0.07); ctx.strokeRect(-s * 0.16, -s * 0.035, s * 0.3, s * 0.07); ctx.restore();
  },
  binder(ctx, s) {
    // robe, wider at the hem
    ctx.fillStyle = '#3d4a3a'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-s * 0.26, s * 0.33); ctx.quadraticCurveTo(-s * 0.12, -s * 0.05, 0, -s * 0.1); ctx.quadraticCurveTo(s * 0.12, -s * 0.05, s * 0.26, s * 0.33); ctx.closePath(); ctx.fill(); ctx.stroke();
    // hood
    ctx.fillStyle = '#2d382b'; ctx.beginPath(); ctx.arc(0, -s * 0.15, s * 0.12, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
    head(ctx, 0, -s * 0.13, s * 0.075);
    // open book and trailing ribbon of ink
    ctx.fillStyle = '#efe4c8'; ctx.fillRect(-s * 0.15, s * 0.02, s * 0.3, s * 0.1); ctx.strokeRect(-s * 0.15, s * 0.02, s * 0.3, s * 0.1);
    ctx.beginPath(); ctx.moveTo(0, s * 0.02); ctx.lineTo(0, s * 0.12); ctx.stroke();
    ctx.strokeStyle = CRIMSON; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(s * 0.15, s * 0.05); ctx.bezierCurveTo(s * 0.35, -s * 0.05, s * 0.2, -s * 0.25, s * 0.38, -s * 0.32); ctx.stroke();
  },
  blotling(ctx, s) {
    blob(ctx, s * 0.22, s * 0.12, 7, 0.18);
    eyes(ctx, s * 0.06, s * 0.08, s * 0.035);
  },
  spatter(ctx, s) {
    blob(ctx, s * 0.2, s * 0.06, 9, 0.45);
    // flung droplets
    ctx.fillStyle = SMUDGE;
    for (const [dx, dy, r] of [[0.3, -0.22, 0.05], [0.38, -0.08, 0.035], [-0.32, -0.18, 0.04]]) { ctx.beginPath(); ctx.arc(s * dx, s * dy, s * r, 0, Math.PI * 2); ctx.fill(); }
    eyes(ctx, s * 0.06, s * 0.02, s * 0.03);
  },
  inkhulk(ctx, s) {
    // a heavy mound with two club arms
    ctx.fillStyle = SMUDGE;
    ctx.beginPath(); ctx.ellipse(-s * 0.34, s * 0.12, s * 0.1, s * 0.16, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 0.34, s * 0.12, s * 0.1, s * 0.16, -0.3, 0, Math.PI * 2); ctx.fill();
    blob(ctx, s * 0.34, s * 0.02, 11, 0.12, s * 0.42);
    eyes(ctx, s * 0.1, -s * 0.06, s * 0.045);
    ctx.strokeStyle = '#c9c4f0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, s * 0.08, s * 0.1, 0.2, Math.PI - 0.2); ctx.stroke();
  },
};

function blob(ctx, r, cy, lobes, wobble, h = r) {
  ctx.fillStyle = SMUDGE; ctx.strokeStyle = '#0b0d1c'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= lobes * 4; i++) {
    const a = (i / (lobes * 4)) * Math.PI * 2;
    const k = 1 + Math.sin(a * lobes) * wobble * (a > Math.PI ? 1 : 0.4);
    const x = Math.cos(a) * r * k;
    const y = cy + Math.min(Math.sin(a) * h * k, r * 0.9);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = SHEEN; ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.ellipse(-r * 0.35, cy - h * 0.45, r * 0.22, h * 0.12, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}

function eyes(ctx, dx, y, r) {
  ctx.fillStyle = '#f3ecd2';
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * dx, y, r, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#0b0d1c';
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * dx + r * 0.25, y + r * 0.2, r * 0.45, 0, Math.PI * 2); ctx.fill(); }
}

/** Draws `kind` centred at (x, y) for a tile of size `s`. */
export function drawUnitFigure(ctx, kind, x, y, s, hero) {
  ctx.save();
  ctx.translate(x, y);
  base(ctx, s, hero);
  DRAW[kind](ctx, s);
  ctx.restore();
}

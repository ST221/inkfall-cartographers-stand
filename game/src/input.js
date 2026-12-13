// Mouse and keyboard: turns canvas pixels into board tiles (the canvas is letterboxed to 1280x800)
// and hands clicks, hovers and keys to the game.
import { BOARD_X, BOARD_Y, TILE } from './render/board.js';
import { COLS, ROWS } from './map.js';

export function bindInput(canvas, view, handlers) {
  const toLogical = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left - view.ox) / view.scale, y: (e.clientY - r.top - view.oy) / view.scale };
  };
  const toTile = (p) => {
    const x = Math.floor((p.x - BOARD_X) / TILE), y = Math.floor((p.y - BOARD_Y) / TILE);
    return x >= 0 && y >= 0 && x < COLS && y < ROWS ? { x, y } : null;
  };
  canvas.addEventListener('mousemove', (e) => { const p = toLogical(e); handlers.hover(toTile(p), p); });
  canvas.addEventListener('mousedown', (e) => { const p = toLogical(e); handlers.click(toTile(p), p, e.button); });
  canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); handlers.key('Escape'); });
  window.addEventListener('keydown', (e) => {
    if ([' ', 'Enter', 'Escape', '1', '2', '3', 'r', 'R', 'Tab'].includes(e.key)) e.preventDefault();
    handlers.key(e.key);
  });
}

// Pointer and keyboard input for Echo Isles.
// Mouse: click either panel to check that spot. Keyboard: arrow keys move a
// crosshair across the whole play area (both panels), Enter/Space checks the spot
// under it, Tab jumps the crosshair to the other panel, H hints, P pauses,
// M mutes, R restarts the level, Esc closes an overlay or pauses.
import { PANEL_W, PANEL_H } from './levels.js';

export const CROSSHAIR_STEP = 14;
export const CROSSHAIR_FAST_STEP = 48;

// The play area is the two panels plus the gap between them, in page pixels.
export function attachInput(game, els) {
  const { leftCanvas, rightCanvas } = els;

  function panelPoint(canvas, event) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - r.left) / r.width) * PANEL_W,
      y: ((event.clientY - r.top) / r.height) * PANEL_H,
    };
  }

  function onPanelClick(canvas, event) {
    const p = panelPoint(canvas, event);
    game.checkSpot(p.x, p.y);
  }
  leftCanvas.addEventListener('click', (e) => onPanelClick(leftCanvas, e));
  rightCanvas.addEventListener('click', (e) => onPanelClick(rightCanvas, e));

  // Keep the crosshair visible where the mouse is, so mouse and keyboard agree.
  function onMove(canvas, event) {
    const p = panelPoint(canvas, event);
    game.moveCrosshairTo(canvas === leftCanvas ? p.x : p.x + PANEL_W + game.gapPx, p.y);
  }
  leftCanvas.addEventListener('mousemove', (e) => onMove(leftCanvas, e));
  rightCanvas.addEventListener('mousemove', (e) => onMove(rightCanvas, e));

  window.addEventListener('keydown', (event) => {
    if (event.repeat && !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    const step = event.shiftKey ? CROSSHAIR_FAST_STEP : CROSSHAIR_STEP;
    switch (event.key) {
      case 'ArrowLeft': game.nudgeCrosshair(-step, 0); event.preventDefault(); break;
      case 'ArrowRight': game.nudgeCrosshair(step, 0); event.preventDefault(); break;
      case 'ArrowUp': game.nudgeCrosshair(0, -step); event.preventDefault(); break;
      case 'ArrowDown': game.nudgeCrosshair(0, step); event.preventDefault(); break;
      case 'Enter':
      case ' ':
        game.confirm(); event.preventDefault(); break;
      case 'Tab':
        game.jumpCrosshairPanel(); event.preventDefault(); break;
      case 'h': case 'H': game.hint(); break;
      case 'p': case 'P': game.togglePause(); break;
      case 'm': case 'M': game.toggleMute(); break;
      case 'r': case 'R': game.restartLevel(); break;
      case 'Escape': game.escape(); break;
      default: break;
    }
  });
}

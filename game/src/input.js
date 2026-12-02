// Sprout Hollow — keyboard and mouse. The game plays with either: arrows or
// WASD move the cursor, Space or Enter uses the tool, 1/2/3 pick a tool,
// N ends the day; the mouse clicks plots, seed rows, tool buttons and the
// End Day button directly. All input is gathered here into one small state
// the main loop reads each frame.
import { GARDEN, VIEW } from './config.js';

export function makeInput(canvas) {
  const input = {
    keys: new Set(),
    pressed: new Set(),
    mouse: { x: 0, y: 0, clicked: false, down: false },
    hoverPlot: -1,
  };
  const scale = () => canvas.width / VIEW.width;

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    if (!event.repeat) input.pressed.add(event.key.toLowerCase());
    input.keys.add(event.key.toLowerCase());
  });
  window.addEventListener('keyup', (event) => input.keys.delete(event.key.toLowerCase()));

  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (VIEW.width / rect.width),
      y: (event.clientY - rect.top) * (VIEW.height / rect.height),
    };
  };
  canvas.addEventListener('mousemove', (event) => {
    const p = toGame(event);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.hoverPlot = plotAtPoint(p.x, p.y);
  });
  canvas.addEventListener('mousedown', (event) => {
    const p = toGame(event);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.down = true;
    input.mouse.clicked = true;
    input.hoverPlot = plotAtPoint(p.x, p.y);
  });
  window.addEventListener('mouseup', () => { input.mouse.down = false; });
  void scale;
  return input;
}

/** Which plot, if any, a point in game coordinates falls on. */
export function plotAtPoint(x, y) {
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) {
      const px = GARDEN.x + col * (GARDEN.plot + GARDEN.gap);
      const py = GARDEN.y + row * (GARDEN.plot + GARDEN.gap);
      if (x >= px && x < px + GARDEN.plot && y >= py && y < py + GARDEN.plot) return row * GARDEN.cols + col;
    }
  }
  return -1;
}

/** True once for a key pressed since the last frame; call once per frame. */
export function wasPressed(input, key) {
  return input.pressed.has(key);
}

export function endFrame(input) {
  input.pressed.clear();
  input.mouse.clicked = false;
}

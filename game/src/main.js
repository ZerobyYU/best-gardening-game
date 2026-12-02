// Sprout Hollow — the shell: canvas, the game loop, screens and wiring.
// It reads the URL (?seed= for the garden, ?shot= for a screenshot scene),
// owns the title/play/results screens, and turns input into the world's
// actions. The rules live in world.js; the pictures live in render.js.
import { VIEW } from './config.js';
import { newWorld, plant, water, harvest, shooPest, buySeed, endDay } from './world.js';
import { draw, uiZones } from './render.js';
import { makeInput, plotAtPoint, wasPressed, endFrame } from './input.js';
import { makeAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7) || 7;
const shot = params.get('shot');
const status = document.getElementById('status');

const world = newWorld(seed);
const input = makeInput(canvas);
const audio = makeAudio();
const ui = {
  screen: 'title',
  paused: false,
  hover: -1,
  best: localStorage.getItem('sprout-hollow-best') || null,
  gardens: Number(localStorage.getItem('sprout-hollow-gardens') || 0),
};

if (shot) {
  ui.screen = applyShot(world, shot);
  if (world.over) ui.screen = 'results';
}

function announce(message) {
  status.textContent = message;
}

function act(event, message) {
  if (event !== 'none') audio.play(event);
  if (message) {
    world.log = message;
    announce(message);
  }
}

function useToolOn(col, row) {
  const plot = world.plots[row * 6 + col];
  if (plot.pest) {
    act(...shooPest(world, col, row));
    return;
  }
  if (world.tool === 'seed') act(...plant(world, col, row));
  else if (world.tool === 'water') act(...water(world, col, row));
  else act(...harvest(world, col, row));
}

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function handleClick(x, y) {
  const zones = uiZones();
  for (const row of zones.seedRows) {
    if (inRect(x, y, row)) {
      // Clicking the right half buys a seed; the rest picks the crop.
      if (x > row.x + row.w - 90) act(...buySeed(world, row.crop));
      else {
        world.tool = 'seed';
        world.selectedCrop = row.crop;
        world.log = `Planting ${row.crop} — click an empty plot.`;
      }
      return;
    }
  }
  for (const button of zones.toolButtons) {
    if (inRect(x, y, button)) {
      world.tool = button.tool;
      world.log = button.tool === 'seed' ? 'Planting — pick a seed, then click a plot.'
        : button.tool === 'water' ? 'Watering can in hand — click a plot to water it.'
        : 'Harvest basket ready — click a ripe crop to pick it.';
      return;
    }
  }
  if (inRect(x, y, zones.endDay)) {
    act(...endDay(world));
    if (world.over) finishSeason();
    return;
  }
  const plot = plotAtPoint(x, y);
  if (plot >= 0) {
    world.cursor = { col: plot % 6, row: Math.floor(plot / 6) };
    useToolOn(world.cursor.col, world.cursor.row);
  }
}

function finishSeason() {
  ui.screen = 'results';
  if (!ui.best || world.grade < ui.best) {
    ui.best = world.grade;
    localStorage.setItem('sprout-hollow-best', world.grade);
  }
  announce(world.log);
}

function newGarden() {
  ui.gardens += 1;
  localStorage.setItem('sprout-hollow-gardens', String(ui.gardens));
  const fresh = newWorld(seed + ui.gardens * 101);
  Object.assign(world, fresh);
  ui.screen = 'title';
  ui.paused = false;
}

let lastMove = 0;
function moveCursor(now) {
  if (now - lastMove < 140) return;
  const dir = input.keys.has('arrowleft') || input.keys.has('a') ? [-1, 0]
    : input.keys.has('arrowright') || input.keys.has('d') ? [1, 0]
    : input.keys.has('arrowup') || input.keys.has('w') ? [0, -1]
    : input.keys.has('arrowdown') || input.keys.has('s') ? [0, 1]
    : null;
  if (!dir) return;
  world.cursor.col = Math.max(0, Math.min(5, world.cursor.col + dir[0]));
  world.cursor.row = Math.max(0, Math.min(3, world.cursor.row + dir[1]));
  lastMove = now;
}

function frame(now) {
  if (ui.screen === 'title') {
    if (wasPressed(input, 'enter') || wasPressed(input, ' ') || input.mouse.clicked) {
      ui.screen = 'play';
      world.log = 'Plant your first seeds — spring rewards radishes.';
    }
  } else if (ui.screen === 'results') {
    if (wasPressed(input, 'r')) newGarden();
  } else if (!ui.paused) {
    // Each key is handled on its own, so two keys landing in one frame
    // (a tool pick and the Space that uses it) both take effect.
    if (wasPressed(input, 'p') || wasPressed(input, 'escape')) ui.paused = true;
    if (wasPressed(input, 'm')) audio.toggleMute();
    if (wasPressed(input, '1')) { world.tool = 'seed'; }
    if (wasPressed(input, '2')) { world.tool = 'water'; }
    if (wasPressed(input, '3')) { world.tool = 'harvest'; }
    if (wasPressed(input, 'n')) {
      act(...endDay(world));
      if (world.over) finishSeason();
    }
    if (wasPressed(input, ' ') || wasPressed(input, 'enter')) {
      useToolOn(world.cursor.col, world.cursor.row);
    }
    moveCursor(now);
    if (input.mouse.clicked) handleClick(input.mouse.x, input.mouse.y);
    ui.hover = input.hoverPlot;
  } else if (wasPressed(input, 'p') || wasPressed(input, 'escape')) {
    ui.paused = false;
  }
  draw(ctx, world, ui);
  // Hooks for the screenshot and playtest driver: the first drawn frame
  // marks the scene ready, and the live state is readable for checks.
  if (!window.__shotReady) window.__shotReady = true;
  window.__garden = { world, ui };
  endFrame(input);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

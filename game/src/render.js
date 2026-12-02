// Sprout Hollow — everything the player sees, drawn on one canvas. The garden
// is the hero: soil, water and plants at every stage fill the middle, while
// the calendar, the seed and harvest inventories and the goal sit in tidy
// panels around it. The gardener stands at the cursor holding the tool in
// hand, so the watering can is visible whenever it is chosen.
import { VIEW, GARDEN, CROPS, GOAL_COINS, DAYS_TOTAL } from './config.js';
import { cropById, seasonFor, priceOf, isRipe } from './world.js';

const CREAM = '#fdf6e3';
const INK = '#2c2417';
const PANEL = '#fff8e6';
const GREEN = '#4a7c3a';
const GOLD = '#d9a441';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

/** Soil colour by moisture: dry tan, moist brown, wet dark with a droplet. */
function soilColor(water) {
  return water === 0 ? '#c9a06a' : water === 1 ? '#9a6b3f' : '#6f4a26';
}

function drawCrop(ctx, plot, x, y, size) {
  const crop = cropById(plot.crop);
  const stage = Math.min(plot.growth, crop.growthDays);
  const frac = stage / crop.growthDays;
  const cx = x + size / 2;
  const base = y + size - 10;
  ctx.strokeStyle = GREEN;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  // Stem grows with the plant; leaves fan out as it matures.
  const stemH = 16 + frac * 32;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + 4, base - stemH / 2, cx, base - stemH);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  const leafR = 8 + frac * 9;
  ctx.beginPath();
  ctx.ellipse(cx - leafR, base - stemH * 0.55, leafR, leafR * 0.45, -0.6, 0, Math.PI * 2);
  ctx.ellipse(cx + leafR, base - stemH * 0.7, leafR, leafR * 0.45, 0.6, 0, Math.PI * 2);
  ctx.fill();
  // The crop itself, drawn to its kind: a root, a head, a flower or a fruit.
  const r = 9 + frac * 10;
  if (crop.id === 'radish') {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(cx, base - stemH - 4, r * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 5, base - stemH + 2);
    ctx.lineTo(cx + 5, base - stemH + 2);
    ctx.lineTo(cx, base - stemH + 14);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'carrot') {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.55, base - stemH - 2);
    ctx.lineTo(cx + r * 0.55, base - stemH - 2);
    ctx.lineTo(cx, base - stemH + r * 1.1);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'sunflower') {
    ctx.fillStyle = crop.color;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * r * 0.75, base - stemH - 6 + Math.sin(a) * r * 0.75, r * 0.42, r * 0.28, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.arc(cx, base - stemH - 6, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.ellipse(cx, base - stemH - 2, r, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b85c10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, base - stemH - r * 0.7);
    ctx.quadraticCurveTo(cx + 2, base - stemH - r - 4, cx + 6, base - stemH - r - 2);
    ctx.stroke();
  }
  // Ripe crops glow so the harvest is easy to spot.
  if (isRipe(plot)) {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, base - stemH - 4, r + 9, 0, Math.PI * 2);
    ctx.stroke();
    text(ctx, '✦', cx - r - 12, base - stemH - r, 18, GOLD, 'left', true);
  }
}

function drawPest(ctx, x, y) {
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.ellipse(x, y, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 2;
  for (const d of [-1, 0, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + d * 4, y - 4);
    ctx.lineTo(x + d * 7, y - 10);
    ctx.moveTo(x + d * 4, y + 4);
    ctx.lineTo(x + d * 7, y + 10);
    ctx.stroke();
  }
  text(ctx, '!', x + 12, y - 8, 16, '#c0392b', 'left', true);
}

function drawGardener(ctx, x, y, tool) {
  // A small gardener in a straw hat, standing by the cursor, tool in hand.
  ctx.fillStyle = '#7a9e7e';
  ctx.beginPath();
  ctx.arc(x, y - 34, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(x, y - 42, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a7c3a';
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 22);
  ctx.lineTo(x + 13, y - 22);
  ctx.lineTo(x + 10, y + 6);
  ctx.lineTo(x - 10, y + 6);
  ctx.closePath();
  ctx.fill();
  // The tool in hand: the watering can is drawn in full when it is chosen.
  if (tool === 'water') {
    ctx.fillStyle = '#5b8dd9';
    roundRect(ctx, x + 12, y - 26, 20, 14, 4);
    ctx.fill();
    ctx.strokeStyle = '#5b8dd9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 30, y - 22);
    ctx.lineTo(x + 40, y - 30);
    ctx.stroke();
    ctx.fillStyle = '#7fb3f0';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(x + 42 + i * 3, y - 26 + i * 5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (tool === 'harvest') {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 22, y - 14, 10, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.ellipse(x + 22, y - 12, 11, 7, 0, 0, Math.PI);
    ctx.fill();
  } else {
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.ellipse(x + 22, y - 16, 9, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f9e4d';
    ctx.beginPath();
    ctx.arc(x + 18, y - 22, 3, 0, Math.PI * 2);
    ctx.arc(x + 26, y - 22, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlot(ctx, world, index, hover) {
  const col = index % GARDEN.cols;
  const row = Math.floor(index / GARDEN.cols);
  const x = GARDEN.x + col * (GARDEN.plot + GARDEN.gap);
  const y = GARDEN.y + row * (GARDEN.plot + GARDEN.gap);
  const plot = world.plots[index];
  const cursor = world.cursor.col === col && world.cursor.row === row;
  ctx.fillStyle = soilColor(plot.water);
  roundRect(ctx, x, y, GARDEN.plot, GARDEN.plot, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 2;
  for (let i = 1; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 8, y + (GARDEN.plot / 3) * i);
    ctx.lineTo(x + GARDEN.plot - 8, y + (GARDEN.plot / 3) * i);
    ctx.stroke();
  }
  if (plot.water >= 2) text(ctx, '💧', x + 6, y + 20, 16, '#fff');
  if (plot.crop) drawCrop(ctx, plot, x, y, GARDEN.plot);
  if (plot.pest) drawPest(ctx, x + GARDEN.plot - 22, y + 24);
  if (cursor || hover === index) {
    ctx.strokeStyle = cursor ? '#fff' : '#ffe9a8';
    ctx.lineWidth = cursor ? 4 : 2;
    roundRect(ctx, x - 3, y - 3, GARDEN.plot + 6, GARDEN.plot + 6, 12);
    ctx.stroke();
  }
  return { x, y };
}

function drawTopBar(ctx, world) {
  // After the season ends the day stays at the last day of the calendar.
  const shownDay = Math.min(world.day, DAYS_TOTAL);
  const season = seasonFor(shownDay);
  ctx.fillStyle = '#3e6b34';
  ctx.fillRect(0, 0, VIEW.width, 58);
  text(ctx, '🌻 Sprout Hollow', 24, 38, 28, '#fff', 'left', true);
  // The season's calendar: day, season and the days left in it.
  text(ctx, `Day ${shownDay} of ${DAYS_TOTAL}`, 560, 38, 24, '#fff', 'center', true);
  text(ctx, `${season.name} · day ${season.dayInSeason} of ${season.days}`, 560, 52, 14, '#dcead2', 'center');
  ctx.fillStyle = '#2c4d26';
  roundRect(ctx, 700, 16, 180, 28, 14);
  ctx.fill();
  for (let i = 0; i < season.days; i += 1) {
    ctx.fillStyle = i < season.dayInSeason ? '#f7c948' : '#5c7a52';
    ctx.beginPath();
    ctx.arc(712 + i * 17, 30, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, `🪙 ${world.coins}`, 1150, 38, 26, '#ffe9a8', 'right', true);
  text(ctx, world.weather === 'rainy' ? '🌧 Rain' : '☀ Sunny', 1010, 38, 20, '#fff', 'right');
}

function drawSeasonStrip(ctx, world) {
  const season = seasonFor(world.day);
  const featured = cropById(season.featured);
  ctx.fillStyle = season.tint;
  roundRect(ctx, 96, 72, 646, 78, 12);
  ctx.fill();
  text(ctx, `${season.name} rewards ${featured.name} — it sells for double (${priceOf(featured.id, world.day)} coins).`, 116, 102, 20, INK, 'left', true);
  text(ctx, `Goal: earn ${GOAL_COINS} coins by the end of Autumn — earned ${world.earned} so far.`, 116, 132, 17, '#5a4a33');
  const frac = Math.min(1, world.earned / GOAL_COINS);
  ctx.fillStyle = '#fff';
  roundRect(ctx, 116, 140, 300, 8, 4);
  ctx.fill();
  ctx.fillStyle = GOLD;
  roundRect(ctx, 116, 140, 300 * frac, 8, 4);
  ctx.fill();
}

function drawSidePanel(ctx, world, ui) {
  const x = 780;
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, 72, 424, 522, 14);
  ctx.fill();
  ctx.strokeStyle = '#e0cfa8';
  ctx.lineWidth = 2;
  roundRect(ctx, x, 72, 424, 522, 14);
  ctx.stroke();
  text(ctx, 'Seed pouch — click to pick, then click a plot', x + 20, 102, 19, INK, 'left', true);
  CROPS.forEach((crop, i) => {
    const y = 114 + i * 56;
    const selected = world.tool === 'seed' && world.selectedCrop === crop.id;
    ctx.fillStyle = selected ? '#e8f3d8' : '#fff';
    roundRect(ctx, x + 16, y, 392, 48, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = GREEN;
      ctx.lineWidth = 3;
      roundRect(ctx, x + 16, y, 392, 48, 10);
      ctx.stroke();
    }
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(x + 44, y + 24, 13, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, x + 68, y + 22, 19, INK, 'left', true);
    text(ctx, `${crop.growthDays} days · sells ${priceOf(crop.id, world.day)}`, x + 68, y + 41, 14, '#6b5a40');
    text(ctx, `× ${world.seeds[crop.id]}`, x + 392, y + 30, 20, INK, 'right', true);
    text(ctx, `buy ${crop.seed}🪙`, x + 392, y + 45, 13, '#8a6a42', 'right');
  });
  text(ctx, 'Tools', x + 20, 358, 19, INK, 'left', true);
  const tools = [
    ['seed', '🌱 Plant', '1'],
    ['water', '💧 Water', '2'],
    ['harvest', '🧺 Harvest', '3'],
  ];
  tools.forEach(([id, label, key], i) => {
    const bx = x + 16 + i * 134;
    const active = world.tool === id;
    ctx.fillStyle = active ? GREEN : '#fff';
    roundRect(ctx, bx, 370, 122, 44, 10);
    ctx.fill();
    text(ctx, `${label} [${key}]`, bx + 61, 399, 17, active ? '#fff' : INK, 'center', active);
  });
  text(ctx, 'Harvest basket', x + 20, 440, 19, INK, 'left', true);
  let hy = 464;
  for (const crop of CROPS) {
    text(ctx, `${crop.name}: ${world.harvested[crop.id]} picked`, x + 20, hy, 17, INK);
    hy += 22;
  }
  text(ctx, `Pests: click an aphid to shoo it before it eats a stage.`, x + 20, 556, 14, '#8a5a3a');
  text(ctx, `N — end the day · P — pause · M — sound`, x + 20, 578, 14, '#8a5a3a');
  void ui;
}

function drawBottomBar(ctx, world) {
  ctx.fillStyle = '#3e6b34';
  roundRect(ctx, 96, 612, 1108, 56, 12);
  ctx.fill();
  text(ctx, world.log, 116, 648, 19, '#fff');
  ctx.fillStyle = '#f7c948';
  roundRect(ctx, 1050, 622, 140, 36, 10);
  ctx.fill();
  text(ctx, '🌙 End Day [N]', 1120, 646, 17, INK, 'center', true);
}

/** Clickable zones in game coordinates, matching what draw() paints. */
export function uiZones() {
  const x = 780;
  return {
    seedRows: CROPS.map((crop, i) => ({ crop: crop.id, x: x + 16, y: 114 + i * 56, w: 392, h: 48 })),
    toolButtons: [
      { tool: 'seed', x: x + 16, y: 370, w: 122, h: 44 },
      { tool: 'water', x: x + 150, y: 370, w: 122, h: 44 },
      { tool: 'harvest', x: x + 284, y: 370, w: 122, h: 44 },
    ],
    endDay: { x: 1050, y: 622, w: 140, h: 36 },
  };
}

function drawTitle(ctx, world, best) {
  ctx.fillStyle = 'rgba(44, 36, 23, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = CREAM;
  roundRect(ctx, 290, 130, 700, 460, 20);
  ctx.fill();
  text(ctx, '🌻 Sprout Hollow', 640, 210, 52, GREEN, 'center', true);
  text(ctx, 'A season of planting, watering and harvesting.', 640, 252, 22, INK, 'center');
  text(ctx, 'Plant seeds, keep the soil moist, pick crops when ripe.', 640, 300, 19, '#5a4a33', 'center');
  text(ctx, 'Each season pays double for one crop — plant what it rewards.', 640, 330, 19, '#5a4a33', 'center');
  text(ctx, 'Rain waters the beds for free. Aphids eat growth — click them away.', 640, 360, 19, '#5a4a33', 'center');
  text(ctx, `Earn ${GOAL_COINS} coins in ${DAYS_TOTAL} days to win the season.`, 640, 390, 19, '#5a4a33', 'center');
  if (best) text(ctx, `Best grade so far: ${best}`, 640, 428, 19, GOLD, 'center', true);
  ctx.fillStyle = GREEN;
  roundRect(ctx, 490, 460, 300, 56, 12);
  ctx.fill();
  text(ctx, 'Click or press Enter to start', 640, 496, 21, '#fff', 'center', true);
  text(ctx, 'Mouse + keyboard · arrows move · Space uses the tool · N ends the day', 640, 556, 15, '#8a7a5a', 'center');
  void world;
}

function drawResults(ctx, world) {
  ctx.fillStyle = 'rgba(44, 36, 23, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = CREAM;
  roundRect(ctx, 340, 120, 600, 480, 20);
  ctx.fill();
  const won = world.earned >= GOAL_COINS;
  text(ctx, won ? '🎉 Season Complete!' : 'Season Complete', 640, 190, 40, won ? GREEN : INK, 'center', true);
  text(ctx, `Grade ${world.grade}`, 640, 260, 64, GOLD, 'center', true);
  text(ctx, `Coins earned: ${world.earned}  (goal ${GOAL_COINS})`, 640, 320, 22, INK, 'center');
  const total = CROPS.reduce((s, c) => s + world.harvested[c.id], 0);
  text(ctx, `Crops picked: ${total}`, 640, 356, 22, INK, 'center');
  let y = 392;
  for (const crop of CROPS) {
    text(ctx, `${crop.name}: ${world.harvested[crop.id]}`, 640, y, 19, '#5a4a33', 'center');
    y += 28;
  }
  text(ctx, 'Press R for a new garden', 640, y + 22, 19, GREEN, 'center', true);
}

export function draw(ctx, world, ui) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#a8d08a';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawTopBar(ctx, world);
  drawSeasonStrip(ctx, world);
  for (let i = 0; i < 24; i += 1) drawPlot(ctx, world, i, ui.hover);
  // The gardener stands in the left margin beside the cursor's row, tool in
  // hand, so no crop is ever hidden behind them.
  const gx = GARDEN.x - 48;
  const gy = GARDEN.y + world.cursor.row * (GARDEN.plot + GARDEN.gap) + GARDEN.plot / 2 + 26;
  drawGardener(ctx, gx, gy, world.tool);
  drawSidePanel(ctx, world, ui);
  drawBottomBar(ctx, world);
  if (ui.screen === 'title') drawTitle(ctx, world, ui.best);
  else if (ui.screen === 'results') drawResults(ctx, world);
  else if (ui.paused) {
    ctx.fillStyle = 'rgba(44, 36, 23, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    text(ctx, 'Paused — press P to continue', 640, 360, 32, '#fff', 'center', true);
  }
}

// Sprout Hollow — the screenshot scenes behind ?shot=start|play|harvest|end.
// Each one plays the real rules forward from a fresh world for a fixed number
// of days, steered by a small scripted gardener (harvest what is ripe, shoo
// the aphids, plant the season's crop, water everything), so the frame is
// what a real game looks like and the same seed always gives the same frame.
import { CROPS } from './config.js';
import { cropById, seasonFor, newWorld, plant, water, harvest, shooPest, buySeed, endDay, isRipe } from './world.js';

/** Plant one crop on a plot, buying a seed first when the pouch is empty. */
function plantOne(world, cropId, col, row) {
  if (world.seeds[cropId] <= 0) buySeed(world, cropId);
  world.selectedCrop = cropId;
  plant(world, col, row);
}

/** One morning's work: harvest the ripe (unless told not to), shoo the aphids, water the beds. */
function morning(world, doHarvest = true) {
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const plot = world.plots[row * 6 + col];
      if (plot.pest) shooPest(world, col, row);
      if (doHarvest && isRipe(plot)) harvest(world, col, row);
    }
  }
  for (const plot of world.plots) {
    if (!plot.crop) continue;
    const col = world.plots.indexOf(plot) % 6;
    const row = Math.floor(world.plots.indexOf(plot) / 6);
    water(world, col, row);
  }
}

/** Fill every empty plot, favouring the crop the season rewards. */
function plantPolicy(world) {
  const featured = seasonFor(world.day).featured;
  const order = [featured, 'carrot', 'sunflower', 'radish', 'pumpkin'];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const plot = world.plots[row * 6 + col];
      if (plot.crop) continue;
      for (const id of order) {
        if (world.seeds[id] > 0 || world.coins >= cropById(id).seed) {
          plantOne(world, id, col, row);
          break;
        }
      }
    }
  }
}

function playDays(world, count, plantFirst, harvestLast = true) {
  if (plantFirst) plantFirst(world);
  for (let d = 0; d < count; d += 1) {
    morning(world);
    plantPolicy(world);
    endDay(world);
    if (world.over) return;
  }
  morning(world, harvestLast);
}

/** Water every planted plot once, so a fresh planting starts growing. */
function waterAllPlanted(world) {
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      if (world.plots[row * 6 + col].crop) water(world, col, row);
    }
  }
}

/**
 * Set the world up for one screenshot. Returns the screen to show:
 * 'title' for the cover, 'play' for the garden in action, 'results' for the
 * season's end. The caller picks the tool and cursor for the frame.
 */
export function applyShot(world, shot) {
  if (shot === 'start') {
    plantOne(world, 'radish', 0, 0);
    plantOne(world, 'radish', 1, 0);
    plantOne(world, 'carrot', 2, 0);
    plantOne(world, 'sunflower', 3, 0);
    water(world, 0, 0);
    water(world, 1, 0);
    water(world, 2, 0);
    water(world, 3, 0);
    world.tool = 'seed';
    world.selectedCrop = 'radish';
    world.cursor = { col: 0, row: 0 };
    return 'title';
  }
  if (shot === 'play') {
    // Staggered planting, bought within the purse, so day 5 shows crops at
    // every stage: a pumpkin nearly grown, sunflowers tall, carrots halfway,
    // radishes just up. Slow crops go in first, fast ones later.
    plantOne(world, 'pumpkin', 0, 1);
    plantOne(world, 'radish', 0, 0);
    plantOne(world, 'radish', 1, 0);
    plantOne(world, 'carrot', 2, 0);
    plantOne(world, 'carrot', 3, 0);
    plantOne(world, 'sunflower', 4, 0);
    waterAllPlanted(world);
    endDay(world);
    plantOne(world, 'pumpkin', 1, 1);
    plantOne(world, 'radish', 2, 1);
    morning(world);
    waterAllPlanted(world);
    endDay(world);
    plantOne(world, 'sunflower', 5, 0);
    plantOne(world, 'carrot', 5, 1);
    plantOne(world, 'radish', 3, 1);
    morning(world);
    waterAllPlanted(world);
    endDay(world);
    plantOne(world, 'radish', 4, 1);
    plantOne(world, 'sunflower', 2, 1);
    plantOne(world, 'carrot', 1, 2);
    morning(world);
    waterAllPlanted(world);
    endDay(world);
    morning(world);
    // Fill the empty beds with fresh sprouts, so the frame shows a full
    // garden with crops at every stage.
    plantPolicy(world);
    waterAllPlanted(world);
    world.tool = 'water';
    world.cursor = { col: 2, row: 1 };
    return 'play';
  }
  if (shot === 'harvest') {
    // Six days of tending, then a morning that skips the picking, so ripe
    // pumpkins, carrots and radishes stand glowing while the basket already
    // holds the earlier harvests.
    plantOne(world, 'pumpkin', 0, 1);
    plantOne(world, 'radish', 0, 0);
    plantOne(world, 'radish', 1, 0);
    plantOne(world, 'carrot', 2, 0);
    plantOne(world, 'carrot', 3, 0);
    plantOne(world, 'sunflower', 4, 0);
    waterAllPlanted(world);
    endDay(world);
    plantOne(world, 'pumpkin', 1, 1);
    plantOne(world, 'radish', 2, 1);
    morning(world);
    waterAllPlanted(world);
    endDay(world);
    plantOne(world, 'sunflower', 5, 0);
    plantOne(world, 'carrot', 0, 2);
    plantOne(world, 'carrot', 1, 2);
    morning(world);
    waterAllPlanted(world);
    endDay(world);
    plantOne(world, 'radish', 3, 1);
    plantOne(world, 'radish', 4, 1);
    plantOne(world, 'sunflower', 2, 2);
    morning(world);
    waterAllPlanted(world);
    endDay(world);
    plantOne(world, 'pumpkin', 4, 2);
    plantOne(world, 'radish', 5, 2);
    plantOne(world, 'carrot', 0, 3);
    morning(world);
    waterAllPlanted(world);
    endDay(world);
    morning(world, false);
    world.tool = 'harvest';
    world.cursor = { col: 0, row: 1 };
    return 'play';
  }
  // The season's end: a full thirty-day garden, played start to finish.
  playDays(world, 29, null);
  if (!world.over) endDay(world);
  return 'results';
}

export { CROPS };

// Sprout Hollow — the garden itself: plots, crops, water, weather, pests and
// the season calendar. This file owns every rule; it draws nothing and hears
// no input. Each action returns an event name and a short message, so the
// shell can play the right sound and show what happened.
import { CROPS, SEASONS, DAYS_TOTAL, GOAL_COINS, START_COINS, START_SEEDS, WEATHER, PEST } from './config.js';
import { makeRng } from './random.js';

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

export function seasonFor(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / SEASONS[0].days));
  return { ...SEASONS[index], index, dayInSeason: day - index * SEASONS[0].days };
}

export function priceOf(cropId, day) {
  const crop = cropById(cropId);
  return seasonFor(day).featured === cropId ? crop.sell * 2 : crop.sell;
}

export function newWorld(seed) {
  const rng = makeRng(seed);
  const plots = [];
  for (let i = 0; i < 24; i += 1) plots.push({ crop: null, growth: 0, water: 0, pest: false });
  return {
    seed, rng,
    day: 1, coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvested: { radish: 0, carrot: 0, sunflower: 0, pumpkin: 0 },
    plots,
    weather: 'sunny',
    tool: 'seed',
    selectedCrop: 'radish',
    cursor: { col: 0, row: 0 },
    log: 'Plant your first seeds — spring rewards radishes.',
    over: false, grade: null, earned: 0,
  };
}

function plotAt(world, col, row) {
  if (col < 0 || col >= 6 || row < 0 || row >= 4) return null;
  return world.plots[row * 6 + col];
}

/** Plant the selected crop on an empty plot. Seeds are the only cost. */
export function plant(world, col, row) {
  const plot = plotAt(world, col, row);
  if (!plot) return ['none', ''];
  if (plot.crop) return ['error', 'Something already grows here.'];
  const crop = cropById(world.selectedCrop);
  if (world.seeds[crop.id] <= 0) return ['error', `No ${crop.name} seeds left — buy more with coins? No: earn them by harvesting.`];
  world.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.pest = false;
  return ['plant', `Planted ${crop.name}. Water it and it will grow.`];
}

/** Water a plot: soil holds two dawns of moisture. */
export function water(world, col, row) {
  const plot = plotAt(world, col, row);
  if (!plot) return ['none', ''];
  if (plot.water >= 2) return ['error', 'This soil is already soaked.'];
  plot.water = 2;
  return ['water', 'Watered. The soil will stay moist for two dawns.'];
}

/** Pick a ripe crop: it pays its price, doubled when the season features it. */
export function harvest(world, col, row) {
  const plot = plotAt(world, col, row);
  if (!plot) return ['none', ''];
  if (!plot.crop) return ['error', 'Nothing to pick here.'];
  const crop = cropById(plot.crop);
  if (plot.growth < crop.growthDays) return ['error', `${crop.name} is not ripe yet — keep it watered.`];
  const price = priceOf(crop.id, world.day);
  world.coins += price;
  world.earned += price;
  world.harvested[crop.id] += 1;
  plot.crop = null;
  plot.growth = 0;
  plot.pest = false;
  const bonus = price > crop.sell ? ' (season bonus!)' : '';
  return ['harvest', `Harvested ${crop.name} for ${price} coins${bonus}.`];
}

/** Shoo an aphid off a plot before it eats a growth stage. */
export function shooPest(world, col, row) {
  const plot = plotAt(world, col, row);
  if (!plot || !plot.pest) return ['none', ''];
  plot.pest = false;
  return ['pest', 'Shooed the aphid away.'];
}

/** Buy one seed of a crop for its seed price, when the purse allows. */
export function buySeed(world, cropId) {
  const crop = cropById(cropId);
  if (world.coins < crop.seed) return ['error', `A ${crop.name} seed costs ${crop.seed} coins.`];
  world.coins -= crop.seed;
  world.seeds[cropId] += 1;
  return ['buy', `Bought a ${crop.name} seed.`];
}

/**
 * End the day: the night passes, dawn breaks, and the garden changes.
 * Rain waters every plot for free; sun dries the soil by one. A crop on
 * moist soil grows one stage; an aphid eats one stage off its plot. New
 * aphids may settle on growing, watered plots. Past day 30 the season ends.
 */
export function endDay(world) {
  if (world.over) return ['none', ''];
  world.day += 1;
  if (world.day > DAYS_TOTAL) {
    world.over = true;
    world.grade = world.earned >= 2000 ? 'S' : world.earned >= GOAL_COINS ? 'A' : world.earned >= 700 ? 'B' : 'C';
    world.log = world.earned >= GOAL_COINS
      ? `Season complete — ${world.earned} coins earned. Goal reached!`
      : `Season complete — ${world.earned} coins earned. The goal was ${GOAL_COINS}.`;
    return ['day', world.log];
  }
  world.weather = world.rng.chance(WEATHER.rainChance) ? 'rainy' : 'sunny';
  for (const plot of world.plots) {
    if (world.weather === 'rainy') plot.water = 2;
    else if (plot.water > 0) plot.water -= 1;
    if (plot.crop) {
      const crop = cropById(plot.crop);
      if (plot.water > 0 && plot.growth < crop.growthDays) plot.growth += 1;
      if (plot.pest && plot.growth > 0) plot.growth -= 1;
    }
  }
  const pests = world.plots.filter((p) => p.pest).length;
  if (pests < PEST.maxPests) {
    const candidates = world.plots.filter((p) => p.crop && p.water > 0 && !p.pest);
    if (candidates.length > 0 && world.rng.chance(PEST.arriveChance)) {
      candidates[world.rng.int(candidates.length)].pest = true;
      world.log = `Day ${world.day} — ${world.weather === 'rainy' ? 'rain waters the beds' : 'a sunny dawn'}. An aphid settled in!`;
      return ['day', world.log];
    }
  }
  world.log = `Day ${world.day} — ${world.weather === 'rainy' ? 'rain waters the beds' : 'a sunny dawn'}.`;
  return ['day', world.log];
}

/** True when the plot's crop is ripe and ready to pick. */
export function isRipe(plot) {
  if (!plot.crop) return false;
  return plot.growth >= cropById(plot.crop).growthDays;
}

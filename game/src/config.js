// Sprout Hollow — configuration: the garden, the crops, the seasons, the goal.
// One place holds every number the rules use, so tuning the game never means
// hunting through the logic. All values are plain data; nothing here reads the
// clock or the network.
export const VIEW = { width: 1280, height: 720 };

// The garden: two beds of plots the player tends.
export const GARDEN = {
  cols: 6,
  rows: 4,
  plot: 96,
  gap: 14,
  x: 96,
  y: 168,
};

// A crop pays off on its own schedule: cheap and fast, or slow and valuable.
// growthDays counts watered dawns, not calendar days, so water is the real
// resource. A ripe crop keeps until it is picked.
export const CROPS = [
  { id: 'radish', name: 'Radish', seed: 3, sell: 6, growthDays: 2, color: '#e2546e', leaf: '#3f9e4d', stages: 3 },
  { id: 'carrot', name: 'Carrot', seed: 5, sell: 11, growthDays: 3, color: '#f08a24', leaf: '#4da24a', stages: 4 },
  { id: 'sunflower', name: 'Sunflower', seed: 6, sell: 14, growthDays: 4, color: '#f7c948', leaf: '#3f8f3a', stages: 4 },
  { id: 'pumpkin', name: 'Pumpkin', seed: 8, sell: 20, growthDays: 5, color: '#e8701a', leaf: '#2f7d32', stages: 5 },
];

// A season lasts ten days. Its featured crop sells for double, so the choice
// is always: plant the fast cash crop, or the one the season rewards.
export const SEASONS = [
  { id: 'spring', name: 'Spring', featured: 'radish', tint: '#bfe8b0', days: 10 },
  { id: 'summer', name: 'Summer', featured: 'sunflower', tint: '#ffe9a8', days: 10 },
  { id: 'autumn', name: 'Autumn', featured: 'pumpkin', tint: '#f7c98a', days: 10 },
];

export const DAYS_TOTAL = 30;
export const GOAL_COINS = 1200;
export const START_COINS = 30;
export const START_SEEDS = { radish: 4, carrot: 3, sunflower: 2, pumpkin: 0 };

// Weather: a rainy dawn waters every plot for free, a sunny one dries the soil.
export const WEATHER = { rainChance: 0.3 };

// Aphids arrive on a watered, growing plot and eat one growth stage a dawn
// unless the player shoos them away with a click.
export const PEST = { arriveChance: 0.22, maxPests: 3 };

export const TOOLS = { seed: 'seed', water: 'water', harvest: 'harvest' };

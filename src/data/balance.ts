import type { ItemId } from './items';

export const energyMax = 100;

export const energyCosts = {
  till: 3,
  plant: 1,
  water: 1,
  harvest: 1,
  fishCast: 8,
} as const;

export const plotCount = 12;
export const harvestYield = 1;

export const grid = {
  columns: 4,
  rows: 3,
} as const;

export const lockedPlotIndices = [8, 9, 10, 11] as const;

export const plotUnlockPrices = {
  8: 150,
  9: 300,
  10: 600,
  11: 1000,
} as const;

export const initialResources = {
  coins: 80,
  energy: energyMax,
  inventory: {
    seed_radish: 4,
  } satisfies Partial<Record<ItemId, number>>,
} as const;

export const fishingTimings = {
  biteDelayMs: [1500, 4000],
  reactionWindowMs: 1500,
} as const;

export const autosave = {
  debounceMs: 300,
} as const;

export const dayTransition = {
  fadeInMs: 300,
  splashMs: 800,
  fadeOutMs: 300,
} as const;

export const toast = {
  durationMs: 2000,
  max: 3,
} as const;

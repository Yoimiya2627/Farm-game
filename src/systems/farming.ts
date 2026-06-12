import { energyCosts, harvestYield, plotUnlockPrices } from '../data/balance';
import { cropById, type CropId } from '../data/crops';
import { cropItemOf, seedOf } from '../data/items';
import type { GameState, Plot } from '../state/types';
import { addItem, itemCount, removeItem } from './inventory';
import { fail, ok, type SystemResult } from './types';

export function till(state: GameState, plot: number): SystemResult {
  const target = state.plots[plot];
  if (!target) {
    return fail('ERR_BAD_STATE');
  }
  if (target.status === 'locked') {
    return fail('ERR_LOCKED');
  }
  if (target.status !== 'empty') {
    return fail('ERR_BAD_STATE');
  }
  if (state.energy < energyCosts.till) {
    return fail('ERR_NO_ENERGY');
  }

  return ok(
    withPlot({ ...state, energy: state.energy - energyCosts.till }, plot, { status: 'tilled' }),
    [{ type: 'TILLED', plot }],
  );
}

export function plant(state: GameState, plot: number, cropId: CropId): SystemResult {
  const target = state.plots[plot];
  if (!target || target.status !== 'tilled') {
    return fail(target?.status === 'locked' ? 'ERR_LOCKED' : 'ERR_BAD_STATE');
  }
  if (state.energy < energyCosts.plant) {
    return fail('ERR_NO_ENERGY');
  }

  const seedItem = seedOf(cropId);
  if (itemCount(state, seedItem) < 1) {
    return fail('ERR_NO_SEED');
  }

  const withoutSeed = removeItem(state, seedItem, 1);
  const next = withPlot(
    {
      ...withoutSeed,
      energy: withoutSeed.energy - energyCosts.plant,
    },
    plot,
    { status: 'planted', cropId, growthDays: 0, wateredToday: false },
  );

  return ok(next, [{ type: 'PLANTED', plot, cropId }]);
}

export function water(state: GameState, plot: number): SystemResult {
  const target = state.plots[plot];
  if (!target || target.status !== 'planted' || target.wateredToday) {
    return fail(target?.status === 'locked' ? 'ERR_LOCKED' : 'ERR_BAD_STATE');
  }
  if (state.energy < energyCosts.water) {
    return fail('ERR_NO_ENERGY');
  }

  return ok(
    withPlot({ ...state, energy: state.energy - energyCosts.water }, plot, {
      ...target,
      wateredToday: true,
    }),
    [{ type: 'WATERED', plot }],
  );
}

export function harvest(state: GameState, plot: number): SystemResult {
  const target = state.plots[plot];
  if (!target || target.status !== 'mature' || !target.cropId) {
    return fail(target?.status === 'locked' ? 'ERR_LOCKED' : 'ERR_BAD_STATE');
  }
  if (state.energy < energyCosts.harvest) {
    return fail('ERR_NO_ENERGY');
  }

  const itemId = cropItemOf(target.cropId);
  const withCrop = addItem(state, itemId, harvestYield);
  const next = withPlot(
    {
      ...withCrop,
      energy: withCrop.energy - energyCosts.harvest,
      stats: {
        ...withCrop.stats,
        totalHarvests: withCrop.stats.totalHarvests + harvestYield,
      },
    },
    plot,
    { status: 'tilled' },
  );

  return ok(next, [{ type: 'HARVESTED', plot, cropId: target.cropId, itemId }]);
}

export function unlockPlot(state: GameState, plot: number): SystemResult {
  const target = state.plots[plot];
  const price = plotUnlockPrices[plot as keyof typeof plotUnlockPrices];
  if (!target || target.status !== 'locked' || price === undefined) {
    return fail('ERR_BAD_STATE');
  }
  if (state.coins < price) {
    return fail('ERR_NO_COINS');
  }

  return ok(
    withPlot({ ...state, coins: state.coins - price }, plot, { status: 'empty' }),
    [{ type: 'PLOT_UNLOCKED', plot }],
  );
}

export function growPlot(plot: Plot): Plot {
  if (plot.status !== 'planted' || !plot.cropId) {
    return plot.status === 'planted' ? { ...plot, wateredToday: false } : plot;
  }

  if (!plot.wateredToday) {
    return { ...plot, wateredToday: false };
  }

  const growthDays = (plot.growthDays ?? 0) + 1;
  const crop = cropById[plot.cropId];
  if (growthDays >= crop.growthDays) {
    return {
      status: 'mature',
      cropId: plot.cropId,
      growthDays,
      wateredToday: false,
    };
  }

  return {
    ...plot,
    growthDays,
    wateredToday: false,
  };
}

function withPlot(state: GameState, plot: number, nextPlot: Plot): GameState {
  return {
    ...state,
    plots: state.plots.map((entry, index) => (index === plot ? nextPlot : entry)),
  };
}

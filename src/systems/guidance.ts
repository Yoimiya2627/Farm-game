import { energyCosts } from '../data/balance';
import {
  guidanceObjectiveById,
  type GuidanceCta,
  type GuidanceMomentId,
  type GuidanceObjectiveConfig,
  type GuidanceObjectiveId,
} from '../data/guidance';
import { sellPriceOf, type ItemId } from '../data/items';
import { tasks } from '../data/tasks';
import type { GameState, GuidanceState, Plot } from '../state/types';

export interface ObjectiveProgress {
  current: number;
  target: number;
}

export interface CurrentObjective extends GuidanceObjectiveConfig {
  progress?: ObjectiveProgress;
  cta: GuidanceCta;
  momentId?: GuidanceMomentId;
}

export function selectCurrentObjective(state: GameState): CurrentObjective {
  const maturePlots = plotIndices(state.plots, (plot) => plot.status === 'mature');
  if (!state.guidance.welcomeSeen) {
    return objective('welcome', { type: 'highlightSceneObject', target: 'house' });
  }

  if (maturePlots.length > 0) {
    return objective('harvestReady', { type: 'focusPlot', plotIndices: maturePlots }, {
      current: maturePlots.length,
      target: maturePlots.length,
    }, unseenMoment(state, 'firstHarvestReady'));
  }

  if (hasSellableInventory(state)) {
    return objective('sellReady', { type: 'openShopSell' }, undefined, unseenMoment(state, 'firstSaleReady'));
  }

  const firstDayPlots = firstUnlockedPlotIndices(state, 2);
  if (state.day === 1) {
    const tilledOrBetter = firstDayPlots.filter((index) => isPreparedForPlanting(state.plots[index]));
    if (tilledOrBetter.length < 2) {
      return objective('day1Till', { type: 'focusPlot', plotIndices: firstDayPlots }, {
        current: tilledOrBetter.length,
        target: 2,
      });
    }

    const plantedOrBetter = firstDayPlots.filter((index) => isPlantedOrBetter(state.plots[index]));
    if (plantedOrBetter.length < 2) {
      const targets = firstDayPlots.filter((index) => state.plots[index].status === 'tilled');
      return objective('day1Plant', { type: 'focusPlot', plotIndices: targets }, {
        current: plantedOrBetter.length,
        target: 2,
      });
    }

    const watered = firstDayPlots.filter((index) => state.plots[index].wateredToday === true);
    if (watered.length < 2) {
      const targets = firstDayPlots.filter((index) => isUnwateredPlanted(state.plots[index]));
      return objective('day1Water', { type: 'focusPlot', plotIndices: targets }, {
        current: watered.length,
        target: 2,
      });
    }

    return objective('day1Sleep', { type: 'openHouse' });
  }

  const dayTwoGrowth = dayTwoGrowthObjective(state);
  if (dayTwoGrowth) {
    return dayTwoGrowth;
  }

  const unwateredPlots = plotIndices(state.plots, isUnwateredPlanted);
  if (unwateredPlots.length > 0) {
    return objective('waterCrops', { type: 'focusPlot', plotIndices: unwateredPlots });
  }

  const tilledPlots = plotIndices(state.plots, (plot) => plot.status === 'tilled');
  if (tilledPlots.length > 0 && totalSeedCount(state) === 0) {
    return objective('buySeeds', { type: 'openShopBuy' }, undefined, unseenMoment(state, 'firstNoSeedsBuySeeds'));
  }

  if (tilledPlots.length > 0 && totalSeedCount(state) > 0) {
    return objective('plantSeeds', { type: 'focusPlot', plotIndices: tilledPlots });
  }

  if (!hasUrgentFarmWork(state) && state.energy >= energyCosts.fishCast) {
    return objective('goFishing', { type: 'openFishing' }, undefined, unseenMoment(state, 'firstFishingSuggestion'));
  }

  if (tasks.some((task) => !state.tasks[task.id].done)) {
    return objective('starterTasks', { type: 'openTasks' });
  }

  return objective('freePlay', { type: 'openInventory' });
}

export function markWelcomeSeen(guidance: GuidanceState): GuidanceState {
  if (guidance.welcomeSeen) {
    return guidance;
  }
  return {
    ...guidance,
    welcomeSeen: true,
  };
}

export function markGuidanceMomentSeen(
  guidance: GuidanceState,
  momentId: GuidanceMomentId,
): GuidanceState {
  if (guidance.seenMoments[momentId]) {
    return guidance;
  }
  return {
    ...guidance,
    seenMoments: {
      ...guidance.seenMoments,
      [momentId]: true,
    },
  };
}

function unseenMoment(state: GameState, momentId: GuidanceMomentId): GuidanceMomentId | undefined {
  return state.guidance.seenMoments[momentId] ? undefined : momentId;
}

function dayTwoGrowthObjective(state: GameState): CurrentObjective | undefined {
  if (state.day !== 2) {
    return undefined;
  }

  const unwateredPlots = plotIndices(state.plots, isUnwateredPlanted);
  if (unwateredPlots.length === 0) {
    return undefined;
  }

  const grewYesterday = unwateredPlots.some((index) => (state.plots[index].growthDays ?? 0) > 0);
  const momentId: GuidanceMomentId = grewYesterday
    ? 'day2.wateredGrowth'
    : 'day2.unwateredNoGrowth';

  return objective(
    grewYesterday ? 'day2GrowthWatered' : 'day2GrowthUnwatered',
    { type: 'focusPlot', plotIndices: unwateredPlots },
    undefined,
    state.guidance.seenMoments[momentId] ? undefined : momentId,
  );
}

function objective(
  id: GuidanceObjectiveId,
  cta: GuidanceCta,
  progress?: ObjectiveProgress,
  momentId?: GuidanceMomentId,
): CurrentObjective {
  return {
    ...guidanceObjectiveById[id],
    cta,
    ...(progress ? { progress } : {}),
    ...(momentId ? { momentId } : {}),
  };
}

function firstUnlockedPlotIndices(state: GameState, count: number): number[] {
  return state.plots
    .flatMap((plot, index) => (plot.status === 'locked' ? [] : [index]))
    .slice(0, count);
}

function plotIndices(plots: Plot[], predicate: (plot: Plot) => boolean): number[] {
  return plots.flatMap((plot, index) => (predicate(plot) ? [index] : []));
}

function isPreparedForPlanting(plot: Plot): boolean {
  return plot.status === 'tilled' || isPlantedOrBetter(plot);
}

function isPlantedOrBetter(plot: Plot): boolean {
  return plot.status === 'planted' || plot.status === 'mature';
}

function isUnwateredPlanted(plot: Plot): boolean {
  return plot.status === 'planted' && plot.wateredToday !== true;
}

function hasSellableInventory(state: GameState): boolean {
  return Object.entries(state.inventory).some(([itemId, count]) => {
    return (count ?? 0) > 0 && sellPriceOf(itemId as ItemId) !== undefined;
  });
}

function totalSeedCount(state: GameState): number {
  return Object.keys(state.inventory).reduce((total, itemId) => {
    if (!itemId.startsWith('seed_')) {
      return total;
    }
    return total + (state.inventory[itemId as ItemId] ?? 0);
  }, 0);
}

function hasUrgentFarmWork(state: GameState): boolean {
  return (
    plotIndices(state.plots, (plot) => plot.status === 'mature').length > 0 ||
    plotIndices(state.plots, isUnwateredPlanted).length > 0 ||
    (plotIndices(state.plots, (plot) => plot.status === 'tilled').length > 0 &&
      totalSeedCount(state) > 0)
  );
}

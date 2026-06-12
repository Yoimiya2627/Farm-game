import { energyCosts, fishingTimings } from '../data/balance';
import { fish } from '../data/fish';
import { fishItemOf } from '../data/items';
import type { GameState } from '../state/types';
import { addItem } from './inventory';
import { fail, ok, type SystemResult } from './types';

export type FishOutcome = 'early' | 'hit' | 'late';

export function fishCast(state: GameState): SystemResult {
  if (state.energy < energyCosts.fishCast) {
    return fail('ERR_NO_ENERGY');
  }

  return ok({
    ...state,
    energy: state.energy - energyCosts.fishCast,
    stats: {
      ...state.stats,
      totalCasts: state.stats.totalCasts + 1,
    },
  });
}

export function fishResolve(state: GameState, outcome: FishOutcome, rng: () => number): SystemResult {
  if (outcome !== 'hit') {
    return ok(state, [{ type: 'FISH_FAILED', outcome }]);
  }

  const fishId = rollFish(rng);
  const itemId = fishItemOf(fishId);
  const withFish = addItem(state, itemId, 1);
  const next = {
    ...withFish,
    stats: {
      ...withFish.stats,
      fishCaught: {
        ...withFish.stats.fishCaught,
        [fishId]: (withFish.stats.fishCaught[fishId] ?? 0) + 1,
      },
    },
  };

  return ok(next, [{ type: 'FISH_CAUGHT', fishId, itemId }]);
}

export function rollBiteDelay(rng: () => number): number {
  const [min, max] = fishingTimings.biteDelayMs;
  return Math.floor(min + rng() * (max - min));
}

function rollFish(rng: () => number) {
  const roll = rng() * 100;
  let cumulative = 0;
  for (const entry of fish) {
    cumulative += entry.weight;
    if (roll < cumulative) {
      return entry.id;
    }
  }

  return fish[fish.length - 1].id;
}

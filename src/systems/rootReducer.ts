import type { CropId } from '../data/crops';
import type { GuidanceMomentId } from '../data/guidance';
import type { ItemId } from '../data/items';
import { newGameState } from '../state/initial';
import type { GameState } from '../state/types';
import { buySeed, sellItem } from './economy';
import { harvest, plant, till, unlockPlot, water } from './farming';
import { fishCast, fishResolve, type FishOutcome } from './fishing';
import { markGuidanceMomentSeen, markWelcomeSeen } from './guidance';
import { setSound } from './settings';
import { sleep } from './time';
import { ok, type SystemResult } from './types';

export type Action =
  | { type: 'TILL'; plot: number }
  | { type: 'PLANT'; plot: number; cropId: CropId }
  | { type: 'WATER'; plot: number }
  | { type: 'HARVEST'; plot: number }
  | { type: 'UNLOCK_PLOT'; plot: number }
  | { type: 'BUY_SEED'; cropId: CropId; qty: number }
  | { type: 'SELL_ITEM'; itemId: ItemId; qty: number }
  | { type: 'SLEEP' }
  | { type: 'FISH_CAST' }
  | { type: 'FISH_RESOLVE'; outcome: FishOutcome }
  | { type: 'SET_SOUND'; enabled: boolean }
  | { type: 'MARK_WELCOME_SEEN' }
  | { type: 'MARK_GUIDANCE_MOMENT'; momentId: GuidanceMomentId }
  | { type: 'RESET_SAVE'; now: number };

export function rootReducer(state: GameState, action: Action, rng: () => number): SystemResult {
  switch (action.type) {
    case 'TILL':
      return till(state, action.plot);
    case 'PLANT':
      return plant(state, action.plot, action.cropId);
    case 'WATER':
      return markDayTwoWateringMoment(state, action.plot, water(state, action.plot));
    case 'HARVEST':
      return harvest(state, action.plot);
    case 'UNLOCK_PLOT':
      return unlockPlot(state, action.plot);
    case 'BUY_SEED':
      return buySeed(state, action.cropId, action.qty);
    case 'SELL_ITEM':
      return sellItem(state, action.itemId, action.qty);
    case 'SLEEP':
      return sleep(state);
    case 'FISH_CAST':
      return fishCast(state);
    case 'FISH_RESOLVE':
      return fishResolve(state, action.outcome, rng);
    case 'SET_SOUND':
      return setSound(state, action.enabled);
    case 'MARK_WELCOME_SEEN':
      return ok({ ...state, guidance: markWelcomeSeen(state.guidance) });
    case 'MARK_GUIDANCE_MOMENT':
      return ok({
        ...state,
        guidance: markGuidanceMomentSeen(state.guidance, action.momentId),
      });
    case 'RESET_SAVE':
      return ok(newGameState(action.now), [{ type: 'GAME_RESET' }]);
  }
}

function markDayTwoWateringMoment(
  state: GameState,
  plotIndex: number,
  result: SystemResult,
): SystemResult {
  if ('error' in result || state.day !== 2) {
    return result;
  }

  const plot = state.plots[plotIndex];
  if (plot?.status !== 'planted') {
    return result;
  }

  const momentId: GuidanceMomentId = (plot.growthDays ?? 0) > 0
    ? 'day2.wateredGrowth'
    : 'day2.unwateredNoGrowth';

  return {
    ...result,
    state: {
      ...result.state,
      guidance: markGuidanceMomentSeen(result.state.guidance, momentId),
    },
  };
}

import { energyMax } from '../data/balance';
import type { GameState } from '../state/types';
import { growPlot } from './farming';
import { ok, type SystemResult } from './types';

export interface SleepWarnings {
  unwatered: number;
  mature: number;
}

export function getSleepWarnings(state: GameState): SleepWarnings {
  return state.plots.reduce<SleepWarnings>(
    (warnings, plot) => {
      if (plot.status === 'planted' && !plot.wateredToday) {
        warnings.unwatered += 1;
      }
      if (plot.status === 'mature') {
        warnings.mature += 1;
      }
      return warnings;
    },
    { unwatered: 0, mature: 0 },
  );
}

export function sleep(state: GameState): SystemResult {
  const day = state.day + 1;
  const next: GameState = {
    ...state,
    day,
    energy: energyMax,
    plots: state.plots.map(growPlot),
  };

  return ok(next, [{ type: 'DAY_STARTED', day }]);
}

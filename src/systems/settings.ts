import type { GameState } from '../state/types';
import { ok, type SystemResult } from './types';

export function setSound(state: GameState, enabled: boolean): SystemResult {
  return ok({
    ...state,
    settings: {
      ...state.settings,
      sound: enabled,
    },
  });
}

import type { ErrorCode, GameEvent, GameState } from '../state/types';

export type SystemResult = { state: GameState; events: GameEvent[] } | { error: ErrorCode };

export function ok(state: GameState, events: GameEvent[] = []): SystemResult {
  return { state, events };
}

export function fail(error: ErrorCode): SystemResult {
  return { error };
}

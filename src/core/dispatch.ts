import type { EventBus } from './bus';
import type { Store } from './store';
import { rootReducer, type Action } from '../systems/rootReducer';
import { tasksReducer } from '../systems/tasksEngine';
import type { ErrorCode, GameEvent, GameState } from '../state/types';

export type DispatchResult =
  | { ok: true; state: GameState; events: GameEvent[] }
  | { ok: false; error: ErrorCode };

export interface DispatcherOptions {
  store: Store<GameState>;
  bus: EventBus;
  rng: () => number;
  now?: () => number;
  scheduleAutosave?: (request: AutosaveRequest) => void;
}

export interface AutosaveRequest {
  action: Action;
  state: GameState;
  immediate: boolean;
}

export function createDispatcher({
  store,
  bus,
  rng,
  now = () => Date.now(),
  scheduleAutosave = () => undefined,
}: DispatcherOptions): (action: Action) => DispatchResult {
  return (action) => {
    const result = rootReducer(store.getState(), action, rng);
    if ('error' in result) {
      bus.publish({ type: 'ACTION_FAILED', code: result.error });
      return { ok: false, error: result.error };
    }

    const taskResult = tasksReducer(result.state, result.events);
    const events = [...result.events, ...taskResult.events];
    const nextState = {
      ...taskResult.state,
      updatedAt: now(),
    };
    store.commit(nextState);
    scheduleAutosave({
      action,
      state: nextState,
      immediate: shouldAutosaveImmediately(action.type),
    });
    for (const event of events) {
      bus.publish(event);
    }

    return {
      ok: true,
      state: nextState,
      events,
    };
  };
}

export function shouldAutosaveImmediately(actionType: Action['type']): boolean {
  return immediateAutosaveActions.has(actionType);
}

const immediateAutosaveActions = new Set<Action['type']>([
  'SLEEP',
  'UNLOCK_PLOT',
  'BUY_SEED',
  'SELL_ITEM',
  'SET_SOUND',
  'MARK_WELCOME_SEEN',
  'MARK_GUIDANCE_MOMENT',
  'RESET_SAVE',
]);

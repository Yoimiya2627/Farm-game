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
  scheduleAutosave?: () => void;
}

export function createDispatcher({
  store,
  bus,
  rng,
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
    store.commit(taskResult.state);
    scheduleAutosave();
    for (const event of events) {
      bus.publish(event);
    }

    return {
      ok: true,
      state: taskResult.state,
      events,
    };
  };
}

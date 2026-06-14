import { autosave } from '../data/balance';
import { save, type StorageLike, type StorageResult } from '../state/save';
import type { GameState } from '../state/types';
import type { EventBus } from './bus';
import type { AutosaveRequest } from './dispatch';

export interface AutosaveController {
  schedule(request: AutosaveRequest): void;
  saveNow(state?: GameState): StorageResult;
  setPaused(paused: boolean): void;
  isPaused(): boolean;
  dispose(): void;
}

export interface AutosaveControllerOptions {
  storage: StorageLike;
  bus: EventBus;
  getState: () => GameState;
  delayMs?: number;
  failureAlreadyReported?: boolean;
}

type TimerId = ReturnType<typeof globalThis.setTimeout>;

export function createAutosaveController({
  storage,
  bus,
  getState,
  delayMs = autosave.debounceMs,
  failureAlreadyReported = false,
}: AutosaveControllerOptions): AutosaveController {
  let pendingTimer: TimerId | undefined;
  let saveFailureReported = failureAlreadyReported;
  let paused = false;

  function clearPending(): void {
    if (pendingTimer !== undefined) {
      globalThis.clearTimeout(pendingTimer);
      pendingTimer = undefined;
    }
  }

  function persist(state: GameState): StorageResult {
    clearPending();
    const result = save(state, storage);
    if (!result.ok && !saveFailureReported) {
      saveFailureReported = true;
      bus.publish({ type: 'SAVE_FAILED' });
    }
    return result;
  }

  return {
    schedule(request) {
      if (paused && request.action.type !== 'RESET_SAVE') {
        clearPending();
        return;
      }

      if (request.immediate) {
        persist(request.state);
        return;
      }

      clearPending();
      pendingTimer = globalThis.setTimeout(() => {
        pendingTimer = undefined;
        persist(getState());
      }, delayMs);
    },

    saveNow(state = getState()) {
      return persist(state);
    },

    setPaused(nextPaused) {
      paused = nextPaused;
      if (paused) {
        clearPending();
      }
    },

    isPaused() {
      return paused;
    },

    dispose() {
      clearPending();
    },
  };
}

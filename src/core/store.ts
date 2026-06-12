export interface Store<TState> {
  getState(): TState;
  commit(nextState: TState): void;
  subscribe(listener: (state: TState) => void): () => void;
}

export function createStore<TState>(initialState: TState): Store<TState> {
  let state = initialState;
  const listeners = new Set<(state: TState) => void>();

  return {
    getState() {
      return state;
    },

    commit(nextState) {
      state = nextState;
      for (const listener of [...listeners]) {
        listener(state);
      }
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
